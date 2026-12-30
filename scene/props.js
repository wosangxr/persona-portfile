// ของบนโต๊ะเก้าจุด เรียงตามลำดับใน src/data.js
// แต่ละฟังก์ชันวางของรอบจุด (0,0,0) ซึ่งเป็นผิวโต๊ะ กล้องอยู่ด้าน +z
import * as THREE from 'three';
import { C, ball, box, canvas, cyl, dice, extrude, glaze, glow, group, keycap, lathe, mat, metal, paper, picture, put, ring, screen, sheet, tube, turned } from './kit.js';

const PI = Math.PI;

function phone(parent, map, at, turn) {
  const g = group(parent, at, turn);
  put(g, box(1.5, 0.16, 3, 0.08), mat('#17131c', 0.3, 0.5), [0, 0.08, 0]);
  const s = put(g, new THREE.PlaneGeometry(1.36, 2.82).rotateX(-PI / 2), screen(map), [0, 0.168, 0]);
  s.castShadow = false;
  return g;
}

const mug = (parent, at, color, turn = 0) => {
  const g = group(parent, at, [0, turn, 0]);
  put(g, lathe([[0, 0], [0.62, 0], [0.72, 0.08], [0.76, 0.5], [0.76, 1.5], [0.72, 1.55], [0.67, 1.5], [0.66, 0.5], [0.5, 0.2], [0, 0.2]]), glaze(color));
  put(g, ring(0.42, 0.09, PI * 1.1), glaze(color), [0.72, 0.82, 0], [0, 0, -PI * 0.55]);
  put(g, cyl(0.67, 0.67, 0.02), mat('#1d0d08', 0.08, 0, { clearcoat: 1 }), [0, 1.22, 0]);
};

// w: เกมทำขนม
export async function baking(g) {
  const bowl = group(g, [-0.5, 0, -0.6]);
  put(bowl, lathe([[0, 0], [0.9, 0], [0.95, 0.1], [1.35, 0.35], [1.85, 0.95], [2.05, 1.6], [2.14, 1.66], [2.16, 1.74], [2.08, 1.77], [2.0, 1.72]]), glaze(C.crimson));
  put(bowl, lathe([[2.0, 1.72], [1.8, 1.0], [1.3, 0.42], [0.6, 0.2], [0, 0.18]]), glaze('#f3ead9', { side: THREE.DoubleSide }));
  const disc = new THREE.RingGeometry(0.001, 1.88, 160, 60).rotateX(-PI / 2), p = disc.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x); p.setY(i, 0.075 * Math.sin(a * 2 - r * 6.5) * Math.min(1, r * 1.4) * Math.min(1, (1.95 - r) * 3)); }
  disc.computeVertexNormals();
  put(bowl, disc, glaze('#efcf92', { clearcoat: 0.5 }), [0, 1.2, 0]);
  // ตะกร้อมือ
  const whisk = group(bowl, [0.35, 1.05, -0.1], [0.35, 0.3, -0.72]);
  for (let i = 0; i < 6; i++) { const w = group(whisk, [0, 0, 0], [0, i * PI / 6, 0]); put(w, tube([[0.06, 1.9, 0], [0.3, 1.3, 0], [0.52, 0.6, 0], [0.34, 0.1, 0], [0, -0.05, 0], [-0.34, 0.1, 0], [-0.52, 0.6, 0], [-0.3, 1.3, 0], [-0.06, 1.9, 0]], 0.022), metal('#d8d6dc', 0.18)); }
  put(whisk, cyl(0.1, 0.13, 0.35), metal(), [0, 2.0, 0]);
  put(whisk, turned([[0, 0], [0.14, 0], [0.17, 0.5], [0.13, 1.1], [0.19, 1.6], [0.12, 1.8], [0, 1.82]]), mat('#8a5434', 0.5), [0, 2.1, 0]);
  // ถาดคุกกี้
  const tray = group(g, [0.9, 0, 2.7], [0, 0.22, 0]), r = dice(5);
  put(tray, box(4.6, 0.08, 2.7, 0.04), metal('#6b6672', 0.42), [0, 0.06, 0]);
  for (const [x, z, w, d] of [[0, 1.35, 4.7, 0.1], [0, -1.35, 4.7, 0.1], [2.32, 0, 0.1, 2.8], [-2.32, 0, 0.1, 2.8]]) put(tray, box(w, 0.2, d, 0.05), metal('#7d7884', 0.35), [x, 0.12, z]);
  put(tray, sheet(4.3, 2.4), mat('#d9c39c', 0.9), [0, 0.11, 0]);
  for (let i = 0; i < 6; i++) {
    const c = group(tray, [(i % 3 - 1) * 1.36 + r() * 0.1, 0.12, (Math.floor(i / 3) - 0.5) * 1.18 + r() * 0.08], [0, r() * 6, 0]);
    const dough = new THREE.SphereGeometry(0.52, 64, 32), q = dough.attributes.position;
    for (let k = 0; k < q.count; k++) { const a = Math.atan2(q.getZ(k), q.getX(k)), s = 1 + 0.035 * Math.sin(a * 5 + i) + 0.025 * Math.sin(a * 9 + i * 2), n = 0.02 * Math.sin(q.getX(k) * 21 + i) * Math.sin(q.getZ(k) * 19); q.setXYZ(k, q.getX(k) * s, Math.max(0, q.getY(k)) * 0.42 + n, q.getZ(k) * s); }
    dough.computeVertexNormals();
    put(c, dough, mat(['#c98745', '#b97638', '#d29450'][i % 3], 0.85));
    for (let k = 0; k < 7; k++) { const a = r() * 6.3, d = Math.sqrt(r()) * 0.36; put(c, new THREE.DodecahedronGeometry(0.065 + r() * 0.03), mat('#3a1a10', 0.4), [Math.cos(a) * d, 0.2 - d * 0.16, Math.sin(a) * d], [r() * 3, r() * 3, 0]); }
  }
  // คัปเค้ก
  for (const [x, z, frost] of [[2.5, -0.3, '#f2b8c6'], [3.7, 0.5, '#f6ead6'], [3.45, -1.5, '#8b5c45']]) {
    const c = group(g, [x, 0, z]);
    const cup = new THREE.CylinderGeometry(0.62, 0.45, 0.62, 144, 1), q = cup.attributes.position;
    for (let k = 0; k < q.count; k++) { const a = Math.atan2(q.getZ(k), q.getX(k)), s = 1 + 0.035 * Math.sign(Math.sin(a * 24)); q.setX(k, q.getX(k) * s); q.setZ(k, q.getZ(k) * s); }
    cup.computeVertexNormals();
    put(c, cup, mat(frost === '#f6ead6' ? C.crimson : C.cream, 0.8), [0, 0.31, 0]);
    for (const [y, s] of [[0.68, 0.64], [0.9, 0.5], [1.09, 0.34], [1.24, 0.18]]) { const t = put(c, ring(s * 0.62, s * 0.5), glaze(frost, { roughness: 0.5, clearcoat: 0.3 }), [0, y, 0], [PI / 2 + 0.08, 0, y * 7]); t.scale.z = 0.72; put(c, ball(s * 0.62), t.material, [0, y - 0.02, 0]).scale.y = 0.6; }
    put(c, ball(0.17), glaze('#b3122f'), [0.02, 1.47, 0]);
    put(c, tube([[0.02, 1.6, 0], [0.1, 1.85, 0.02], [0.28, 2.02, 0.05]], 0.014), mat('#4d3a1d', 0.7));
  }
  for (const [x, z] of [[-2.9, 1.7], [-2.2, 2.5]]) { const e = put(g, ball(0.42), mat('#e3b894', 0.55), [x, 0.36, z], [PI / 2, 0, x]); e.scale.set(0.86, 1.18, 0.86); }
}

