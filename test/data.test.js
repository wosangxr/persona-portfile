import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { profile, projects, skills, words } from '../src/data.js';

const file = (path) => new URL(`../public/${path}`, import.meta.url);

test('ทุกข้อความมีครบสองภาษา', () => {
  const texts = [profile.tagline, profile.about, ...projects.flatMap((p) => [p.title, p.text]), ...skills.map((s) => s.name), ...Object.values(words)];
  for (const text of texts) assert.ok(text.en && text.th, JSON.stringify(text));
});

test('ทุกผลงานมีภาพ ลิงก์ และผ้าที่มีจริง', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.ok(existsSync(file(profile.avatar.slice(1))));
  for (const p of projects) {
    assert.ok(existsSync(file(`shots/${p.shot}.webp`)), p.shot);
    assert.match(p.repo, /^[\w.-]+$/);
    if (p.demo) assert.equal(new URL(p.demo).protocol, 'https:');
    assert.ok(css.includes(`[data-fabric='${p.fabric}']`), p.fabric);
    assert.ok(p.made.length);
  }
  assert.equal(new Set(projects.map((p) => p.repo)).size, projects.length);
});
