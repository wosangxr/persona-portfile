import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { keys, profile, projects, skills, words } from '../src/data.js';
import { FRAMES, LAST, cameraAt, frameUrl, timeAt } from '../src/walk.js';

const has = (path) => existsSync(new URL(`../public${path}`, import.meta.url));

test('ทุกข้อความมีครบสองภาษา', () => {
  const texts = [profile.tagline, profile.about, ...projects.flatMap((p) => [p.title, p.text]), ...skills.map((s) => s.name), ...Object.values(words)];
  for (const text of texts) assert.ok(text.en && text.th, JSON.stringify(text));
});

test('ทุกผลงานมีภาพและลิงก์ที่ถูกต้อง', () => {
  assert.ok(has(profile.avatar));
  for (const [i, p] of projects.entries()) {
    if (i < keys.length) assert.ok(has(`/shots/${p.shot}.webp`), p.shot);
    assert.match(p.repo, /^[\w.-]+$/);
    if (p.demo) assert.equal(new URL(p.demo).protocol, 'https:');
    assert.ok(p.made.length);
  }
  assert.equal(new Set(projects.map((p) => p.repo)).size, projects.length);
});

test('หนึ่งปุ่มต่อหนึ่งจุดบนโต๊ะ และปุ่มไม่ซ้ำกัน', () => {
  assert.equal(keys.length, LAST - 1);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(projects.length >= keys.length);
});

test('มีภาพการเดินกล้องครบทุกเฟรม', () => {
  for (let i = 0; i <= LAST * FRAMES; i++) assert.ok(has(frameUrl(i)), frameUrl(i));
  for (let k = 0; k <= LAST; k++) assert.ok(has(`/walk/still-${k}.webp`), `still-${k}`);
  for (const path of [`/walk/still-${LAST}-off.webp`, '/walk/still-0-tall.webp', '/og.jpg']) assert.ok(has(path), path);
});

test('กล้องหยุดตรงทุกจุดและเดินไปข้างหน้าเสมอ', () => {
  for (let k = 0; k <= LAST; k++) for (const d of [-0.1, 0, 0.1]) assert.equal(cameraAt(k + d), k);
  let last = -1;
  for (let s = -0.5; s <= LAST + 0.5; s += 0.01) { const u = cameraAt(s); assert.ok(u >= last && u >= 0 && u <= LAST); last = u; }
});

test('นาฬิกาเริ่มสองทุ่ม จบหกโมงเช้า', () => {
  assert.deepEqual([0, 1, 4, 5.5, 10].map(timeAt), ['20:00', '21:00', '00:00', '01:30', '06:00']);
});