// o: แอปจดโน้ต สีกระดาษเป็นสีประจำวันของไทย
export async function note(g) {
  const image = (await picture('/shots/note.webp')).image;
  // จอโทรศัพท์: ส่วนแอปจากภาพหน้าจอ เติมแถบบนและล่างให้เต็มจอ
  const map = canvas(690, 1430, (c) => {
    c.fillStyle = '#fdfbff'; c.fillRect(0, 0, 690, 1430); c.drawImage(image, 98, 62, 344, 538, 0, 120, 690, 1079);
    c.fillStyle = '#fdfbff'; c.fillRect(0, 1199, 690, 231); c.fillStyle = '#1c1222'; c.font = "600 40px 'Bai Jamjuree'"; c.fillText('23:00', 52, 78); c.beginPath(); c.roundRect(225, 1390, 240, 12, 6); c.fill();
  });
  const stand = group(g, [0.5, 0, -1.5], [0, -0.12, 0]);
  put(stand, box(1.7, 0.18, 1.3, 0.08), mat('#8a5434', 0.5), [0, 0.09, 0]);
  phone(stand, map, [0, 1.62, 0.02], [PI / 2 - 0.28, 0, 0]).scale.setScalar(1.12);
  const days = [['#f6d64a', 'จ'], ['#f3a3c0', 'อ'], ['#8fd08a', 'พ'], ['#f3a052', 'พฤ'], ['#4d95f0', 'ศ'], ['#b795dd', 'ส'], ['#e2685f', 'อา']];
  const spots = [[-2.2, 0.4, 0.2], [-0.65, 0.95, -0.1], [0.95, 0.7, 0.08], [2.6, 0.55, -0.2], [-1.5, 2.45, -0.16], [0.25, 2.75, 0.14], [2.0, 2.4, 0.05]];
  days.forEach(([color, day], i) => {
    const r = dice(i + 20);
    const face = canvas(512, 512, (c, w) => {
      c.fillStyle = color; c.fillRect(0, 0, w, w);
      c.fillStyle = '#2a1a2f'; c.font = "700 96px 'Bai Jamjuree'"; c.fillText(day, 44, 124);
      c.strokeStyle = '#2a1a2fcc'; c.lineWidth = 7; c.lineCap = 'round';
      for (let l = 0; l < 4; l++) { const y = 210 + l * 72; c.strokeRect(48, y - 24, 30, 30); if (r() > 0.45) { c.beginPath(); c.moveTo(52, y - 10); c.lineTo(62, y + 2); c.lineTo(84, y - 30); c.stroke(); } c.beginPath(); const end = 260 + r() * 180; for (let x = 108; x < end; x += 6) c.lineTo(x, y - 6 + Math.sin(x * 0.19 + l * 2) * 8 * Math.sin(x * 0.031 + i)); c.stroke(); }
    });
    const [x, z, a] = spots[i];
    put(g, sheet(1.42, 1.42, 0.05, 0.5), paper(face), [x, 0.03 + i * 0.004, z], [0, a, 0]);
  });
  // ปึกกระดาษกับดินสอ
  for (let i = 0; i < 3; i++) put(g, box(1.5, 0.24, 1.5, 0.02), mat(days[(i * 2 + 5) % 7][0], 0.85), [3.1, 0.12 + i * 0.245, -1.6], [0, 0.12 * i - 0.2, 0]);
  const pencil = group(g, [3.45, 0.13, 2.2], [0, 0.95, PI / 2]);
  put(pencil, cyl(0.12, 0.12, 3, 6), mat(C.crimson, 0.4), [0, 0, 0]);
  put(pencil, cyl(0.12, 0.02, 0.42, 24), mat('#d8ab78', 0.7), [0, -1.71, 0]);
  put(pencil, cyl(0.04, 0.005, 0.13, 16), mat('#222', 0.4), [0, -1.86, 0]);
  put(pencil, cyl(0.125, 0.125, 0.24), metal('#c9a55a'), [0, 1.6, 0]);
  put(pencil, cyl(0.115, 0.115, 0.26), mat('#d98a94', 0.9), [0, 1.84, 0]);
}

