import { useEffect, useState } from 'react';
import { keys, profile, projects, skills, words } from './data.js';
import { FRAMES, LAST, frameUrl, timeAt, useWalk } from './walk.js';

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* โหมดส่วนตัวบางเบราว์เซอร์ไม่ให้เก็บ */ } };

const stops = projects.slice(0, keys.length), more = projects.slice(keys.length);

export default function App() {
  const [lang, setLang] = useState(() => { const saved = read('lang'); return saved === 'en' || saved === 'th' ? saved : navigator.language.startsWith('th') ? 'th' : 'en'; });
  const [lamp, setLamp] = useState(true);
  const { root, canvas, clock, walking, at, go } = useWalk();
  const other = lang === 'en' ? 'th' : 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = words.title[lang];
  }, [lang]);

  // กดปุ่มบนคีย์บอร์ดเพื่อไปที่ผลงานนั้น ปุ่มดาวคือ * (Shift+8 หรือบนแป้นตัวเลข)
  useEffect(() => {
    const press = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const star = e.key === '*' || (e.shiftKey && e.code === 'Digit8');
      const k = keys.findIndex((l) => (l === '★' ? star : e.code === `Key${l.toUpperCase()}`));
      if (k >= 0) go(k + 1);
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [go]);

  // แตะหรือคลิกแล้วไม่ต้องค้างที่ปุ่ม ไม่งั้นพอกดปุ่มเสียงบนมือถือ เบราว์เซอร์จะโชว์กรอบของคนใช้คีย์บอร์ด (กด Enter จะได้ detail เป็น 0)
  const release = (e) => { if (e.detail) document.activeElement?.blur(); };
  const visit = (k) => (e) => { e.preventDefault(); go(k); };
  const view = (k, name = `still-${k}`) => (!walking || Math.abs(k - at) <= 1) && (
    <img className="view" src={`/walk/${name}.webp`} srcSet={name === `still-${k}` ? `${frameUrl(k * FRAMES)} 1280w, /walk/${name}.webp 2240w` : undefined} sizes="(max-width: 899px) 170vw, 100vw" alt="" width="2240" height="1260" loading={k && !walking ? 'lazy' : undefined} />
  );

  return (
    <div ref={root} className="desk" data-walking={walking || undefined} onClick={release}>
      {walking && <div className="stage" aria-hidden="true"><canvas ref={canvas} width="1280" height="720" /></div>}
      <header>
        <a className="name" href="#start" onClick={visit(0)}><img src={profile.avatar} alt="" width="34" height="34" />{profile.name}</a>
        <a href={profile.github}>GitHub</a>
        <button type="button" lang={other} onClick={() => { keep('lang', other); setLang(other); }}>{words.language[lang]}</button>
      </header>

      <main>
        <section className="stop start" id="start">
          {walking ? view(0) : <img className="view" src="/walk/still-0-tall.webp" alt="" width="1080" height="1600" />}
          <div className="panel">
            <div className="intro">
              <h1>{words.headline[lang]}</h1>
              <p>{profile.about[lang]}</p>
            </div>
            <nav className="contents" aria-label={words.projects[lang]}>
              <ol>
                {stops.map((p, i) => (
                  <li key={p.repo}><a href={`#${p.shot}`} onClick={visit(i + 1)}><Key letter={keys[i]} /><span>{p.title[lang]}</span><time>{timeAt(i + 1)}</time></a></li>
                ))}
              </ol>
            </nav>
          </div>
        </section>

        {stops.map((p, i) => (
          <section className="stop project" id={p.shot} key={p.repo} aria-labelledby={`${p.shot}-title`}>
            {view(i + 1)}
            <div className="panel">
              <h2 id={`${p.shot}-title`}><Key letter={keys[i]} />{p.title[lang]}</h2>
              <p>{p.text[lang]}</p>
              <img className="shot" src={`/shots/${p.shot}.webp`} alt={words.shot[lang](p.title[lang])} width="960" height="600" loading="lazy" />
              <p className="made">{words.made[lang]} {p.made.join(', ')}</p>
              <p className="links"><Links project={p} lang={lang} /></p>
            </div>
          </section>
        ))}

        <section className="stop bed" id="bed" data-lamp={lamp ? 'on' : 'off'}>
          {view(LAST)}
          {view(LAST, `still-${LAST}-off`)}
          <div className="panel">
            <h2>{words.morning[lang]}</h2>
            <h3>{words.tools[lang]}</h3>
            <dl>{skills.map((s) => <div key={s.name.en}><dt>{s.name[lang]}</dt><dd>{s.items.join(', ')}</dd></div>)}</dl>
            {more.length > 0 && <>
              <h3>{words.more[lang]}</h3>
              <ul className="more">{more.map((p) => <li key={p.repo}><strong>{p.title[lang]}</strong><Links project={p} lang={lang} /></li>)}</ul>
            </>}
            <p className="links">
              <a className="button" href={profile.github}>{words.github[lang]}</a>
              <button type="button" className="plain" onClick={() => setLamp(!lamp)}>{words[lamp ? 'lampOff' : 'lampOn'][lang]}</button>
            </p>
          </div>
        </section>
      </main>

      <nav className="keys" aria-label={words.projects[lang]}>
        <time ref={clock} aria-hidden="true">{timeAt(0)}</time>
        <ol>
          {stops.map((p, i) => (
            <li key={p.repo}><a href={`#${p.shot}`} onClick={visit(i + 1)} aria-label={p.title[lang]} aria-current={at === i + 1 ? 'true' : undefined}><Key letter={keys[i]} /></a></li>
          ))}
        </ol>
        <p aria-hidden="true">{at === 0 ? words.start[lang] : stops[at - 1]?.title[lang]}</p>
      </nav>
    </div>
  );
}

const Key = ({ letter }) => (letter === '★'
  ? <kbd className="key star" aria-hidden="true"><svg viewBox="-12 -12 24 24"><path d="M0-10 2.6-3.6 9.5-3.1 4.2 1.4 5.9 8.1 0 4.5-5.9 8.1-4.2 1.4-9.5-3.1-2.6-3.6Z" /></svg></kbd>
  : <kbd className="key" aria-hidden="true">{letter}</kbd>);

function Links({ project: p, lang }) {
  const link = (action, href, style) => <a className={style} href={href} aria-label={words.of[lang](action, p.title[lang])}>{action}</a>;
  return <>{p.demo && link(words.play[lang], p.demo, 'button')}{link(words.code[lang], `${profile.github}/${p.repo}`, p.demo ? 'plain' : 'button')}</>;
}
