// วาดภาพการเดินกล้องทีละเฟรม แล้วบันทึกลง public/walk
// แต่ละภาพเกิดจากการวาดซ้ำหลายรอบโดยขยับเลนส์และดวงไฟทีละนิด เงาจึงนุ่มและฉากหลังเบลอเหมือนกล้องจริง
import '@fontsource/bai-jamjuree/600.css';
import '@fontsource/bai-jamjuree/700.css';
import * as THREE from 'three';
import { dice } from './kit.js';
import { HERO_X, KEYS, STEP, build, lampX } from './room.js';

const FRAMES = 48, WORKS = KEYS.length, LAST = WORKS + 1; // เฟรมต่อช่วง จำนวนผลงาน และจำนวนช่วง (จุดเริ่ม ผลงาน เตียง)
const log = (text) => { document.getElementById('log').textContent = text; };

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const gl = renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
const scene = new THREE.Scene(); scene.background = new THREE.Color('#07050b');
const { stations, bed } = await build(scene);

// แสงสะท้อนรอบห้องสำหรับผิวเงา
{
  const e = new THREE.Scene(), add = (c, p, w, h, at, look = [0, 0, 0]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: THREE.DoubleSide })); m.position.set(...at); m.lookAt(...look); e.add(m); };
  e.background = new THREE.Color('#0b0710');
  for (let i = -3; i < 4; i++) add('#ffc27a', 12, 2.2, 2.2, [i * 7, 9, 0]);
  add('#7f8fe0', 1.3, 5, 9, [-9, 7, -14]); add('#7f8fe0', 1.3, 5, 9, [7, 7, -14]); add('#3a1d14', 0.5, 60, 60, [0, -9, 0]); add('#b9a3de', 0.35, 20, 8, [0, 10, 16]);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(e, 0.02).texture; scene.environmentIntensity = 0.32;
}

const spots = Array.from({ length: 5 }, () => {
  const s = new THREE.SpotLight('#ffbe80', 0, 60, 1.05, 0.55, 2);
  s.castShadow = true; s.shadow.mapSize.set(1536, 1536); s.shadow.camera.near = 0.6; s.shadow.camera.far = 40; s.shadow.bias = -0.0002; s.shadow.normalBias = 0.008;
  scene.add(s, s.target); return s;
});
const sky = new THREE.DirectionalLight('#a99cf0', 1); // สุ่มทิศทั้งครึ่งทรงกลม ได้เงาซอกมุม
const moon = new THREE.DirectionalLight('#7d8cff', 1);
for (const l of [sky, moon]) { l.castShadow = true; l.shadow.mapSize.set(1536, 1536); l.shadow.camera.near = 1; l.shadow.camera.far = 120; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.015; Object.assign(l.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26 }); scene.add(l, l.target); }
const bedside = new THREE.PointLight('#ffae5c', 0, 60, 2); bedside.position.copy(bed.lamp); scene.add(bedside);

// ท่ากล้อง: ตำแหน่ง จุดที่มอง มุมรับภาพ ความเบลอ มุมเอียง (องศา)
const shot = (pos, look, fov, lens, roll = 0, focus = null) => ({ pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), fov, lens, roll, focus });
const at = (i, [px, py, pz], [lx, ly, lz], fov = 34, lens = 0.12, roll = 0) => shot([i * STEP + px, py, pz], [i * STEP + lx, ly, lz], fov, lens, roll);
// พิกัดของชิ้นที่วางหมุนอยู่ เช่น near(4, [0.2, 0, -1.4], 0.16) คือพิกัดของนาฬิกา
const near = (i, [bx, by, bz], turn) => (x, y, z) => [i * STEP + bx + x * Math.cos(turn) + z * Math.sin(turn), by + y, bz - x * Math.sin(turn) + z * Math.cos(turn)];
const app = near(1, [0.5, 0, -1.5], -0.12), wifiPhone = near(2, [2.7, 0, 2.2], -0.35), monitor = near(3, [0.7, 0, -1.6], -0.16), clock = near(4, [0.2, 0, -1.4], 0.16), chart = near(5, [0.2, 0.02, 0.3], 0.24), rooms = (x, y, z) => near(6, [0.9, 0, -0.1], -0.28)(x * 0.84, y * 0.84, z * 0.84);
const lampAt = bed.lamp.toArray(), H = HERO_X;