// s: แจ้งปัญหา Wi-Fi
export async function wifi(g) {
  const router = group(g, [0.9, 0, -1.3], [0, -0.22, 0]);
  put(router, box(4.2, 0.62, 2.4, 0.16), mat('#221c29', 0.42, 0, { clearcoat: 0.3 }), [0, 0.42, 0]);
  put(router, box(3.7, 0.04, 1.9, 0.02), mat('#17121c', 0.7), [0, 0.74, 0]);
  for (let i = 0; i < 11; i++) put(router, box(0.08, 0.05, 1.3, 0.02), mat('#0c090f', 0.8), [-1.5 + i * 0.3, 0.765, -0.1]);
  for (const [x, a] of [[-1.8, 0.2], [-0.6, 0.05], [0.6, -0.06], [1.8, -0.22]]) {
    const arm = group(router, [x, 0.55, -1.25], [-0.08, 0, a]);
    put(arm, cyl(0.15, 0.15, 0.5), mat('#17121c', 0.5), [0, 0, 0], [0, 0, PI / 2]);
    put(arm, box(0.34, 3.0, 0.16, 0.08), mat('#221c29', 0.45), [0, 1.62, 0]);
  }
  ['#59e08c', '#59e08c', '#f4b545', '#59e08c', '#59e08c'].forEach((c, i) => put(router, box(0.17, 0.07, 0.03, 0.015), glow(c, 3.2), [-0.8 + i * 0.4, 0.46, 1.205]).castShadow = false);
  // ขีดสัญญาณเป็นแท่งตั้ง สองขีดติด สองขีดดับ
  [0.7, 1.25, 1.8, 2.35].forEach((h, i) => {
    const on = i < 2, m = on ? mat('#f08a4a', 0.35, 0, { emissive: '#e8571f', emissiveIntensity: 1.1, clearcoat: 0.6 }) : mat('#4b3d57', 0.45, 0, { clearcoat: 0.5 });
    put(g, box(0.62, h, 0.62, 0.1), m, [-2.0 + i * 0.86, h / 2, 1.5 - i * 0.12]);
  });
  phone(g, await picture('/shots/wifi.webp', [0.09, 0.02, 0.3, 0.98]), [2.7, 0, 2.2], [0, -0.35, 0]);
  const cable = mat('#3e6fc0', 0.5);
  put(g, tube([[2.3, 0.4, -2.5], [3.8, 0.14, -2.9], [5, 0.12, -1.5], [4.6, 0.12, 0.3], [3.9, 0.12, 0.1], [4.1, 0.12, -1.0], [5.2, 0.15, -0.8], [5.4, 0.12, 1.4], [4.7, 0.12, 2.8], [5.6, 0.12, 3.5], [7.4, 0.12, 2.5], [9.2, 0.12, 3.3], [11, 0.12, 2.0], [12.3, 0.12, -0.4], [14.4, 0.12, -2.4], [16.3, 0.2, -2.6]], 0.1), cable); // สายยาวไปถึงจอแจ้งซ่อม กล้องวิ่งตามสายเส้นนี้
}

// a: แจ้งซ่อม
export async function smartfix(g) {
  const panel = group(g, [0.7, 0, -1.6], [0, -0.16, 0]);
  put(panel, box(2.4, 0.16, 1.5, 0.08), metal('#56505e', 0.4), [0, 0.08, 0]);
  put(panel, box(0.5, 1.4, 0.24, 0.08), metal('#56505e', 0.4), [0, 0.7, -0.35], [-0.2, 0, 0]);
  const head = group(panel, [0, 2.0, 0], [-0.2, 0, 0]);
  put(head, box(5, 3.2, 0.26, 0.14), mat('#1a161f', 0.35, 0.3));
  put(head, new THREE.PlaneGeometry(4.64, 2.86), screen(await picture('/shots/smartfix.webp', [0, 0, 1, 0.985]), 0.75), [0, 0, 0.136]).castShadow = false;
  // ประแจ
  const w = new THREE.Shape();
  w.moveTo(-1.55, -0.2); w.lineTo(1.35, -0.2); w.bezierCurveTo(1.5, -0.62, 2.0, -0.72, 2.32, -0.5); w.lineTo(1.98, -0.24); w.lineTo(1.98, 0.24); w.lineTo(2.32, 0.5); w.bezierCurveTo(2.0, 0.72, 1.5, 0.62, 1.35, 0.2); w.lineTo(-1.55, 0.2); w.bezierCurveTo(-1.75, 0.62, -2.5, 0.6, -2.55, 0); w.bezierCurveTo(-2.5, -0.6, -1.75, -0.62, -1.55, -0.2);
  const hole = new THREE.Path(); for (let i = 0; i <= 6; i++) { const a = i * PI / 3; hole[i ? 'lineTo' : 'moveTo'](-2.02 + Math.cos(a) * 0.29, Math.sin(a) * 0.29); } w.holes.push(hole);
  put(g, extrude(w, 0.16, 0.05), metal('#c6c3cc', 0.25), [-0.5, 0.06, 2.0], [-PI / 2, 0, 0.32]);
  // ไขควง
  const driver = group(g, [2.5, 0.27, 1.7], [0, -0.75, PI / 2]);
  put(driver, turned([[0, 0], [0.16, 0], [0.24, 0.12], [0.27, 0.5], [0.22, 1.1], [0.27, 1.5], [0.2, 1.72], [0, 1.74]]), glaze(C.crimson));
  put(driver, cyl(0.07, 0.07, 2.0), metal('#d5d3da', 0.2), [0, -1.0, 0]);
  put(driver, box(0.2, 0.3, 0.05, 0.01), metal('#d5d3da', 0.2), [0, -2.1, 0]);
  const r = dice(9), hex = Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * 0.24, Math.sin(i * PI / 3) * 0.24]);
  for (const [x, z] of [[-2.7, 1.2], [-2.2, 3.2], [1.0, 3.3], [4.1, 2.9], [3.6, 0.7]]) {
    const s = new THREE.Shape(hex.map(([a, b]) => new THREE.Vector2(a, b))); const o = new THREE.Path(); o.absarc(0, 0, 0.12, 0, PI * 2, true); s.holes.push(o);
    put(g, extrude(s, 0.14, 0.025), metal(r() > 0.5 ? '#c9a55a' : '#bdbac4', 0.25), [x, 0.03, z], [-PI / 2, 0, r() * 3]);
  }
}

