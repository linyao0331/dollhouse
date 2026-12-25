// 房子本體：每層約 40 坪（14.4 × 9.2 公尺）。房間、牆、門洞、樓梯、屋頂都在這裡。
// 座標：x 往右、z 往前（大門那側）、y 往上。一樓地板 y = 0，院子地面 y = GY。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const RH = 2.6, SL = .2, UP = RH + SL, GY = -.42, HW = 14.4, HD = 9.2;
const T = .07, V = (x, y, z) => new THREE.Vector3(x, y, z);
//      名稱          樓 左    後    右    前
const R = [
  ['客廳', 0, -7.2, -.4, -1.2, 4.6], ['廚房餐廳', 0, -7.2, -4.6, -1.2, -.4], ['玄關走廊', 0, -1.2, -4.6, 1.2, 4.6], ['大書房', 0, 1.2, .8, 7.2, 4.6], ['遊戲工作室', 0, 1.2, -2.6, 7.2, .8], ['洗衣洗手間', 0, 1.2, -4.6, 7.2, -2.6],
  ['主臥', 1, -7.2, -4.6, -1.2, 0], ['冥想室', 1, -7.2, 0, -1.2, 4.6], ['窗邊閱讀角', 1, -1.2, -4.6, 1.2, 4.6], ['臥室二', 1, 1.2, 1, 7.2, 4.6], ['小書房', 1, 1.2, -2, 7.2, 1], ['浴室', 1, 1.2, -4.6, 7.2, -2],
  ['前廊', 0, -7.2, 4.8, 7.2, 7.2, 0], ['院子露台', 0, 8.4, -2, 13.6, 3.2, GY + .05],
];
export const HOME = R.map(([name, f, x0, z0, x1, z1, y]) => { const open = y !== undefined, t = open ? 0 : T; return { name, f, open, y: open ? y : f * UP, grid: [x0, z0, x1, z1], x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0 - 2 * t, d: z1 - z0 - 2 * t, ping: (x1 - x0) * (z1 - z0) / 3.3058 }; });
export const org = r => V(HOME[r].x, HOME[r].y, HOME[r].z);
// 樓梯在走廊左側，由前往後上樓
export const ST = { x0: -1.13, x1: -.15, z0: -1.8, z1: 2.2, hole: 1.5 }, stairY = z => THREE.MathUtils.clamp((ST.z1 - z) / (ST.z1 - ST.z0), 0, 1) * UP;
// 寵物與家具要避開的地方（房間內座標）
HOME[2].block = [ST.x0, ST.z0, ST.x1, ST.z1]; HOME[8].block = [ST.x0, ST.z0, ST.x1, ST.hole];
/* 開口：樓層、沿哪個方向的牆、牆的位置、中心、寬、底、頂。底為 0 的是門洞（裡面的門洞都不裝門片，不會擋路） */
const O = [
  [0, 'x', 4.6, .35, 1.15, 0, 2.15, 'front'], [0, 'z', -7.2, -1.5, 1, 0, 2.1, 'side'],
  [0, 'z', -1.2, 3.3, 1.5, 0, 2.2], [0, 'z', -1.2, -3.1, 1.3, 0, 2.2], [0, 'x', -.4, -3.4, 2, 0, 2.2], [0, 'z', 1.2, 2.4, 1.2, 0, 2.15], [0, 'z', 1.2, -.9, 1.1, 0, 2.15], [0, 'z', 1.2, -3.6, 1, 0, 2.15],
  [1, 'z', -1.2, -3.1, 1.1, 0, 2.15], [1, 'z', -1.2, 3.1, 1.2, 0, 2.15], [1, 'z', 1.2, 2.8, 1.1, 0, 2.15], [1, 'z', 1.2, -.5, 1.1, 0, 2.15], [1, 'z', 1.2, -3.3, 1, 0, 2.15],
  ...[0, 1].flatMap(f => [[f, 'x', 4.6, -5.6, 1.5, .8, 2.15], [f, 'x', 4.6, -2.9, 1.5, .8, 2.15], [f, 'x', 4.6, 3, 1.5, .8, 2.15], [f, 'x', 4.6, 5.5, 1.5, .8, 2.15], [f, 'x', -4.6, -5.6, 1.3, 1.05, 2.15], [f, 'x', -4.6, -2.9, 1.3, 1.05, 2.15], [f, 'x', -4.6, .4, 1, 1, 2.1], [f, 'x', -4.6, 4.6, 1, 1.4, 2.1], [f, 'z', 7.2, 2.7, 1.6, .85, 2.15], [f, 'z', 7.2, -.8, 1.1, 1.2, 2.1]]),
  [1, 'x', 4.6, .1, 1.5, .8, 2.15], [0, 'z', -7.2, 2.2, 2, .7, 2.15], [0, 'z', -7.2, -3.3, 1.2, 1.05, 2.15], [1, 'z', -7.2, 2.3, 2, .6, 2.15], [1, 'z', -7.2, -2.3, 1.5, .8, 2.15],
];
const SIDE = { b: { ax: 'x', at: g => g[1], a: g => g[0], b: g => g[2] }, f: { ax: 'x', at: g => g[3], a: g => g[0], b: g => g[2] }, l: { ax: 'z', at: g => g[0], a: g => g[1], b: g => g[3] }, r: { ax: 'z', at: g => g[2], a: g => g[1], b: g => g[3] } };
const outside = (s, g) => s === 'b' ? g[1] === -4.6 : s === 'f' ? g[3] === 4.6 : s === 'l' ? g[0] === -7.2 : g[2] === 7.2;
const holesOf = (h, s) => { const q = SIDE[s], g = h.grid; return O.filter(o => o[0] === h.f && o[1] === q.ax && o[2] === q.at(g) && o[3] > q.a(g) && o[3] < q.b(g)).sort((a, b) => a[3] - b[3]); };
/* 走路用的牆：[x0,z0,x1,z1]，門洞留空 */
export const WALLSEG = [[], []];
for (const h of HOME) if (!h.open) for (const s of 'bflr') { const q = SIDE[s], g = h.grid, c = q.at(g); let k = q.a(g); const put = (a, b) => b - a > .01 && WALLSEG[h.f].push(q.ax === 'x' ? [a, c - T, b, c + T] : [c - T, a, c + T, b]); for (const o of holesOf(h, s).filter(o => !o[5])) { put(k, o[3] - o[4] / 2); k = o[3] + o[4] / 2; } put(k, q.b(g)); }