// มุมตอนหยุดที่แต่ละจุด ของต้องอยู่ครึ่งขวาของภาพ เพราะข้อความอยู่ซ้าย
const poses = [
  shot([H - 12.6, 6.0, 0.5], [H + 1.5, 3.1, 0.35], 42, 0.2, 0, 13.0),
  at(0, [-9, 4.2, 1.5], [1, 1, -2.6], 40, 0.16),                // มองยาวไปตามโต๊ะ
  at(1, [-2.7, 9.4, 0.2], [-2.7, 0, -0.35], 52, 0.1, -12),       // ดิ่งลงจากเพดาน เอียงเล็กน้อย
  at(2, [-2.6, 5.2, 7.4], [-1.7, 1.0, 0], 44, 0.08, 8),         // เฉียงลงแบบเอียงกล้อง
  at(3, [8.6, 4.4, 8.2], [-2.0, 1.5, 0.4], 34, 0.14),           // มองย้อนกลับจากด้านขวา
  shot(clock(-1.1, 2.7, 5.6), clock(-1.55, 2.1, 1), 40, 0.06),  // ใกล้มากจนหน้าปัดเต็มจอ
  at(5, [-6.2, 2.6, 4.6], [0.2, 0.3, -1.6], 38, 0.14),          // เรี่ยผิวกระดาษ
  at(6, [-18, 15, 21], [-3.3, 2.55, 0.8], 17, 0.3),            // ไกลและแบนเหมือนโมเดลสถาปนิก
  at(7, [-1.8, 2.6, 3.9], [-1.6, 2.35, -1.3], 42, 0.06, -5),    // จ่อบอร์ดไม้ก๊อก
  at(8, [0.9, 8.2, 11.6], [-2.3, 0.9, -0.5], 35, 0.12),         // จากด้านขวา มองลงเฉียง
  at(8, [9.5, 5.8, 1.6], [31, -0.9, -8.6], 44, 0.1),
];
poses[LAST].focus = 27;