// n: จัดกะ เครื่องตอกบัตรที่บอกเวลาตีสอง
export async function shift(g) {
  const clock = group(g, [0.2, 0, -1.4], [0, 0.16, 0]);
  const body = glaze('#2e5d50', { roughness: 0.45, clearcoat: 0.45 });
  put(clock, box(3.4, 3.9, 2.0, 0.24), body, [0, 1.95, 0]);
  put(clock, box(3.0, 0.8, 0.9, 0.14), body, [0, 0.55, 1.15]);
  put(clock, box(1.9, 0.1, 0.3, 0.03), mat('#0c0a0e', 0.6), [0, 0.96, 1.2]);
  const face = canvas(1024, 1024, (c) => {
    c.fillStyle = '#f4ecd9'; c.fillRect(0, 0, 1024, 1024); c.translate(512, 512); c.fillStyle = c.strokeStyle = '#2a1a2f';
    for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * PI / 30); c.fillRect(-(i % 5 ? 3 : 8), -470, i % 5 ? 6 : 16, i % 5 ? 26 : 52); c.restore(); }
    c.font = "700 108px 'Bai Jamjuree'"; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) c.fillText(i, Math.sin(i * PI / 6) * 345, -Math.cos(i * PI / 6) * 345);
  });
  put(clock, new THREE.CircleGeometry(1.28, 96), mat('#fff', 0.5, 0, { map: face, emissive: '#ffe2b0', emissiveMap: face, emissiveIntensity: 0.12 }), [0, 2.35, 1.012]).castShadow = false;
  put(clock, ring(1.32, 0.1), metal('#d2b06a', 0.25), [0, 2.35, 1.02]);
  put(clock, box(0.12, 0.8, 0.05, 0.02), mat('#1c1222', 0.4), [Math.sin(PI / 3) * 0.32, 2.35 + Math.cos(PI / 3) * 0.32, 1.06], [0, 0, -PI / 3]);
  put(clock, box(0.08, 1.12, 0.05, 0.02), mat('#1c1222', 0.4), [0, 2.86, 1.09]);
  put(clock, cyl(0.1, 0.1, 0.1), metal('#d2b06a'), [0, 2.35, 1.09], [PI / 2, 0, 0]);
  const card = (seed) => canvas(384, 704, (c, w, h) => {
    const r = dice(seed); c.fillStyle = '#efe3c6'; c.fillRect(0, 0, w, h); c.fillStyle = C.crimson; c.fillRect(0, 0, w, 86);
    c.strokeStyle = '#2a1a2f77'; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const y = 130 + i * 70; c.strokeRect(24, y, 336, 70); c.fillStyle = '#35518a'; c.font = "600 34px 'Bai Jamjuree'"; if (i < 6) { c.fillText(`0${6 + Math.floor(r() * 3)}:0${Math.floor(r() * 9)}`, 96, y + 48); c.fillText(`1${4 + Math.floor(r() * 4)}:0${Math.floor(r() * 9)}`, 232, y + 48); } }
    c.beginPath(); c.moveTo(78, 130); c.lineTo(78, 690); c.moveTo(216, 130); c.lineTo(216, 690); c.stroke();
  });
  put(clock, box(1.5, 1.9, 0.03, 0.01), paper(card(1)), [0, 1.0, 1.25], [-0.06, 0, 0.03]); // เสียบลึกพอให้เห็นเข็มนาฬิกา
  // กล่องเสียบบัตร
  const rack = group(g, [3.6, 0, -0.9], [0, -0.3, 0]);
  put(rack, box(2.0, 2.2, 1.6, 0.1), mat('#6b4028', 0.55), [0, 1.1, -0.1]);
  for (let i = 0; i < 4; i++) put(rack, box(1.55, 1.7, 0.03, 0.01), paper(card(i + 3)), [i * 0.05 - 0.08, 2.15 - i * 0.16, -0.55 + i * 0.32], [0.05 - i * 0.03, 0, i * 0.03 - 0.04]);
  put(g, sheet(1.6, 2.9, 0.12), paper(card(9)), [-1.2, 0.04, 2.5], [0, 0.4, 0]);
  put(g, sheet(1.6, 2.9, 0.06), paper(card(12)), [0.9, 0.05, 2.7], [0, -0.22, 0]);
}

