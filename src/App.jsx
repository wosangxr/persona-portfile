import { useEffect, useState } from 'react';
import { profile, projects, skills, words } from './data.js';

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const keep = (key, value) => { try { localStorage.setItem(key, value); } catch { /* โหมดส่วนตัวบางเบราว์เซอร์ไม่ให้เก็บ */ } };

export default function App() {
  const [lang, setLang] = useState(() => { const saved = read('lang'); return saved === 'en' || saved === 'th' ? saved : navigator.language.startsWith('th') ? 'th' : 'en'; });
  const [lit, setLit] = useState(() => document.documentElement.dataset.light !== 'off');
  const other = lang === 'en' ? 'th' : 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = words.title[lang];
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.light = lit ? 'on' : 'off';
    document.querySelector('meta[name="theme-color"]').content = lit ? '#e4dcf0' : '#1c1424';
  }, [lit]);

  const switchLight = () => { keep('light', lit ? 'off' : 'on'); setLit(!lit); };
  const switchLang = () => { keep('lang', other); setLang(other); };

  return (
    <>
      <header className="room">
        <div className="bedside">
          <button type="button" className="language" lang={other} onClick={switchLang}>{words.language[lang]}</button>
          <button type="button" className="lamp" role="switch" aria-checked={lit} aria-label={words.lamp[lang]} onClick={switchLight}><Lamp /></button>
        </div>
        <div className="headboard">
          <div className="pillow">
            <img src={profile.avatar} alt="" width="480" height="480" />
            <div>
              <h1>{profile.name}</h1>
              <p className="tagline">{profile.tagline[lang]}</p>
            </div>
          </div>
        </div>
      </header>
      <main>
        <div className="sheet">
          <p>{profile.about[lang]}</p>
          <a className="button" href={profile.github}>{words.github[lang]}</a>
        </div>
        <section className="quilt" aria-labelledby="projects">
          <h2 id="projects">{words.projects[lang]}</h2>
          <ul>{projects.map((p) => <Patch key={p.repo} project={p} lang={lang} />)}</ul>
        </section>
        <section className="care" aria-labelledby="made-of">
          <h2 id="made-of">{words.madeOf[lang]}</h2>
          <dl>{skills.map((s) => <div key={s.name.en}><dt>{s.name[lang]}</dt><dd>{s.items.join(', ')}</dd></div>)}</dl>
        </section>
      </main>
      <footer>© {new Date().getFullYear()} {profile.name}</footer>
    </>
  );
}

function Patch({ project: p, lang }) {
  const title = p.title[lang], link = (action, href, style) => <a className={style} href={href} aria-label={words.of[lang](action, title)}>{action}</a>;
  return (
    <li className="patch" data-fabric={p.fabric} data-wide={p.wide || undefined}>
      <div className="sewn">
        <img src={`/shots/${p.shot}.webp`} alt={words.shot[lang](title)} width="960" height="600" loading="lazy" />
        <div className="about">
          <h3>{title}</h3>
          <p>{p.text[lang]}</p>
          <p className="made">{p.made.join(', ')}</p>
          <p className="links">
            {p.demo && link(words.play[lang], p.demo, 'button')}
            {link(words.code[lang], `${profile.github}/${p.repo}`, 'text-link')}
          </p>
        </div>
      </div>
    </li>
  );
}

function Lamp() {
  return (
    <svg viewBox="0 0 64 84" width="64" height="84" aria-hidden="true">
      <path className="shade" d="M18 6h28l12 34H6z" />
      <path className="stem" d="M29 40h6v32h-6zM16 72h32v6H16z" />
      <path className="chain" d="M46 40v15" />
      <circle className="pull" cx="46" cy="58" r="3.5" />
    </svg>
  );
}