// จุดผ่านระหว่างทาง: [เวลา 0-1, ท่ากล้อง] ถ้ามีสองท่าคือตัดภาพตรงนั้น จากท่าแรกไปท่าที่สอง
// ทุกช่วงเป็นมุกคนละแบบที่มาจากของบนโต๊ะ
const via = [
  // ไล่อ่านคีย์แคปทีละตัว แล้วอ้อมแก้วไปหาชาม
  [[0.24, shot([H - 4.6, 3.3, -5.6], [H, 1.1, -4.8], 38, 0.08)], [0.56, shot([H - 4.4, 3.1, 4.6], [H, 1.1, 5.2], 38, 0.08)], [0.78, shot([H + 5, 3.2, 7.6], [-3, 1.5, 0], 44, 0.1)]],
  // หมุนดำลงไปในแป้ง โผล่ขึ้นจากโน้ตสีเหลือง
  [[0.3, at(0, [-1.6, 6.2, 1.2], [-1.2, 1.2, -0.3], 44, 0.08, 40)], [0.5, at(0, [-1.35, 1.66, -0.1], [-1.3, 1.2, -0.25], 40, 0.01, 170), at(1, [-2.35, 0.5, 0.68], [-2.32, 0.03, 0.5], 40, 0.01, -130)], [0.74, at(1, [-2.6, 5.6, 1.3], [-2.5, 0, 0.5], 42, 0.05, -60)]],
  // เข้าจอมือถือเครื่องหนึ่ง ออกจากอีกเครื่องหนึ่ง
  [[0.3, shot(app(-0.7, 2.6, 4.6), app(0, 1.3, 0), 38, 0.06)], [0.5, shot(app(0, 0.55, 1.05), app(0, 0.41, 0.56), 36, 0.01), shot(wifiPhone(0, 0.62, 0.1), wifiPhone(0, 0.168, 0), 36, 0.01, 70)], [0.74, at(2, [1.6, 4.6, 5.6], [0.9, 0.9, 0.6], 44, 0.06, 24)]],
  // ขี่ไปตามสายแลนจนถึงจอแจ้งซ่อม
  [[0.26, at(2, [4.4, 0.95, 4.2], [7.6, 0.3, 2.9], 58, 0.03, -10)], [0.45, at(2, [8.0, 0.62, 3.0], [11, 0.3, 2.5], 60, 0.02, 16)], [0.62, at(2, [11.0, 0.75, 1.6], [14.4, 0.9, -1.6], 58, 0.03, -14)], [0.8, at(3, [-1.0, 3.2, 5.6], [0.5, 1.9, -1.4], 46, 0.06, 4)]],
  // พุ่งเข้าตารางงานในจอ แล้วโผล่จากตารางบนบัตรตอก
  [[0.28, shot(monitor(-1.1, 2.9, 4.2), monitor(-0.9, 2.5, 0), 38, 0.05)], [0.46, shot(monitor(-0.6, 1.32, 0.85), monitor(-0.6, 1.26, 0), 40, 0.01), at(4, [0.86, 0.85, 2.96], [0.86, 0.05, 2.8], 40, 0.01, 60)], [0.74, at(4, [2.6, 4.4, 5.2], [0.6, 0.9, 1.2], 44, 0.05, 22)]],
  // หมุนตามหน้าปัด ตัดจากวงกลมหน้าปัดเป็นวงกลมหูฟังหมอ
  [[0.24, shot(clock(0, 2.4, 6.2), clock(0, 2.35, 1), 38, 0.05, 30)], [0.52, shot(clock(0, 2.36, 5.2), clock(0, 2.35, 1), 36, 0.03, 200), at(5, [2.4, 2.4, 2.86], [2.4, 0.39, 2.8], 36, 0.03, -160)], [0.76, at(5, [0.4, 5.0, 4.4], [0.4, 0.2, 1.4], 42, 0.06, -46)]],
  // วิ่งตามเส้นชีพจร กระโดดตามจังหวะ แล้วขึ้นลิฟต์ดูห้องประชุมทีละชั้น
  [[0.16, shot(chart(-2.7, 0.75, 2.0), chart(-0.9, 0.2, 1.62), 52, 0.03)], [0.25, shot(chart(-1.3, 0.95, 1.9), chart(0.2, 0.2, 1.6), 54, 0.03, -5)], [0.34, shot(chart(-0.75, 0.55, 1.85), chart(0.9, 0.2, 1.6), 54, 0.02, 4)], [0.43, shot(chart(0.4, 1.0, 1.85), chart(2.2, 0.25, 1.5), 54, 0.03, -5)], [0.6, at(6, [-4.6, 1.1, 4.4], [0.9, 0.9, -0.1], 46, 0.05)], [0.82, at(6, [-4.2, 5.0, 4.6], [0.9, 3.9, -0.1], 46, 0.05)]],
  // บินลอดชั้นสองของโมเดล เฉียดเหนือโต๊ะประชุม แล้วออกอีกฝั่งไปหาบอร์ด
  [[0.26, shot(rooms(-1.4, 4.2, 8.6), rooms(0, 2.8, 0), 42, 0.05)], [0.44, shot(rooms(0, 3.35, 4.0), rooms(0, 2.8, 0), 54, 0.02)], [0.56, shot(rooms(0.1, 3.3, 1.3), rooms(0.5, 2.9, -1.6), 62, 0.01)], [0.66, shot(rooms(0.7, 3.3, -0.3), rooms(3.4, 3.0, -0.5), 62, 0.01)], [0.77, shot(rooms(3.2, 3.3, -0.3), rooms(7, 2.7, 0.4), 60, 0.02)], [0.89, at(7, [-7, 2.9, 3.6], [-0.6, 2.4, -1.4], 48, 0.05)]],
  // ดำลงแก้วกาแฟ ออกจากลูกแก้ว
  [[0.3, at(7, [2.8, 4.6, 4.0], [3.5, 1.2, 1.5], 40, 0.06, 26)], [0.5, at(7, [3.6, 1.8, 1.54], [3.6, 1.22, 1.5], 30, 0.01, 150), at(8, [1.0, 1.78, -0.5], [1.0, 1.72, -1.2], 38, 0.01, -50)], [0.74, at(8, [-2.8, 2.3, 3.6], [0.5, 1.5, -1.4], 42, 0.1, -10)]],
  // เข้าดวงอาทิตย์บนไพ่ ออกจากโคมข้างเตียง
  [[0.26, at(8, [2.6, 4.4, 3.0], [3.1, 0, 0.8], 38, 0.05, -20)], [0.46, at(8, [3.15, 0.42, 0.74], [3.15, 0.07, 0.68], 36, 0.01, -80), shot([lampAt[0] - 1.9, lampAt[1] + 0.1, lampAt[2] + 0.95], [lampAt[0], lampAt[1], lampAt[2]], 17, 0.01)], [0.7, shot([lampAt[0] - 9, 3.6, lampAt[2] + 5], [lampAt[0] - 1, 0, lampAt[2] + 1.4], 42, 0.06)]],
];