// g: ประเมินผู้ป่วย
export async function patient(g) {
  const board = group(g, [0.2, 0.02, 0.3], [0, 0.24, 0]);
  put(board, box(4.0, 0.14, 5.4, 0.12), mat('#9a6440', 0.5, 0, { clearcoat: 0.3 }), [0, 0.07, 0]);
  const chart = canvas(1024, 1360, (c, w, h) => {
    c.fillStyle = '#f6f1e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#17604f'; c.fillRect(56, 150, w - 112, 90);
    c.strokeStyle = '#17604f55'; c.lineWidth = 3;
    const r = dice(4), tint = ['#f6f1e6', '#ffe08a', '#f7a45f', '#e2574c'];
    for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) { const v = x ? Math.max(0, Math.floor(r() * 6) - 2) : 0; c.fillStyle = tint[Math.min(3, v)]; c.fillRect(56 + x * 114, 240 + y * 74, 114, 74); c.strokeRect(56 + x * 114, 240 + y * 74, 114, 74); c.fillStyle = '#2a1a2f'; c.font = "600 38px 'Bai Jamjuree'"; if (x) c.fillText(v, 100 + x * 114, 290 + y * 74); }
    c.strokeStyle = '#17604f33'; for (let i = 0; i <= 38; i++) { c.beginPath(); c.moveTo(56 + i * 24, 850); c.lineTo(56 + i * 24, 1260); c.stroke(); } for (let i = 0; i <= 17; i++) { c.beginPath(); c.moveTo(56, 850 + i * 24); c.lineTo(968, 850 + i * 24); c.stroke(); }
    c.strokeStyle = '#c1244b'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); for (let x = 56; x < 968; x += 2) { const t = ((x - 56) % 228) / 228; const y = t > 0.4 && t < 0.44 ? 40 : t >= 0.44 && t < 0.5 ? -170 : t >= 0.5 && t < 0.54 ? 90 : t > 0.66 && t < 0.82 ? -34 * Math.sin((t - 0.66) / 0.16 * PI) : 0; c.lineTo(x, 1090 + y); } c.stroke();
  });
  put(board, sheet(3.6, 4.7, 0.05), paper(chart), [0, 0.18, 0.25]);
  put(board, box(2.0, 0.14, 0.8, 0.06), metal('#c9c6cf', 0.22), [0, 0.24, -2.2]);
  put(board, cyl(0.16, 0.16, 1.5), metal('#c9c6cf', 0.22), [0, 0.34, -2.45], [0, 0, PI / 2]);
  // หูฟังหมอ
  const rubber = mat('#33526e', 0.38, 0, { clearcoat: 0.4 });
  put(g, tube([[3.2, 0.3, -2.0], [3.3, 0.16, -0.7], [2.9, 0.16, 0.6], [3.5, 0.16, 1.7], [4.4, 0.18, 2.1], [4.5, 0.2, 3.2], [3.4, 0.2, 3.6], [2.6, 0.24, 3.0]], 0.13), rubber);
  put(g, tube([[3.2, 0.3, -2.0], [2.9, 0.36, -2.7], [2.55, 0.42, -3.5], [2.75, 0.46, -4.4]], 0.09), metal('#c9c6cf', 0.2));
  put(g, tube([[3.2, 0.3, -2.0], [3.6, 0.36, -2.7], [4.1, 0.42, -3.4], [4.1, 0.46, -4.3]], 0.09), metal('#c9c6cf', 0.2));
  put(g, cyl(0.62, 0.62, 0.16), metal('#d5d3da', 0.18), [2.4, 0.2, 2.8]);
  put(g, cyl(0.5, 0.62, 0.12), metal('#d5d3da', 0.18), [2.4, 0.33, 2.8]);
  put(g, ring(0.6, 0.06), rubber, [2.4, 0.28, 2.8], [PI / 2, 0, 0]);
  // ปรอทวัดไข้
  const t = group(g, [-1.2, 0.16, 3.6], [0, -0.2, PI / 2]);
  put(t, box(0.42, 2.0, 0.22, 0.1), glaze('#f2eee6'), [0, 0, 0]);
  put(t, cyl(0.07, 0.09, 1.0), glaze('#f2eee6'), [0, -1.4, 0]);
  put(t, cyl(0.06, 0.06, 0.24), metal(), [0, -2.0, 0]);
  put(t, box(0.24, 0.8, 0.02, 0.01), mat('#9db38f', 0.3), [-0.0, 0.2, 0.112]);
}

