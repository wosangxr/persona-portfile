// ของพื้นฐานที่ทุกจุดบนโต๊ะใช้ร่วมกัน: วัสดุ รูปทรง และลายที่วาดเอง
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = { cream: '#f1e6d2', paper: '#f3ecdf', plum: '#4a2f55', crimson: '#a81f49', lilac: '#b9a3de', gold: '#e9b43f', ink: '#1c1222', steel: '#b8b6bd', dark: '#1b171f' };

// สุ่มแบบได้ค่าเดิมทุกครั้ง ภาพจะได้ไม่เปลี่ยนเมื่อเรนเดอร์ใหม่
export function dice(seed) {
  let a = seed * 0x9e3779b1 | 0;
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const mat = (color, roughness = 0.6, metalness = 0, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness, shadowSide: THREE.DoubleSide, ...more });
export const glaze = (color, more = {}) => mat(color, 0.35, 0, { clearcoat: 0.8, clearcoatRoughness: 0.18, ...more });
export const metal = (color = C.steel, roughness = 0.28) => mat(color, roughness, 1);
export const glow = (color, power = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });

export function put(parent, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function group(parent, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.rotation.set(rx, ry, rz);
  parent.add(g);
  return g;
}

export const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (r1, r2, h, n = 64) => new THREE.CylinderGeometry(r1, r2, h, n);
export const ball = (r) => new THREE.SphereGeometry(r, 48, 32);
export const ring = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 20, 96, arc);
export const lathe = (points) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 96);
// ทรงกลึงแบบเส้นโค้งเรียบ
export const turned = (points) => new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(90).map((v) => v.setX(Math.max(0, v.x))), 96);
export const curve = (points, closed = false) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), closed);
export const tube = (points, r, closed = false) => new THREE.TubeGeometry(curve(points, closed), Math.max(160, points.length * 24), r, 16, closed);

export function extrude(points, depth, bevel = 0.04) {
  const shape = points instanceof THREE.Shape ? points : new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 40 });
}

export function canvas(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

const loader = new THREE.TextureLoader();
export async function picture(url, [x, y, w, h] = [0, 0, 1, 1]) {
  const t = await loader.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  t.offset.set(x, 1 - y - h); t.repeat.set(w, h);
  return t;
}

// แผ่นบาง ๆ เช่นกระดาษ ให้งอนิดหน่อยได้ วางราบบนโต๊ะ
export function sheet(w, d, curl = 0, corner = 0) {
  const g = new THREE.PlaneGeometry(w, d, 40, 40);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = p.getZ(i) / d + 0.5;
    p.setY(i, curl * (u - 0.5) ** 2 * 4 + corner * Math.max(0, u + v - 1.35) ** 2 * 3);
  }
  g.computeVertexNormals();
  return g;
}

export const paper = (map, more = {}) => mat('#fff', 0.85, 0, { map, side: THREE.DoubleSide, ...more });

// จอที่เปิดอยู่
export const screen = (map, power = 0.55) => mat('#000', 0.18, 0, { emissive: '#fff', emissiveMap: map, emissiveIntensity: power });

// คีย์แคปทรงสอบ หน้าบนเว้าเล็กน้อย
export function keycap(letter, size = 1.5, { color = C.cream, ink = C.plum, light = 0 } = {}) {
  const h = size * 0.66, g = new RoundedBoxGeometry(size, h, size, 10, size * 0.1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.max(0, p.getY(i) / h + 0.5), s = 1 - 0.24 * t ** 1.2;
    const x = p.getX(i) * s, z = p.getZ(i) * s - 0.02 * size * t;
    p.setX(i, x); p.setZ(i, z);
  }
  g.computeVertexNormals();
  const cap = new THREE.Group();
  put(cap, g, mat(color, 0.52, 0, { clearcoat: 0.25, clearcoatRoughness: 0.5 }), [0, h / 2, 0]);
  const map = canvas(512, 512, (c) => {
    c.font = "700 360px 'Bai Jamjuree'"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
    if (letter === '★') { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 72 : 168; c.lineTo(256 + r * Math.cos(a), 266 + r * Math.sin(a)); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = '#fff'; c.stroke(); c.fill(); return; }
    c.fillText(letter, 256, /[gpqy]/.test(letter) ? 300 : 345);
  }, false);
  const legend = light ? new THREE.MeshBasicMaterial({ color: new THREE.Color(ink).multiplyScalar(light), alphaMap: map, transparent: true }) : mat(ink, 0.6, 0, { alphaMap: map, transparent: true });
  legend.polygonOffset = true; legend.polygonOffsetFactor = -2;
  const top = put(cap, new THREE.PlaneGeometry(size * 0.74, size * 0.74).rotateX(-Math.PI / 2), legend, [0, h + 0.004, -0.02 * size]);
  top.castShadow = false;
  return cap;
}

// ลายไม้วาดเอง ยาวตามแกน x
export function wood({ w = 2048, h = 1024, planks = 4, dark = [44, 25, 20], light = [118, 74, 52], seed = 3 } = {}) {
  const r = dice(seed), N = 256, grid = Float32Array.from({ length: N * N }, r);
  const at = (x, y) => grid[((y % N + N) % N) * N + (x % N + N) % N];
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v; };
  const shift = Array.from({ length: planks }, () => [r() * 200, r() * 200, 0.82 + r() * 0.36]);
  const color = new ImageData(w, h), bump = new ImageData(w, h);
  for (let y = 0; y < h; y++) {
    const at01 = y / h * planks, k = Math.floor(at01), v = at01 - k, [ox, oy, tone] = shift[k];
    const seam = Math.min(v, 1 - v) * h / planks < 1.6 ? 0.35 : 1;
    for (let x = 0; x < w; x++) {
      const X = x / w * 16, wave = noise(X * 0.22 + ox, v * 1.6 + oy) * 1.1 + noise(X * 0.5 + ox, v * 4 + oy) * 0.22;
      const rings = 0.5 + 0.5 * Math.sin((v * 2.6 + wave * 1.3) * 13);
      const fine = noise(X * 8 + ox, y * 0.55), pore = noise(X * 5 + ox, y * 0.9 + 60) > 0.8 ? 0.62 : 1;
      const m = Math.min(1, Math.max(0, 0.2 + rings * 0.2 + fine * 0.46)) , i = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) color.data[i + c] = (dark[c] + (light[c] - dark[c]) * m) * tone * seam * (0.75 + 0.25 * pore);
      bump.data[i] = bump.data[i + 1] = bump.data[i + 2] = 255 * Math.min(1, (0.55 + 0.25 * fine + 0.1 * rings) * pore) * seam;
      color.data[i + 3] = bump.data[i + 3] = 255;
    }
  }
  const tex = (data, srgb) => { const t = canvas(w, h, (c) => c.putImageData(data, 0, 0), srgb); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; };
  return { map: tex(color, true), bumpMap: tex(bump, false) };
}