const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.08, 260);
let focus = 10, lens = 0.1;
const numbers = (p) => [...p.pos.toArray(), ...p.look.toArray(), p.fov, p.lens, p.focus ?? p.pos.distanceTo(p.look), p.roll];
// แต่ละช่วงแบ่งเป็นเทคตามจุดตัด
const tracks = via.map((mids, k) => {
  const takes = [[{ t: 0, v: numbers(poses[k]) }]];
  for (const [t, a, b] of [...mids, [1, poses[k + 1]]]) { takes.at(-1).push({ t, v: numbers(a), cut: Boolean(b) }); if (b) takes.push([{ t, v: numbers(b), cut: true }]); }
  return takes;
});
// เส้นโค้งผ่านทุกจุด หยุดนิ่งที่จุดพัก ส่วนตรงจุดตัดยังพุ่งอยู่
function along(takes, t) {
  const keys = takes.find((keys) => t < keys.at(-1).t) ?? takes.at(-1);
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], h = b.t - a.t, x = (t - a.t) / h, x2 = x * x, x3 = x2 * x;
  const slope = (j, n) => {
    const p = keys[j - 1], q = keys[j + 1], c = keys[j];
    if (p && q) return (q.v[n] - p.v[n]) / (q.t - p.t);
    return c.cut ? 0.9 * (p ? (c.v[n] - p.v[n]) / (c.t - p.t) : (q.v[n] - c.v[n]) / (q.t - c.t)) : 0;
  };
  return a.v.map((_, n) => (2 * x3 - 3 * x2 + 1) * a.v[n] + (x3 - 2 * x2 + x) * h * slope(i, n) + (3 * x2 - 2 * x3) * b.v[n] + (x3 - x2) * h * slope(i + 1, n));
}
const smooth = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

// ภาพแรกแนวตั้งสำหรับมือถือ ถอยกล้องให้เห็นปุ่มครบทุกตัว
const tallShot = shot([HERO_X - 25, 10, 0.4], [HERO_X, 3.4, 0.35], 50, 0.24, 0, 26);
function aim(u, tall) {
  if (tall) { camera.position.copy(tallShot.pos); camera.fov = tallShot.fov; camera.lookAt(tallShot.look); focus = tallShot.focus; lens = tallShot.lens; return tallShot.look; }
  const k = Math.min(LAST - 1, Math.floor(u)), v = along(tracks[k], u - k), look = new THREE.Vector3(v[3], v[4], v[5]);
  camera.position.set(v[0], v[1], v[2]); camera.fov = v[6]; camera.lookAt(look); camera.rotateZ(v[9] * Math.PI / 180); lens = Math.max(0, v[7]); focus = Math.max(0.1, v[8]);
  return look;
}

// ลำดับสุ่มที่กระจายสม่ำเสมอ
const radical = (i, b) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
// แต่ละแกน (เลนส์ ดวงไฟ ขอบภาพ) ใช้ลำดับที่สับคนละแบบ ไม่ให้เกิดลายซ้ำ
const orders = new Map();
function pair(i, n, axis) {
  const key = `${n}/${axis}`;
  if (!orders.has(key)) { const r = dice(axis * 97 + 5), o = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } orders.set(key, o); }
  const k = orders.get(key)[i]; return [(k + 0.5) / n, radical(k, 2)];
}
const disc = (u, v) => { const r = Math.sqrt(u), a = v * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; };

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (fragmentShader, uniforms, more = {}) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader, uniforms, depthTest: false, depthWrite: false, ...more });
const add = pass('uniform sampler2D t; uniform float k; varying vec2 v; void main(){ gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(24.))*k,1.); }', { t: { value: null }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
const develop = pass(`uniform sampler2D t; uniform float exposure, bright; varying vec2 v;
  vec3 film(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float n(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec3 c=texture2D(t,v).rgb*exposure; if(bright>0.){ c=max(c-1.1,0.)*.5; }
    c=film(c); c=pow(c,vec3(1./2.2)); if(bright<=0.) c=mix(c,c*c*(3.-2.*c),.22)+vec3(.014,.008,.022)*(1.-c);
    gl_FragColor=vec4(c+(n(gl_FragCoord.xy)-.5)/255.,1.); }`, { t: { value: null }, exposure: { value: 1 }, bright: { value: 0 } });
const draw = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.render(quad, flat); };

const paper = document.createElement('canvas'), ctx = paper.getContext('2d');
document.body.append(paper);
let one, sum;
function size(w, h) {
  if (one?.width === w && one.height === h) return;
  one?.dispose(); sum?.dispose(); renderer.setSize(w, h, false); paper.width = w; paper.height = h; camera.aspect = w / h;
  one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 }); sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false });
}