// x: จองห้องประชุม โมเดลสามชั้นแบบเดียวกับหน้าแรกของแอป
export async function meeting(g) {
  const m = group(g, [0.9, 0, -0.1], [0, -0.28, 0]), navy = '#1f3157';
  m.scale.setScalar(0.84); // main.js ใช้ตัวเลขเดียวกันตอนวางกล้อง
  const tan = mat('#b98d5b', 0.5, 0, { clearcoat: 0.4 }), white = mat('#cfcac2', 0.75), brass = metal('#c9a55a');
  const floors = [['#a9c4e4', C.crimson, 12], ['#e9a9b6', '#3f78bd', 14], ['#a9c4e4', C.crimson, 12]];
  floors.forEach(([edge, color, seats], k) => {
    const f = group(m, [0, k * 1.9, 0], [0, k * 0.2, 0]), cloth = mat(color, 0.55, 0, { clearcoat: 0.25 });
    put(f, turned([[0, 0], [2.4, 0], [2.56, 0.1], [2.56, 0.2], [2.4, 0.28], [0, 0.28]]), glaze(edge));
    put(f, cyl(2.36, 2.36, 0.04, 128), white, [0, 0.28, 0]);
    put(f, cyl(0.42, 0.55, 0.42), white, [0, 0.5, 0]);
    put(f, turned([[0, 0], [1.06, 0], [1.12, 0.05], [1.06, 0.1], [0, 0.1]]), tan, [0, 0.72, 0]);
    put(f, cyl(0.2, 0.26, 0.07), mat('#2a2430', 0.4), [0, 0.85, 0]); // ลำโพงประชุมกลางโต๊ะ
    for (let i = 0; i < seats; i++) {
      const a = i / seats * PI * 2, c = group(f, [Math.sin(a) * 1.62, 0.3, Math.cos(a) * 1.62], [0, a, 0]);
      put(c, cyl(0.035, 0.035, 0.3), brass, [0, 0.15, 0]); put(c, cyl(0.15, 0.17, 0.03), brass, [0, 0.02, 0]);
      put(c, box(0.44, 0.12, 0.42, 0.055), cloth, [0, 0.35, 0]);
      put(c, box(0.44, 0.52, 0.1, 0.05), cloth, [0, 0.66, 0.2], [0.12, 0, 0]);
      if (i % 3 === k) put(f, box(0.24, 0.015, 0.32, 0.005), white, [Math.sin(a) * 0.84, 0.83, Math.cos(a) * 0.84], [0, a, 0]);
    }
    // ไฟเพดานของสองชั้นล่าง
    if (k < 2) { put(f, cyl(0.62, 0.62, 0.05), glow('#ffd9a0', 2.2), [0, 1.88, 0]).castShadow = false; const light = new THREE.PointLight('#ffcf94', 9, 7); light.position.set(0, 1.55, 0); f.add(light); }
  });
  // เสาทองเหลืองรับแต่ละชั้น เว้นด้านหน้ากับด้านขวาให้กล้องลอด
  for (const a of [0.62, 2.35, 3.75, 5.3]) put(m, cyl(0.05, 0.05, 3.9), brass, [Math.sin(a) * 2.32, 1.95, Math.cos(a) * 2.32]);
  // จอบนชั้นบนสุด โชว์ตารางจองของวัน
  const plan = canvas(1024, 640, (c, w, h) => {
    c.fillStyle = '#e8f0f8'; c.fillRect(0, 0, w, h); c.fillStyle = navy; c.fillRect(0, 0, w, 96);
    c.fillStyle = '#fff'; c.font = "600 52px 'Bai Jamjuree'"; c.fillText('ห้องว่างวันนี้', 40, 66);
    [[0.1, 0.3], [0.45, 0.2], [0.05, 0.18], [0.5, 0.35], [0.2, 0.25]].forEach(([x, l], i) => { const y = 136 + i * 98; c.fillStyle = '#cfdcea'; c.beginPath(); c.roundRect(40, y, 944, 72, 14); c.fill(); c.fillStyle = i % 2 ? '#3f78bd' : C.crimson; c.beginPath(); c.roundRect(40 + x * 944, y, l * 944, 72, 14); c.fill(); c.fillStyle = '#4fb286'; c.beginPath(); c.roundRect(40 + 0.88 * 944, y, 70, 72, 14); c.fill(); });
  });
  const tv = group(m, [0, 4.9, -2.05]);
  put(tv, box(2.3, 1.46, 0.1, 0.05), mat(navy, 0.4), [0, 0.42, 0]); put(tv, new THREE.PlaneGeometry(2.14, 1.32), screen(plan, 0.7), [0, 0.42, 0.054]).castShadow = false;
  for (const x of [-0.8, 0.8]) put(tv, cyl(0.04, 0.04, 0.9), brass, [x, -0.45, 0]);
  // กล่องข้อความกับปฏิทิน ของประดับจากหน้าแอป
  const b = group(g, [3.4, 0, 3.1], [0, -0.35, 0]), pink = glaze('#eda8b4');
  put(b, box(1.5, 1.0, 0.42, 0.2), pink, [0, 0.72, 0]); put(b, new THREE.ConeGeometry(0.24, 0.5, 4), pink, [-0.4, 0.2, 0], [PI, 0.78, 0]);
  for (const x of [-0.36, 0, 0.36]) put(b, ball(0.095), mat(C.crimson, 0.4), [x, 0.74, 0.2]);
  const days = canvas(768, 640, (c, w, h) => { c.fillStyle = '#f6f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#3f78bd'; c.fillRect(0, 0, w, 130); c.fillStyle = '#fff'; c.font = "700 72px 'Bai Jamjuree'"; c.textAlign = 'center'; c.fillText('ธันวาคม', w / 2, 90); c.font = "600 50px 'Bai Jamjuree'"; for (let i = 0; i < 31; i++) { const x = 72 + (i + 2) % 7 * 104, y = 205 + Math.floor((i + 2) / 7) * 92; if (i === 29) { c.fillStyle = C.crimson; c.beginPath(); c.arc(x, y - 17, 42, 0, 7); c.fill(); } c.fillStyle = i === 29 ? '#fff' : '#2a1a2f'; c.fillText(i + 1, x, y); } });
  put(g, box(2.1, 0.1, 1.75, 0.04), mat('#3f78bd', 0.5), [0.7, 0.05, 3.7], [0, 0.16, 0]);
  put(g, sheet(2.02, 1.68), paper(days), [0.7, 0.106, 3.7], [0, 0.16, 0]);
}

