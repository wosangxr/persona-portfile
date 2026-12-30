// ห้อง โต๊ะยาว โคมไฟ หน้าต่าง และเตียงที่ปลายทาง
import * as THREE from 'three';
import { C, box, canvas, cyl, dice, glow, group, keycap, lathe, mat, metal, picture, put, wood } from './kit.js';
import * as props from './props.js';

export const STEP = 16, NAME = 'wosangxr', KEYS = [...NAME, '★'], HERO_X = -20, END = (KEYS.length - 1) * STEP + 11, FLOOR = -7.4;
export const lampX = Array.from({ length: KEYS.length + 2 }, (_, i) => (i - 1) * STEP + 0.6);

export async function build(scene) {
  await Promise.all(['600', '700'].flatMap((w) => [document.fonts.load(`${w} 40px 'Bai Jamjuree'`, 'wosangxr'), document.fonts.load(`${w} 40px 'Bai Jamjuree'`, 'จันทร์')]));

  // โต๊ะ
  const grain = wood(), start = -34, length = END - start;
  for (const t of [grain.map, grain.bumpMap]) t.repeat.set(length / 26, 1);
  const top = mat('#fff', 0.42, 0, { map: grain.map, bumpMap: grain.bumpMap, bumpScale: 0.9, roughnessMap: null, clearcoat: 0.22, clearcoatRoughness: 0.42 });
  const desk = put(scene, box(length, 0.5, 13.4, 0.12), top, [(start + END) / 2, -0.25, 0]);
  // ด้านบนใช้พิกัดลายของตัวเอง ลายจะได้ไม่ยืด
  const p = desk.geometry.attributes.position, uv = desk.geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / length + 0.5, p.getZ(i) / 13.4 + 0.5);
  for (let x = start + 3; x < END; x += 24) for (const z of [-5.6, 5.6]) put(scene, box(0.9, 6.9, 0.9, 0.08), mat('#2a1510', 0.6), [Math.min(x, END - 1), -3.95, z]);

  // พื้นกับผนัง
  const boards = wood({ seed: 11, planks: 8, dark: [34, 20, 26], light: [84, 52, 52] });
  for (const t of [boards.map, boards.bumpMap]) t.repeat.set(9, 3);
  const floor = put(scene, new THREE.PlaneGeometry(260, 70).rotateX(-Math.PI / 2), mat('#fff', 0.5, 0, { map: boards.map }), [70, FLOOR, 0]);
  floor.castShadow = false;
  const wall = mat('#8d779b', 0.95);
  const back = put(scene, new THREE.PlaneGeometry(260, 40), wall, [70, 12, -19]); back.castShadow = false;
  const end = put(scene, new THREE.PlaneGeometry(80, 40).rotateY(-Math.PI / 2), wall, [END + 31, 12, 0]); end.castShadow = false;

  // หน้าต่าง ฟ้าไล่จากกลางคืนไปเช้าตามระยะที่เดิน
  const night = new THREE.Color('#27366a'), late = new THREE.Color('#5a4a86'), dawn = new THREE.Color('#f2a98f');
  const frameMat = mat('#1a1320', 0.7);
  const windowAt = (parent, w, h, color, power, above) => {
    const sky = canvas(8, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, `#${(above ?? color.clone().multiplyScalar(0.45)).getHexString()}`); g.addColorStop(1, `#${color.getHexString()}`); c.fillStyle = g; c.fillRect(0, 0, 8, 256); });
    const pane = put(parent, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sky, color: new THREE.Color(power, power, power) })); pane.castShadow = false;
    for (let i = 0; i <= 2; i++) put(parent, box(0.28, h + 0.4, 0.4, 0.04), frameMat, [(i / 2 - 0.5) * w, 0, 0.1]);
    for (let i = 0; i <= 3; i++) put(parent, box(w + 0.4, 0.28, 0.4, 0.04), frameMat, [0, (i / 3 - 0.5) * h, 0.1]);
  };
  for (let i = -2; i < KEYS.length; i++) {
    const t = Math.max(0, i) / KEYS.length, c = t < 0.6 ? night.clone().lerp(late, t / 0.6) : late.clone().lerp(dawn, (t - 0.6) / 0.4 * 0.55);
    windowAt(group(scene, [i * STEP + 6, 6.4, -18.9]), 6.4, 13, c, 0.34 + t * 0.3);
  }
  windowAt(group(scene, [END + 30.8, 6.6, -2.5], [0, -Math.PI / 2, 0]), 13, 12, new THREE.Color('#ffc59a'), 0.95, new THREE.Color('#8d78b8'));

  // โคมห้อยเหนือโต๊ะ
  const shade = mat('#1b1520', 0.35, 0.4, { side: THREE.DoubleSide }), inner = mat('#f7e2b8', 0.6, 0, { side: THREE.BackSide, emissive: '#ffb765', emissiveIntensity: 1.3 });
  for (const x of lampX) {
    const l = group(scene, [x, 9.4, -0.6]);
    const profile = [[1.95, 0], [1.75, 0.45], [1.1, 1.0], [0.42, 1.5], [0.3, 2.1], [0, 2.15]];
    put(l, lathe(profile), shade); put(l, lathe(profile.map(([r, y]) => [Math.max(0, r - 0.05), y - 0.02])), inner).castShadow = false;
    const bulb = put(l, new THREE.SphereGeometry(0.5, 32, 24), glow('#ffcf8d', 14), [0, 0.5, 0]); bulb.castShadow = false;
    put(l, cyl(0.05, 0.05, 20), shade, [0, 12, 0]);
  }

  // ของแต่ละจุด
  await props.nameplate(group(scene, [HERO_X, 0, 0]), NAME);
  const order = [props.baking, props.note, props.wifi, props.smartfix, props.shift, props.patient, props.meeting, props.jobs, props.tarot];
  const keySpot = [[-2.9, 3.6], [-3.6, 2.9], [0.6, 3.1], [-3.6, 2.3], [-3.0, 1.0], [-3.1, 2.4], [-3.9, 2.3], [-3.6, 2.9], [-3.7, 3.3]];
  const stations = [];
  for (const [i, prop] of order.entries()) {
    const g = group(scene, [i * STEP, 0, 0]);
    await prop(g);
    const k = keycap(KEYS[i], 1.05, { color: KEYS[i] === '★' ? C.gold : i ? C.cream : C.crimson, ink: i ? C.plum : C.cream });
    k.position.set(keySpot[i][0], 0, keySpot[i][1]); k.rotation.y = [0.3, -0.25, 0.2, 0.35, -0.2, 0.25, 0.3, -0.3, 0.25][i]; g.add(k);
    stations.push(g);
  }
  const bed = await bedroom(scene);
  return { stations, bed };
}