// shutter: ชัตเตอร์เปิดนานกี่เฟรม ยิ่งมากยิ่งเบลอตามการเคลื่อนไหว
async function paint(u, { w = 1280, h = 720, n = 96, dark = false, tall = false, shutter = 0 } = {}) {
  size(w, h); const look = aim(u, tall); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const base = camera.position.clone(), P = camera.projectionMatrix.clone(), eye = base.clone(), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const here = Math.max(-1, Math.min(WORKS, u - 1)), hour = Math.max(0, here) / WORKS, home = Math.max(0, u - WORKS), mid = new THREE.Vector3(look.x, 0, 0);
  const first = Math.max(0, Math.min(lampX.length - spots.length, Math.round(here)));
  stations.forEach((g, i) => { g.visible = i * STEP > base.x - 28 && i * STEP < base.x + 75; });
  bed.shade.emissiveIntensity = dark ? 0 : 1.5; bed.bulb.color.set('#ffd9a0').multiplyScalar(dark ? 0.02 : 6);
  // พอใกล้เช้า โคมบนโต๊ะหรี่ลง
  bedside.intensity = u > WORKS - 0.5 && !dark ? 380 * smooth(Math.min(1, u - WORKS + 0.5)) : 0;
  renderer.setRenderTarget(sum); renderer.setClearColor(0, 1); renderer.clear();
  renderer.autoClear = true;
  for (let i = 0; i < n; i++) {
    spots.forEach((s, j) => {
      const k = first + j, [a, b] = disc(...pair(i, n, 10 + j)), edge = Math.min(1, Math.max(0, 1 - (Math.abs(lampX[k] - base.x) - 45) / 20));
      s.position.set(lampX[k] + a * 0.85, 9.75, -0.6 + b * 0.85); s.target.position.set(lampX[k] + 0.5 + a * 0.3, 0, 0.5); s.intensity = 640 * edge * (k === WORKS ? 0.6 : 1) * (dark ? 0.0 : mix(1, 0.35, home)); // จุดไพ่หรี่โคมลง ให้แสงเทียนเด่น
    });
    const [sx, sz] = disc(...pair(i, n, 1)), sy = Math.sqrt(Math.max(0.03, 1 - sx * sx - sz * sz));
    sky.target.position.copy(mid); sky.position.set(mid.x + sx * 55, sy * 55 + 1, mid.z + sz * 55); sky.intensity = 0.42 + hour * 0.12 + home * 0.5;
    const [mx, my] = disc(...pair(i, n, 2));
    moon.target.position.copy(mid);
    if (home) { const d = home; moon.position.set(mid.x + mix(-8, 46, d) + mx * 3, 22 + my * 4, mix(-40, -10, d) + mx * 6); moon.color.set('#7d8cff').lerp(new THREE.Color('#ffab8d'), d); moon.intensity = mix(0.75, 2.4, d); } else { moon.position.set(mid.x - 8 + mx * 5, 24 + my * 5, -40); moon.color.set('#7d8cff'); moon.intensity = 0.75; }
    if (shutter) {
      aim(Math.min(LAST, Math.max(0, u + (pair(i, n, 6)[0] - 0.5) * shutter / FRAMES)), tall); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      eye.copy(camera.position); P.copy(camera.projectionMatrix); right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
    }
    const [lx, ly] = disc(...pair(i, n, 3)), [ax, ay] = pair(i, n, 4), dx = lx * lens, dy = ly * lens;
    camera.position.copy(eye).addScaledVector(right, dx).addScaledVector(up, dy);
    camera.projectionMatrix.copy(P); const e = camera.projectionMatrix.elements;
    e[8] = -P.elements[0] * dx / focus + (ax - 0.5) * 2 / w; e[9] = -P.elements[5] * dy / focus + (ay - 0.5) * 2 / h;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();
    renderer.setRenderTarget(one); renderer.render(scene, camera);
    add.uniforms.t.value = one.texture; add.uniforms.k.value = 1 / n; renderer.autoClear = false; draw(add, sum); renderer.autoClear = true;
  }
  camera.position.copy(base);
  develop.uniforms.t.value = sum.texture; develop.uniforms.exposure.value = 0.85;
  develop.uniforms.bright.value = 0; draw(develop, null); ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(renderer.domElement, 0, 0);
  develop.uniforms.bright.value = 1; draw(develop, null); ctx.globalCompositeOperation = 'lighter';
  for (const [blur, k] of [[w / 160, 0.35], [w / 36, 0.4]]) { ctx.filter = `blur(${blur}px)`; ctx.globalAlpha = k; ctx.drawImage(renderer.domElement, 0, 0); }
  ctx.filter = 'none'; ctx.globalAlpha = 1;
}