// r: บอร์ดหางาน
export async function jobs(g) {
  const board = group(g, [0.6, 0, -1.5], [-0.12, -0.14, 0]);
  const cork = canvas(1024, 768, (c, w, h) => { c.fillStyle = '#a8713f'; c.fillRect(0, 0, w, h); const r = dice(8); for (let i = 0; i < 26000; i++) { c.fillStyle = ['#c99359', '#7d4e28', '#b98049', '#5f381c'][Math.floor(r() * 4)] + '88'; c.fillRect(r() * w, r() * h, 1 + r() * 6, 1 + r() * 5); } });
  put(board, box(6.0, 4.2, 0.18, 0.04), mat('#fff', 0.95, 0, { map: cork, bumpMap: cork, bumpScale: 2 }), [0, 2.2, 0]);
  for (const [x, y, w, h] of [[0, 4.28, 6.3, 0.26], [0, 0.13, 6.3, 0.26], [-3.02, 2.2, 0.26, 4.3], [3.02, 2.2, 0.26, 4.3]]) put(board, box(w, h, 0.36, 0.05), mat('#4b2c1d', 0.5), [x, y, 0.04]);
  const card = (color, seed) => canvas(400, 480, (c, w, h) => { const r = dice(seed); c.fillStyle = color; c.fillRect(0, 0, w, h); c.fillStyle = '#23255c'; c.fillRect(36, 48, 200 + r() * 110, 30); c.fillRect(36, 94, 120 + r() * 90, 30); c.globalAlpha = 0.45; for (let i = 0; i < 4; i++) c.fillRect(36, 176 + i * 38, 200 + r() * 120, 12); c.globalAlpha = 1; c.fillRect(36, 384, 170, 26); });
  const colors = ['#fbf7ef', '#ffd84f', '#f8b3cf', '#fbf7ef', '#a5e3c1', '#fbf7ef'], r = dice(31);
  colors.forEach((color, i) => {
    const x = (i % 3 - 1) * 1.86 + (r() - 0.5) * 0.2, y = 3.2 - Math.floor(i / 3) * 1.95 + (r() - 0.5) * 0.16, a = (r() - 0.5) * 0.18;
    const c = put(board, sheet(1.42, 1.7, 0.07), paper(card(color, i + 40)), [x, y, 0.13], [PI / 2, 0, 0]); c.rotation.set(PI / 2, a, 0);
    const pin = group(board, [x, y + 0.68, 0.15], [PI / 2, 0, 0]), color2 = [C.crimson, '#35518a', C.gold][i % 3];
    put(pin, cyl(0.1, 0.16, 0.2), glaze(color2), [0, 0.12, 0]); put(pin, cyl(0.15, 0.1, 0.1), glaze(color2), [0, 0.26, 0]);
  });
  mug(g, [3.6, 0, 1.5], C.lilac, -0.6);
  put(g, sheet(1.6, 1.9, 0.06, 0.4), paper(card('#ffd84f', 60)), [-1.6, 0.04, 2.2], [0, 0.35, 0]);
  put(g, sheet(1.6, 1.9, 0.1), paper(card('#fbf7ef', 61)), [0.4, 0.05, 2.6], [0, -0.2, 0]);
  for (const [x, z, a, c] of [[1.9, 2.0, 0.3, C.crimson], [2.2, 2.9, 1.9, C.gold], [-2.9, 1.2, 2.6, '#35518a']]) { const p = group(g, [x, 0.15, z], [0, a, PI / 2 - 0.25]); put(p, cyl(0.1, 0.16, 0.2), glaze(c), [0, 0.12, 0]); put(p, cyl(0.15, 0.1, 0.1), glaze(c), [0, 0.26, 0]); put(p, cyl(0.015, 0.004, 0.36), metal(), [0, -0.16, 0]); }
}

