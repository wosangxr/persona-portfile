// เลื่อนจอ = เดินกล้อง ภาพทุกเฟรมวาดไว้แล้วใน public/walk (ดูโฟลเดอร์ scene)
import { useCallback, useEffect, useRef, useState } from 'react';

export const LAST = 10;         // 0 คือต้นโต๊ะ, 1-9 คือผลงาน, 10 คือเตียง
export const FRAMES = 48;       // จำนวนเฟรมระหว่างสองจุด ต้องตรงกับ scene/main.js
const REST = 0.17;              // ช่วงที่กล้องหยุดรอบแต่ละจุด คิดเป็นส่วนของระยะระหว่างจุด
const FADE = 0.13;
const TOTAL = LAST * FRAMES;
export const frameUrl = (i) => `/walk/${String(i).padStart(3, '0')}.webp`;

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// s คือตำแหน่งตามการเลื่อน (จำนวนเต็ม = หยุดตรงจุด) คืนตำแหน่งกล้อง
export function cameraAt(s) {
  const k = Math.min(LAST - 1, Math.floor(clamp(s, 0, LAST)));
  return k + clamp((clamp(s, 0, LAST) - k - REST) / (1 - 2 * REST));
}

// นาฬิกาเดินจากสองทุ่มถึงหกโมงเช้า จุดแรกคือสามทุ่ม
export function timeAt(u) {
  const minutes = Math.round((20 + u) * 60);
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

const wide = '(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';

// เปิดลิงก์ตรงมาที่ผลงาน เช่น /#meeting
const linked = (stops) => stops.findIndex((stop) => stop.id === location.hash.slice(1));

export function useWalk() {
  const root = useRef(null), canvas = useRef(null), clock = useRef(null), jump = useRef(null);
  const [walking, setWalking] = useState(() => matchMedia(wide).matches);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const query = matchMedia(wide), change = () => setWalking(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  const go = useCallback((k) => {
    if (jump.current) jump.current(k);
    else root.current.querySelectorAll('.stop')[k].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);

  // จอเล็กหรือปิดภาพเคลื่อนไหว: หน้าเว็บธรรมดา แค่จำว่าอยู่จุดไหน
  useEffect(() => {
    if (walking) return;
    const stops = [...root.current.querySelectorAll('.stop')];
    const look = () => {
      const line = innerHeight * 0.45, k = stops.findLastIndex((stop) => stop.getBoundingClientRect().top <= line);
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const now = end ? LAST : Math.max(0, k);
      clock.current.textContent = timeAt(now); setAt(now);
    };
    if (linked(stops) > 0) stops[linked(stops)].scrollIntoView();
    look();
    addEventListener('scroll', look, { passive: true }); addEventListener('resize', look);
    return () => { removeEventListener('scroll', look); removeEventListener('resize', look); };
  }, [walking]);

  useEffect(() => {
    if (!walking) return;
    const main = root.current, stops = [...main.querySelectorAll('.stop')], ctx = canvas.current.getContext('2d');
    const frames = Array.from({ length: TOTAL + 1 }), pending = new Set();
    let raf = 0, s = 0, shown = -1, gone = false, ahead = true;
    const step = () => (document.documentElement.scrollHeight - innerHeight) / LAST;
    const target = () => clamp(scrollY / step(), 0, LAST);

    // โหลดเฟรมใกล้ตัวก่อน แบบห่าง ๆ แล้วค่อยเติมให้ถี่ ไม่โหลดไกลเกินสองจุด
    function load() {
      const here = cameraAt(s) * FRAMES;
      while (pending.size < 8 && !gone) {
        let best = -1, cost = FRAMES * 1.7;
        for (let i = 0; i <= TOTAL; i++) {
          if (frames[i] || pending.has(i)) continue;
          const c = Math.abs(i - here) * (i % 6 === 0 ? 0.35 : i % 3 === 0 ? 0.6 : 1);
          if (c < cost) { cost = c; best = i; }
        }
        if (best < 0) return;
        const i = best, img = new Image();
        pending.add(i); img.src = frameUrl(i);
        img.decode().then(() => { frames[i] = img; if (!gone && Math.abs(cameraAt(s) * FRAMES - i) < 6) { shown = -1; wake(); } }, () => { frames[i] = false; }).finally(() => { pending.delete(i); load(); });
      }
    }
    const nearest = (i) => { for (let d = 0; d <= TOTAL; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } return null; };

    function draw() {
      raf = 0;
      const goal = target(), gap = goal - s;
      s = Math.abs(gap) < 0.0006 ? goal : s + gap * 0.16;
      const u = cameraAt(s), moving = s !== goal;
      if (gap) ahead = gap > 0;
      // ตอนหยุดให้ตรงเฟรมพอดี ภาพจะได้ไม่ซ้อน
      const f = moving ? u * FRAMES : Math.round(u * FRAMES);
      if (f !== shown) {
        const a = Math.floor(f), mix = f - a, first = frames[a] || nearest(a), second = mix > 0.02 && frames[a] && frames[a + 1];
        if (first) { ctx.globalAlpha = 1; ctx.drawImage(first, 0, 0, 1280, 720); if (second) { ctx.globalAlpha = mix; ctx.drawImage(second, 0, 0, 1280, 720); } shown = f; }
      }
      stops.forEach((stop, k) => {
        const seen = clamp(1 - (Math.abs(s - k) - REST) / FADE);
        stop.style.setProperty('--seen', seen.toFixed(3));
        stop.toggleAttribute('data-here', seen > 0.5);
        stop.toggleAttribute('data-rest', Math.abs(u - k) < 0.001);
      });
      // ระหว่างทางให้นับว่ากำลังไปจุดข้างหน้า
      const between = Math.abs(s - Math.round(s)) > REST + FADE * 0.6;
      main.toggleAttribute('data-between', between);
      clock.current.textContent = timeAt(u);
      setAt(between ? (ahead ? Math.ceil(s) : Math.floor(s)) : Math.round(s));
      if (moving) wake();
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const scroll = () => { wake(); load(); };

    jump.current = (k) => {
      const top = k * step();
      if (Math.abs(k - s) <= 1.2) return scrollTo({ top, behavior: 'smooth' });
      // ไปไกลกว่าหนึ่งจุด ตัดภาพไปเลย ไม่ต้องรอเดินผ่านทุกจุด
      scrollTo({ top, behavior: 'instant' }); s = k; scroll();
    };
    // กด Tab ไปเจอปุ่มของจุดอื่น ให้กล้องตามไป
    const focus = (e) => { const k = stops.indexOf(e.target.closest('.stop')); if (k >= 0 && Math.round(target()) !== k) jump.current(k); };
    if (linked(stops) > 0 && scrollY < 2) jump.current(linked(stops));
    s = target(); scroll();
    const hash = () => { if (linked(stops) >= 0) jump.current(linked(stops)); };
    addEventListener('hashchange', hash);
    addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); main.addEventListener('focusin', focus);
    return () => {
      gone = true; cancelAnimationFrame(raf); jump.current = null;
      removeEventListener('hashchange', hash); removeEventListener('scroll', scroll); removeEventListener('resize', scroll); main.removeEventListener('focusin', focus);
    };
  }, [walking]);

  return { root, canvas, clock, walking, at, go };
}