async function save(name, type = 'image/webp', quality = 0.8) {
  const blob = await new Promise((done) => paper.toBlob(done, type, quality));
  const reply = await fetch(`/save/${name}`, { method: 'POST', body: blob });
  if (!reply.ok) throw new Error(`${name}: ${await reply.text()}`);
  return blob.size;
}

// ทดลองดูภาพเดียว: await test(3) แล้วดูที่ scene/.out
window.test = async (u, options) => { const t = performance.now(); await paint(u, options); const bytes = await save(`test/u${String(u).replace('.', '_')}${options?.dark ? '-dark' : ''}${options?.tall ? '-tall' : ''}.jpg`, 'image/jpeg', 0.9); return `${u}: ${Math.round(performance.now() - t)}ms ${bytes}`; };

// มุมหยุดทุกจุดในใบเดียว
window.stops = async () => {
  const page = document.createElement('canvas'), w = 640, h = 360; page.width = w * 3; page.height = h * 4; const c = page.getContext('2d');
  for (let i = 0; i <= LAST; i++) { await paint(i, { w, h, n: 32 }); c.drawImage(paper, (i % 3) * w, Math.floor(i / 3) * h); }
  const blob = await new Promise((done) => page.toBlob(done, 'image/jpeg', 0.88)); await fetch('/save/test/stops.jpg', { method: 'POST', body: blob }); return LAST;
};
// ภาพร่างทั้งช่วงในใบเดียว: await strip(3) ดูทางเดินจากจุด 3 ไป 4
window.strip = async (k, count = 12, cols = 4) => {
  const page = document.createElement('canvas'), w = 480, h = 270; page.width = w * cols; page.height = h * Math.ceil(count / cols); const c = page.getContext('2d');
  for (let i = 0; i < count; i++) { await paint(k + i / (count - 1), { w, h, n: 24, shutter: 0.3 }); c.drawImage(paper, (i % cols) * w, Math.floor(i / cols) * h); }
  const blob = await new Promise((done) => page.toBlob(done, 'image/jpeg', 0.85)); await fetch(`/save/test/strip${k}.jpg`, { method: 'POST', body: blob }); return k;
};

// only: 'stills' หรือ 'frames' และเลือกช่วงเฟรมได้ เช่น ?render=frames&from=0&to=240 ถ้าอยากแบ่งวาดหลายหน้าต่าง
async function all(only, from = 0, to = LAST * FRAMES) {
  const begin = performance.now(); let bytes = 0, done = 0; const total = to - from + 1;
  if (only !== 'stills') for (let i = from; i <= to; i++) { await paint(i / FRAMES, { w: 1280, h: 720, n: 144, shutter: 0.3 }); bytes += await save(`walk/${String(i).padStart(3, '0')}.webp`, 'image/webp', 0.62); log(`${++done}/${total} ${(bytes / 1e6).toFixed(1)}MB ${Math.round((performance.now() - begin) / 1000)}s`); if (i % 4 === 0) await new Promise((r) => setTimeout(r)); }
  if (only !== 'frames') for (let i = 0; i <= LAST; i++) { await paint(i, { w: 2240, h: 1260, n: 320 }); bytes += await save(`walk/still-${i}.webp`, 'image/webp', 0.76); }
  if (only !== 'frames') { await paint(LAST, { w: 2240, h: 1260, n: 320, dark: true }); await save(`walk/still-${LAST}-off.webp`, 'image/webp', 0.76);
    await paint(0, { w: 1080, h: 1600, n: 320, tall: true }); await save('walk/still-0-tall.webp', 'image/webp', 0.76);
    await paint(0, { w: 1200, h: 630, n: 320 }); await save('public/og.jpg', 'image/jpeg', 0.88); }
  log(`done ${(bytes / 1e6).toFixed(1)}MB ${Math.round((performance.now() - begin) / 1000)}s`);
}
window.all = all;
log(`ready ${gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)}`);
const ask = new URLSearchParams(location.search), job = ask.get('render');
if (job) await all(job, Number(ask.get('from') ?? 0), Number(ask.get('to') ?? LAST * FRAMES));