// ต้นโต๊ะ: ชื่อบนคีย์แคปแปดตัว หันหน้าไปทาง -x
// ไพ่ทาโรต์ใต้แสงเทียน: ดาว จันทร์ อาทิตย์ จากกลางคืนไปเช้า
export async function tarot(g) {
  const card = (name) => new URL(`./cards/${name}`, import.meta.url).href;
  const cloth = canvas(1024, 1024, (c) => {
    c.fillStyle = '#7d1836'; c.fillRect(0, 0, 1024, 1024); c.strokeStyle = '#e0ad55'; c.lineWidth = 7;
    for (const r of [488, 462, 300]) { c.beginPath(); c.arc(512, 512, r, 0, 7); c.stroke(); }
    c.lineWidth = 3; for (let i = 0; i < 24; i++) { const t = i * PI / 12; c.beginPath(); c.moveTo(512 + 300 * Math.cos(t), 512 + 300 * Math.sin(t)); c.lineTo(512 + 462 * Math.cos(t), 512 + 462 * Math.sin(t)); c.stroke(); }
  });
  put(g, new THREE.CircleGeometry(4.7, 128).rotateX(-PI / 2), mat('#fff', 0.95, 0, { map: cloth, sheen: 0.6, sheenColor: '#ff8fa8' }), [0.9, 0.03, 0.1]);
  // ไพ่สามใบที่เปิดแล้ว
  for (const [i, name] of ['m17.jpg', 'm18.jpg', 'm19.jpg'].entries()) put(g, sheet(1.85, 3.15, 0.07), mat('#f0e8dc', 0.5, 0, { map: await picture(card(name)), side: THREE.DoubleSide, clearcoat: 0.3 }), [-1.15 + i * 2.1, 0.06, 1.55 - (i === 1 ? 0.18 : 0)], [0, [0.1, 0, -0.11][i], 0]);
  // สำรับที่เหลือ คว่ำอยู่
  const art = new Image(); art.src = card('back.svg'); await art.decode();
  const back = canvas(600, 1038, (c, w, h) => c.drawImage(art, 0, 0, w, h)), r = dice(78), deck = group(g, [4.0, 0.04, -1.5], [0, -0.35, 0]);
  for (let i = 0; i < 16; i++) put(deck, box(1.75, 0.045, 3.0, 0.02), mat('#efe0bd', 0.7), [(r() - 0.5) * 0.07, 0.025 + i * 0.05, (r() - 0.5) * 0.07], [0, (r() - 0.5) * 0.05, 0]);
  put(deck, sheet(1.75, 3.0), mat('#fff', 0.5, 0, { map: back, clearcoat: 0.3 }), [0, 0.835, 0]);
  // ลูกแก้วบนฐานทองเหลือง
  const orb = group(g, [1.0, 0, -2.1]), brass = () => metal('#c9964a', 0.3);
  put(orb, turned([[1.0, 0], [1.02, 0.12], [0.7, 0.26], [0.6, 0.42], [0.78, 0.62], [0.7, 0.66]]), brass());
  const mist = canvas(1024, 512, (c, w, h) => { c.fillStyle = '#0d3a40'; c.fillRect(0, 0, w, h); const q = dice(5); c.filter = 'blur(26px)'; for (let i = 0; i < 46; i++) { c.fillStyle = ['#2f7f80', '#7fc9bd', '#0a2a33', '#8f7bc9'][Math.floor(q() * 4)] + '88'; c.beginPath(); c.ellipse(q() * w, q() * h, 40 + q() * 130, 14 + q() * 34, q() * 3, 0, 7); c.fill(); } });
  put(orb, ball(1.2), mat('#fff', 0.06, 0, { map: mist, emissive: '#fff', emissiveMap: mist, emissiveIntensity: 0.35, clearcoat: 1, clearcoatRoughness: 0.02 }), [0, 1.72, 0], [0.3, 0.8, 0.2]);
  // เทียนสามเล่ม สูงต่ำไม่เท่ากันเหมือนในเว็บ
  const wax = () => mat('#f6e6c8', 0.55, 0, { emissive: '#ff9a45', emissiveIntensity: 0.16, clearcoat: 0.2 });
  const fire = canvas(8, 128, (c) => { const f = c.createLinearGradient(0, 128, 0, 0); for (const [t, k] of [[0, '#6a4a7a'], [0.14, '#ff9a3a'], [0.36, '#fff0c4'], [0.62, '#ffb64f'], [1, '#e8621c']]) f.addColorStop(t, k); c.fillStyle = f; c.fillRect(0, 0, 8, 128); });
  for (const [x, z, h] of [[-2.1, -1.5, 2.5], [-0.9, -2.9, 1.7], [2.9, -3.3, 2.1]]) {
    const k = group(g, [x, 0.03, z]);
    put(k, turned([[0.0, 0], [0.72, 0], [0.76, 0.1], [0.3, 0.18], [0.24, 0.32], [0.44, 0.4], [0.42, 0.46], [0, 0.46]]), brass());
    put(k, turned([[0.31, 0.4], [0.3, 0.4 + h * 0.5], [0.3, 0.36 + h], [0.24, 0.41 + h], [0, 0.35 + h]]), wax());
    for (const [a, l] of [[0.6, 0.55], [2.4, 0.9], [4.4, 0.4]]) put(k, new THREE.CapsuleGeometry(0.055, l, 6, 12), wax(), [0.29 * Math.cos(a), 0.36 + h - l / 2, 0.29 * Math.sin(a)]);
    put(k, cyl(0.02, 0.02, 0.2, 8), mat('#1a1210', 0.9), [0, 0.45 + h, 0]);
    const flame = put(k, turned([[0, 0], [0.1, 0.09], [0.13, 0.22], [0.08, 0.44], [0.025, 0.62], [0, 0.7]]), new THREE.MeshBasicMaterial({ map: fire, color: new THREE.Color(2.6, 2.6, 2.6) }), [0, 0.47 + h, 0]); flame.castShadow = false;
    const light = new THREE.PointLight('#ff9d4a', 13, 18, 2); light.position.set(0, 1.0 + h, 0); k.add(light);
  }
}

export async function nameplate(g, letters) {
  const row = group(g, [0, 0, 0], [0, -PI / 2, 0]), size = 1.42, gap = 1.5, w = letters.length * gap + 0.5;
  const deck = group(row, [0, 0.42, 0], [0.62, 0, 0]);
  put(deck, box(w, 0.5, 2.1, 0.16), mat('#2a1c33', 0.4, 0.2, { clearcoat: 0.4 }), [0, 0.3, 0]);
  put(row, box(w - 0.6, 0.62, 0.7, 0.1), mat('#1d1424', 0.5), [0, 0.5, -0.75]);
  const under = put(deck, box(w - 0.4, 0.04, 1.6, 0.01), glow('#c22a52', 0.14), [0, 0.545, 0]); under.castShadow = false;
  [...letters].forEach((l, i) => { const k = keycap(l, size, i === 0 ? { color: C.crimson, ink: C.cream } : {}); k.position.set((i - (letters.length - 1) / 2) * gap, 0.66, 0); deck.add(k); });
  // กรอบรูปโปรไฟล์กับแก้วกาแฟ
  const frame = group(g, [5.0, 0, 1.7], [0, -PI / 2 - 0.2, 0]), lean = group(frame, [0, 0, 0], [-0.16, 0, 0]);
  put(lean, box(3.0, 3.0, 0.22, 0.06), mat('#c39a55', 0.35, 0.7), [0, 1.5, 0]);
  put(lean, new THREE.PlaneGeometry(2.5, 2.5), mat('#a89fb0', 0.4, 0, { map: await picture('/avatar.webp') }), [0, 1.5, 0.118]).castShadow = false;
  mug(g, [4.4, 0, 4.7], C.lilac, 0.6);
  // ปุ่มดาว ปุ่มที่เก้าซึ่งไม่ได้อยู่ในชื่อ
  const stand = group(g, [6.4, 0, -4.0], [0, -PI / 2 + 0.22, 0]), star = keycap('★', 1.6, { color: C.gold, ink: C.plum });
  put(stand, box(1.5, 0.78, 0.7, 0.08), mat('#2a1c33', 0.4, 0.2, { clearcoat: 0.4 }), [0, 0.39, -0.3]); star.position.set(0, 0.5, 0); star.rotation.x = 0.66; stand.add(star);
}