/* 某個位置腳下的高度；回傳 null 表示不能走上去或會掉下去 */
export function floorAt(x, z, y) {
  const inR = (a, b, c, d) => x >= a && z >= b && x <= c && z <= d;
  if (inR(ST.x0 - .1, ST.z0, ST.x1, ST.z1) && !(y > 1.8 && z > ST.hole)) { const h = stairY(z); return Math.abs(h - y) < .5 ? h : null; }
  if (inR(-HW / 2 - .1, -HD / 2 - .1, HW / 2 + .1, HD / 2 + .1)) return y > 1.8 ? UP : 0;
  if (y > 1.8) return null; if (inR(-7.2, 4.6, 7.2, 7.2) || inR(-8.1, -2.1, -7.2, -.9)) return 0; return GY;
}
export const roomOf = (x, z, y) => HOME.findIndex(h => { const [a, b, c, d] = h.grid; return x >= a && x <= c && z >= b && z <= d && Math.abs(h.y - y) < 1.4; });

export function buildHome(M) {
  const root = new THREE.Group(), box = (g, m, x, y, z, w, h, d, rot) => { const b = new THREE.BoxGeometry(w, h, d), p = b.attributes.position, n = b.attributes.normal, u = b.attributes.uv; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Y = p.getY(i) + y, Z = p.getZ(i) + z, a = Math.abs(n.getX(i)) > .5 ? [Z, Y] : Math.abs(n.getY(i)) > .5 ? [X, Z] : [X, Y]; u.setXY(i, a[0], a[1]); } const e = new THREE.Mesh(b, m); e.position.set(x, y, z); if (rot) e.rotation.copy(rot); g.add(e); return e; };
  // 同一組裡同材質的零件合併成一塊，手機比較跑得動
  const pack = (g, cast = true) => { g.updateMatrixWorld(true); const by = new Map(), inv = g.matrixWorld.clone().invert(); g.traverse(o => { if (o.isMesh) { const e = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); (by.get(o.material) || by.set(o.material, []).get(o.material)).push(e); } }); g.clear(); for (const [m, l] of by) { const e = new THREE.Mesh(mergeGeometries(l), m); e.castShadow = cast && m !== M.pane; e.receiveShadow = m !== M.pane; e.userData.house = true; g.add(e); } return g; };
  const grp = () => { const g = new THREE.Group(); root.add(g); return g; };
  const rooms = HOME.map((h, r) => {
    const o = { floor: grp(), side: {}, pane: {} }, [x0, z0, x1, z1] = h.grid;
    if (h.open) { if (r === 12) { box(o.floor, M.deck, h.x, -.04, (4.6 + 7.2) / 2, HW, .08, 2.6); box(o.floor, M.trim, h.x, -.1, 7.2, HW + .06, .14, .05); box(o.floor, M.stone, h.x, -.25, 5.9, HW - .2, .3, 2.4); } else { for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) box(o.floor, M.stone, x0 + (i + .5) * h.w / 6, h.y - .03, z0 + (j + .5) * h.d / 6, h.w / 6 - .03, .06, h.d / 6 - .03); } pack(o.floor); return o; }
    // 地板；二樓走廊要留樓梯洞
    const fl = (a, b, c, d) => box(o.floor, M.floor[r], (a + c) / 2, h.y - .015, (b + d) / 2, c - a, .03, d - b);
    if (r === 8) { fl(x0, z0, x1, ST.z0); fl(ST.x1, ST.z0, x1, ST.hole); fl(x0, ST.hole, x1, z1); } else fl(x0, z0, x1, z1);
    for (const s of 'bflr') {
      const q = SIDE[s], g = grp(), pg = grp(), ext = outside(s, h.grid), c = q.at(h.grid), a = q.a(h.grid), b = q.b(h.grid), len = b - a, sg = s === 'b' || s === 'l' ? -1 : 1, H = holesOf(h, s); o.side[s] = g; o.pane[s] = pg;
      // 在「沿牆 u、往外 v」的座標裡做，再轉到位置
      const skin = (m, v0, v1, top, e0 = 0, e1 = 0) => { const S = new THREE.Shape([[-len / 2 - e0, 0], [len / 2 + e1, 0], [len / 2 + e1, top], [-len / 2 - e0, top]].map(p => new THREE.Vector2(...p))); for (const w of H) { const m0 = w[3] - (a + b) / 2, k = w[4] / 2; S.holes.push(new THREE.Path([[m0 - k, Math.max(.001, w[5])], [m0 - k, w[6]], [m0 + k, w[6]], [m0 + k, Math.max(.001, w[5])]].map(p => new THREE.Vector2(...p)))); } const e = new THREE.Mesh(new THREE.ExtrudeGeometry(S, { depth: v1 - v0, bevelEnabled: false }), m); e.position.z = v0; g.add(e); };
      const corner = k => ext && (q.ax === 'x' ? Math.abs(k) === 7.2 : Math.abs(k) === 4.6) ? .15 : 0;
      skin(M.wall[r], -T, 0, RH); if (ext) { skin(M.outer, 0, .15, RH + SL, corner(a), corner(b)); }
      const bx = (m, u, y, v, w, hh, d, G = g) => box(G, m, u, y, v, w, hh, d);
      let k = -len / 2; const ends = [...H.filter(w => !w[5]).map(w => [w[3] - (a + b) / 2 - w[4] / 2 - .06, w[3] - (a + b) / 2 + w[4] / 2 + .06]), [len / 2, 0]]; for (const [e, n] of ends) { if (e - k > .05) bx(M.trim, (k + e) / 2, .05, -T - .008, e - k, .1, .016); k = n; }
      for (const w of H) {
        const u = w[3] - (a + b) / 2, W = w[4], y0 = w[5], y1 = w[6], hh = y1 - y0, v = ext ? .04 : -T / 2, d = ext ? .3 : T + .05;
        bx(M.trim, u, y1 + .035, v, W + .16, .07, d); for (const i of [-1, 1]) bx(M.trim, u + i * (W / 2 + .02), y0 + hh / 2, v, .08, hh, d);
        if (y0) { bx(M.trim, u, y0 - .025, v, W + .24, .05, d + .06); for (let i = 1; i < Math.round(W / .5); i++) bx(M.trim, u - W / 2 + W * i / Math.round(W / .5), y0 + hh / 2, .05, .03, hh, .03); bx(M.trim, u, y1 - .42, .05, W, .03, .03); bx(M.pane, u, y0 + hh / 2, .05, W, hh, .006, pg); }
        // 大門與側門：門片整片貼在外牆上，不佔走道
        if (w[7]) { const side = w[7] === 'front' ? 1 : -1, U = u + side * (W + .1); bx(M.door, U, 1.05, .2, W, 2.08, .05); for (const y of [.55, 1.5]) for (const i of [-1, 1]) bx(M.doorIn, U + i * W * .22, y, .23, W * .34, y < 1 ? .7 : .85, .02); bx(M.brass, U + side * W * .38, 1, .26, .05, .05, .05); }
      }
      for (const G of [g, pg]) { G.position.set(q.ax === 'x' ? (a + b) / 2 : c, h.y, q.ax === 'x' ? c : (a + b) / 2); G.rotation.y = s === 'f' ? 0 : s === 'b' ? Math.PI : s === 'r' ? Math.PI / 2 : -Math.PI / 2; }
      // 轉過去之後 u 的方向：f 是 +x，b 是 -x，r 是 -z，l 是 +z；反向的要翻回來
      if (s === 'b' || s === 'r') for (const G of [g, pg]) { for (const e of G.children) { e.geometry.scale(-1, 1, 1); const id = e.geometry.index; if (id) { const A = id.array; for (let i = 0; i < A.length; i += 3) [A[i], A[i + 1]] = [A[i + 1], A[i]]; } else for (const n in e.geometry.attributes) { const t = e.geometry.attributes[n], A = t.array, z = t.itemSize; for (let i = 0; i < A.length; i += z * 3) for (let j = 0; j < z; j++) [A[i + j], A[i + z + j]] = [A[i + z + j], A[i + j]]; } e.position.x *= -1; } }
      pack(g); pack(pg);
    }
    pack(o.floor); return o;
  });
  /* 樓梯與扶手 */
  const stair = grp(), rail = grp(), nS = 15, run = (ST.z1 - ST.z0) / nS, rise = UP / nS, sw = ST.x1 - ST.x0, sx = (ST.x0 + ST.x1) / 2;
  for (let i = 0; i < nS; i++) { const z = ST.z1 - (i + .5) * run, y = (i + 1) * rise; box(stair, M.wood, sx, y - .025, z, sw, .05, run + .03); box(stair, M.trim, sx, y - rise / 2 - .02, z + run / 2 - .01, sw - .04, rise - .04, .02); if (i < 11) box(stair, M.trim, ST.x1 - .03, y + .43, z, .028, .86, .028); }
  const L = Math.hypot(ST.z1 - ST.hole + 2.3, 0), sl = Math.atan2(UP, ST.z1 - ST.z0), hr = (g, z0, z1, x) => { const l = (z0 - z1) / Math.cos(sl), e = box(g, M.wood, 0, 0, 0, .06, .05, l); e.position.set(x, (stairY(z0) + stairY(z1)) / 2 + .92, (z0 + z1) / 2); e.rotation.x = sl; return e; }; hr(stair, ST.z1, ST.z1 - 11 * run, ST.x1 - .03); box(stair, M.wood, ST.x1 - .03, .55, ST.z1 + .02, .09, 1.1, .09);
  { const e = box(stair, M.wood, 0, 0, 0, .05, .26, (ST.z1 - ST.z0) / Math.cos(sl)); e.position.set(ST.x1 - .02, UP / 2 - .06, (ST.z0 + ST.z1) / 2); e.rotation.x = sl; }
  { const X = ST.x1 + .02, n = 24, z = i => ST.z0 + (ST.hole - ST.z0) * i / n; for (let i = 0; i <= n; i++) box(rail, M.trim, X, UP + .45, z(i), .026, .86, .026); box(rail, M.wood, X, UP + .9, (ST.z0 + ST.hole) / 2, .07, .05, ST.hole - ST.z0 + .1); box(rail, M.wood, sx, UP + .9, ST.hole + .02, sw + .1, .05, .07); for (let i = 0; i < 8; i++) box(rail, M.trim, ST.x0 + .06 + i * (sw / 8), UP + .45, ST.hole + .02, .026, .86, .026); box(rail, M.wood, X, UP + .5, ST.z0, .09, 1, .09); box(rail, M.trim, X, UP - .1, (ST.z0 + ST.hole) / 2, .03, .26, ST.hole - ST.z0); }
  pack(stair); pack(rail);
  /* 天花板：走進屋裡時才出現，不擋光 */
  const ceil = [grp(), grp()]; for (const f of [0, 1]) { const y = f * UP + RH + .01, c = (a, b, d, e) => box(ceil[f], M.ceil, (a + d) / 2, y, (b + e) / 2, d - a, .02, e - b); if (f) c(-7.2, -4.6, 7.2, 4.6); else { c(-7.2, -4.6, -1.2, 4.6); c(1.2, -4.6, 7.2, 4.6); c(-1.2, -4.6, 1.2, ST.z0); c(ST.x1, ST.z0, 1.2, ST.hole); c(-1.2, ST.hole, 1.2, 4.6); } for (const X of [-4.2, 4.2]) for (let z = -3.8; z < 4.5; z += 1.25) if (![-.4, .8, -2.6, 0, 1, -2].some(w => Math.abs(w - z) < .16)) box(ceil[f], M.beam, X, f * UP + RH - .06, z, 5.8, .12, .1); pack(ceil[f], false); }
  /* 剖面的牆頂，看整層平面時用 */
  const CUT = 1.2, caps = [grp(), grp()]; for (const h of HOME) if (!h.open) for (const s of 'bflr') { const q = SIDE[s], g = h.grid, c = q.at(g), ext = outside(s, g); if (!ext && (s === 'f' || s === 'r')) continue; let k = q.a(g); const w = ext ? .22 : T * 2, off = ext ? (s === 'b' || s === 'l' ? -1 : 1) * .04 : 0, put = (a, b) => { if (b - a < .01) return; q.ax === 'x' ? box(caps[h.f], M.cap, (a + b) / 2, h.y + CUT, c + off, b - a + .14, .012, w) : box(caps[h.f], M.cap, c + off, h.y + CUT + .001, (a + b) / 2, w, .012, b - a + .14); }; for (const o of holesOf(h, s).filter(o => o[5] < CUT)) { put(k, o[3] - o[4] / 2 - .07); k = o[3] + o[4] / 2 + .07; } put(k, q.b(g)); } caps.forEach(g => pack(g, false));
  /* 地基、屋頂、前廊屋頂 */
  const base = grp(), roof = grp(), proof = grp(); box(base, M.stone, 0, GY / 2 - .02, 0, HW + .36, -GY + .02, HD + .36); for (const [x, z, w, d] of [[.35, 7.55, 1.9, .7], [.35, 7.4, 1.9, .4]]) box(base, M.stone, x, d > .5 ? GY + .07 : GY + .2, z, w, .14, d); box(base, M.stone, -7.75, -.22, -1.5, .9, .4, 1.25); box(base, M.stone, -8.4, GY + .1, -1.5, .45, .2, 1.25); pack(base);
  { const y = 2 * UP, h = 2.7, d = HD / 2 + .75, l = Math.hypot(d, h), a = Math.atan2(h, d), W = HW + 1.1; box(roof, M.trim, 0, y, 0, HW + .4, .06, HD + .4);
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(0, y + h, 0); g.rotation.set(s * a, 0, 0); roof.add(g); const add = (m, yy, z, w, hh, dd) => { const e = box(g, m, 0, yy, s * z, w, hh, dd); return e; }; add(M.roof, 0, l / 2, W, .1, l); for (let i = 0; i < 15; i++) add(i % 2 ? M.roof2 : M.roof, .06 + .012 * (i % 2), l * (i + .5) / 15, W + .02, .035, l / 15 * .96); for (const X of [-1, 1]) box(g, M.trim, X * W / 2, -.02, s * l / 2, .07, .2, l); add(M.trim, -.02, l, W, .18, .06); }
    box(roof, M.roof2, 0, y + h + .06, 0, W + .04, .1, .3);
    for (const s of [-1, 1]) { const S = new THREE.Shape([[-HD / 2 - .15, 0], [HD / 2 + .15, 0], [0, h - .12]].map(p => new THREE.Vector2(...p))); S.holes.push(new THREE.Path().absarc(0, 1.05, .42, 0, 7)); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(S, { depth: .1, bevelEnabled: false }), M.outer); e.rotation.y = Math.PI / 2; e.position.set(s * (HW / 2 + .05) - .05, y, 0); roof.add(e); const p = new THREE.Mesh(new THREE.CircleGeometry(.42, 40), M.pane); p.position.set(s * (HW / 2 + .06), y + 1.05, 0); p.rotation.y = s * Math.PI / 2; roof.add(p); const t = new THREE.Mesh(new THREE.TorusGeometry(.43, .05, 12, 44), M.trim); t.position.set(s * (HW / 2 + .11), y + 1.05, 0); t.rotation.y = Math.PI / 2; roof.add(t); }
    box(roof, M.brick, -4.6, y + 2.2, -1.6, .75, 2.4, .75); box(roof, M.trim, -4.6, y + 3.42, -1.6, .9, .12, .9); pack(roof); }
  { const X = [-7.05, -4.7, -2.35, 2.35, 4.7, 7.05]; for (const x of X) { box(proof, M.trim, x, 1.25, 7.05, .14, 2.5, .14); box(proof, M.trim, x, .1, 7.05, .22, .2, .22); box(proof, M.trim, x, 2.42, 7.05, .24, .1, .24); } box(proof, M.trim, 0, 2.52, 7.05, HW + .1, .16, .16); const g = new THREE.Group(); g.position.set(0, 3.05, 4.7); g.rotation.x = .17; proof.add(g); box(g, M.roof, 0, 0, 1.42, HW + .7, .08, 2.95); for (let i = 0; i < 7; i++) box(g, i % 2 ? M.roof2 : M.roof, 0, .055 + .01 * (i % 2), .2 + i * .42, HW + .72, .03, .4); box(g, M.trim, 0, -.02, 2.9, HW + .7, .14, .05);
    for (const [a, b] of [[-7.05, -4.7], [-4.7, -2.35], [2.35, 4.7], [4.7, 7.05]]) { box(proof, M.trim, (a + b) / 2, .82, 7.05, b - a, .05, .07); box(proof, M.trim, (a + b) / 2, .14, 7.05, b - a, .04, .05); const n = Math.round((b - a) / .14); for (let i = 1; i < n; i++) box(proof, M.trim, a + (b - a) * i / n, .48, 7.05, .026, .66, .026); } pack(proof); }
  // 欄杆擋路的部分
  for (const [a, b] of [[-7.2, -2.3], [2.3, 7.2]]) WALLSEG[0].push([a, 7, b, 7.1]);
  return { root, rooms, stair, rail, ceil, caps, base, roof, proof, CUT, box, pack };
}