async function bedroom(scene) {
  const g = group(scene, [END + 17, FLOOR, -1]);
  const woodMat = mat('#4b2c33', 0.45, 0, { clearcoat: 0.3 });
  put(g, box(1.0, 8.6, 14.4, 0.5), woodMat, [11.6, 4.3, 0]);
  put(g, box(22, 1.8, 13.6, 0.3), woodMat, [0.6, 1.6, 0]);
  put(g, box(21.4, 2.0, 13.0, 0.9), mat('#efe6f3', 0.95), [0.6, 3.1, 0]);
  // หมอน
  for (const z of [-3.1, 3.1]) {
    const q = new THREE.SphereGeometry(1, 96, 64), a = q.attributes.position, sq = (v, n) => Math.sign(v) * Math.abs(v) ** n;
    for (let i = 0; i < a.count; i++) { const x = sq(a.getX(i), 0.55), y = a.getY(i), w = sq(a.getZ(i), 0.55), edge = Math.max(Math.abs(x), Math.abs(w)); a.setXYZ(i, x * 2.1, y * 0.95 * (1 - 0.45 * edge ** 3) + 0.05 * Math.sin(x * 5 + w * 3 + z), w * 2.75); }
    q.computeVertexNormals();
    put(g, q, mat(z < 0 ? '#fbf6fd' : '#e9dcf5', 0.95, 0, { sheen: 0.4, sheenColor: '#fff' }), [8.0, 4.75, z], [0, z * 0.02, 0.36]);
  }
  // ผ้านวมต่อผืน ลายเดียวกับเว็บรุ่นก่อน
  const cloth = [C.plum, C.crimson, C.lilac, C.gold, '#35518a', '#dfd4c6'], r = dice(77);
  const quilt = canvas(2048, 2048, (c) => {
    const n = 7, s = 2048 / n; let last = [];
    for (let y = 0; y < n; y++) { const row = []; for (let x = 0; x < n; x++) { let k; do k = Math.floor(r() * cloth.length); while (k === row[x - 1] || k === last[x]); row.push(k); c.fillStyle = cloth[k]; c.fillRect(x * s, y * s, s, s); c.fillStyle = '#ffffff22'; if (k % 3 === 0) for (let i = 0; i < 36; i++) { c.beginPath(); c.arc(x * s + (i % 6 + 0.5) * s / 6, y * s + (Math.floor(i / 6) + 0.5) * s / 6, 7, 0, 7); c.fill(); } if (k % 3 === 1) for (let i = 0; i < 6; i++) c.fillRect(x * s + i * s / 6, y * s, s / 14, s); c.strokeStyle = '#fff9'; c.lineWidth = 4; c.setLineDash([18, 14]); c.strokeRect(x * s + 14, y * s + 14, s - 28, s - 28); } last = row; }
  });
  const f = new THREE.PlaneGeometry(1, 1, 260, 260), a = f.attributes.position, W = 15.5, D = 18.6;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) + 0.5, v = a.getY(i) + 0.5; let x = -10.9 + u * W, z = (v - 0.5) * D, y = 4.72;
    const seam = Math.min(Math.abs(((u * 7) % 1 + 1) % 1 - 0.5), 0.5), seam2 = Math.min(Math.abs(((v * 7) % 1 + 1) % 1 - 0.5), 0.5);
    y += 0.34 * Math.sqrt(Math.max(0, (0.25 - seam ** 2) * (0.25 - seam2 ** 2))) * 4 - 0.1;
    y += 0.32 * Math.sin(x * 0.55 + z * 0.35) * Math.sin(z * 0.5 - x * 0.2) + 0.12 * Math.sin(x * 1.7 - z * 1.1);
    const over = Math.max(0, Math.abs(z) - 6.6); if (over) { z = Math.sign(z) * (6.6 + 0.62 * Math.sin(Math.min(1, over / 0.9) * 1.5) + 0.1 * Math.sin(x * 1.9)); y -= Math.max(0, over - 0.35) ** 1.05; }
    const foot = Math.max(0, -10.2 - x); if (foot) y -= foot ** 1.4 * 1.6;
    if (u > 0.93) y += 0.35 * Math.sin((u - 0.93) / 0.07 * Math.PI);
    a.setXYZ(i, x, y, z);
  }
  f.computeVertexNormals();
  put(g, f, mat('#fff', 0.95, 0, { map: quilt, side: THREE.DoubleSide, sheen: 0.3, sheenColor: '#cbb9e6' }));
  // โต๊ะข้างเตียงกับโคมไฟ
  const side = group(g, [9.2, 0, -10.4]);
  put(side, box(4.4, 5.2, 4.6, 0.2), woodMat, [0, 2.6, 0]);
  put(side, box(0.1, 1.6, 3.7, 0.05), mat('#5a3740', 0.45), [-2.22, 3.9, 0]);
  put(side, new THREE.SphereGeometry(0.18, 24, 16), metal('#c9a55a'), [-2.42, 3.9, 0]);
  put(side, cyl(0.95, 1.05, 0.3), metal('#c9a55a', 0.35), [0, 5.35, 0]); put(side, cyl(0.12, 0.12, 2.4), metal('#c9a55a', 0.35), [0, 6.6, 0]);
  const lit = { shade: mat('#f7d089', 0.9, 0, { side: THREE.DoubleSide, emissive: '#ffae55', emissiveIntensity: 1.5 }), bulb: glow('#ffd9a0', 6) };
  put(side, new THREE.CylinderGeometry(0.95, 1.75, 2.0, 96, 1, true), lit.shade, [0, 8.2, 0]).castShadow = false;
  put(side, new THREE.SphereGeometry(0.4, 24, 16), lit.bulb, [0, 8.0, 0]).castShadow = false;
  put(side, cyl(0.02, 0.02, 1.2, 8), metal('#c9a55a'), [-0.7, 6.7, 0.4]); put(side, new THREE.SphereGeometry(0.09, 16, 12), metal('#c9a55a'), [-0.7, 6.05, 0.4]);
  const frame = group(side, [-1.2, 5.2, 1.35], [0, -Math.PI / 2 + 0.1, 0]), lean = group(frame, [0, 0, 0], [-0.15, 0, 0]);
  put(lean, box(1.7, 1.7, 0.14, 0.04), metal('#c39a55', 0.4), [0, 0.85, 0]);
  put(lean, new THREE.PlaneGeometry(1.42, 1.42), mat('#fff', 0.4, 0, { map: await picture('/avatar.webp') }), [0, 0.85, 0.076]);
  return { lamp: new THREE.Vector3(END + 17 + 9.2, FLOOR + 8, -1 - 10.4), ...lit };
}
