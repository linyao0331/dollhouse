// 貓咪、鴿子與虎皮鸚鵡：造型、姿勢和行為都在這裡。
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), lerp = THREE.MathUtils.lerp, R = Math.random;
const noise = (x, y, z) => Math.sin(x * 31 + y * 17) * Math.sin(y * 29 + z * 13) * Math.sin(z * 37 + x * 11);

export const COATS = {
  cat: { orange: ['橘貓', '#e2a15f', '#f8ead6'], calico: ['三花', '#f7f0e4', '#f7f0e4'], tabby: ['虎斑', '#a39a8c', '#ece5d9'], tuxedo: ['賓士', '#3b3838', '#f7f3ec'], black: ['黑貓', '#383436', '#383436'], cream: ['奶油', '#f1dfc4', '#fdf7ec'] },
  dove: { grey: ['灰鴿', '#a3adb8', '#6e7b8a'], white: ['白鴿', '#f8f6f1', '#ece8e0'], cocoa: ['可可鴿', '#c9a98c', '#94705a'], spot: ['花斑鴿', '#f3eee6', '#6a6f7a'] },
  budgie: { sky: ['藍白鸚鵡'], lemon: ['黃綠鸚鵡'] },
};
const fur = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), shiny = new THREE.MeshStandardMaterial({ color: '#1d1817', roughness: .08 }), flat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
const pink = flat('#e79c94'), beakM = flat('#5d5a60'), feet = flat('#dd7468'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), lash = flat('#3a2c28');
// 依座標決定毛色，花紋就長在模型上
function skin(g, paint, ox = 0, oy = 0, oz = 0, mat = fur) { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) C(paint(p.getX(i) + ox, p.getY(i) + oy, p.getZ(i) + oz)).toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return new THREE.Mesh(g, mat); }
const egg = (rx, ry, rz, fn) => { const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let v = V(p.getX(i) * rx, p.getY(i) * ry, p.getZ(i) * rz); if (fn) v = fn(v) || v; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }, put = (parent, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); parent.add(m); return m; };

function cat(coat) {
  const [, base, belly] = COATS.cat[coat], paint = (x, y, z) => {
    if (coat === 'calico') { const n = noise(x * .42 + 1.3, y * .4, z * .36 + .4); return n > .16 ? '#d98f4c' : n < -.2 ? '#4a4240' : base; }
    if (coat === 'tuxedo') return y < -.02 && z > .02 || y < -.055 ? belly : base;
    if (y < -.045) return belly;
    if ((coat === 'orange' || coat === 'tabby') && Math.sin(z * 62 + Math.abs(x) * 26) > .52 && y > -.02) return coat === 'orange' ? '#c97f3e' : '#6f675c';
    return base;
  };
  const root = new THREE.Group(), body = grp(root, 0, .17, 0), P = {};
  put(body, skin(egg(.083, .08, .155, v => { v.x *= 1 + .12 * Math.max(0, -v.z / .155); v.y *= v.y < 0 ? 1.08 : 1; }), paint));
  P.head = grp(body, 0, .075, .15);
  put(P.head, skin(egg(.092, .078, .08, v => { v.x *= v.y < 0 ? 1.07 : 1; }), (x, y, z) => { if (coat === 'tuxedo') return y < -.012 && z > .02 && Math.abs(x) < .05 + y * -.3 ? belly : base; if (coat === 'calico') return x > .014 && y > -.005 ? '#d98f4c' : x < -.026 && y > .008 ? '#4a4240' : base; if ((coat === 'orange' || coat === 'tabby') && y > .03 && Math.sin(x * 190 + 1.57) > .45) return coat === 'orange' ? '#c97f3e' : '#6f675c'; return y < -.018 && z > .03 ? belly : base; }), 0, .035, .01);
  for (const s of [-1, 1]) {
    const ear = grp(P.head, s * .053, .098, 0); ear.rotation.set(-.08, s * .25, -s * .28); const g = new THREE.ConeGeometry(.035, .062, 20, 4); g.scale(1, 1, .5); put(ear, skin(g, () => coat === 'calico' ? s > 0 ? '#d98f4c' : '#4a4240' : base)); const h = new THREE.ConeGeometry(.021, .042, 16); h.scale(1, 1, .4); put(ear, new THREE.Mesh(h, pink), 0, -.005, .01); (P.ears ||= []).push(ear);
    const eye = grp(P.head, s * .037, .038, .08); const e = put(eye, new THREE.Mesh(new THREE.SphereGeometry(.0145, 20, 16), shiny)); e.scale.set(.9, 1.1, .55); put(eye, new THREE.Mesh(new THREE.SphereGeometry(.0044, 10, 8), white), .004, .006, .0075); (P.eyes ||= []).push(eye);
    const sh = put(P.head, new THREE.Mesh(new THREE.TorusGeometry(.012, .0022, 6, 14, Math.PI), lash), s * .037, .036, .086); sh.rotation.z = Math.PI; sh.visible = false; (P.shut ||= []).push(sh);
    put(P.head, skin(egg(.021, .016, .016), () => belly === base ? base : belly), s * .0145, .01, .083);
    for (let i = -1; i <= 1; i++) { const w = put(P.head, new THREE.Mesh(new THREE.CylinderGeometry(.0006, .0009, .062, 5), white), s * .062, .013 + i * .007, .08); w.rotation.z = s * (1.5 - i * .16); }
  }
  put(P.head, new THREE.Mesh(egg(.007, .005, .005), pink), 0, .021, .099);
  const collar = put(body, new THREE.Mesh(new THREE.TorusGeometry(.047, .007, 12, 36), flat({ orange: '#4f7a78', calico: '#c65a48', tabby: '#d9a441', tuxedo: '#c65a48', black: '#d9a441', cream: '#7f9a66' }[coat])), 0, .054, .112); collar.rotation.x = -.62; put(body, new THREE.Mesh(new THREE.SphereGeometry(.0115, 16, 12), new THREE.MeshStandardMaterial({ color: '#dcb24f', metalness: .8, roughness: .3 })), 0, .02, .152);
  P.legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const l = grp(body, s * .046, -.03, f * .095 - .005); const g = new THREE.CapsuleGeometry(.024, .085, 8, 16); put(l, skin(g, (x, y) => y < -.02 && coat !== 'black' ? belly : base), 0, -.052, 0); put(l, skin(egg(.027, .02, .035), () => belly), 0, -.119, .01); return l; });
  P.thigh = [-1, 1].map(s => put(body, skin(egg(.032, .06, .062), () => base), s * .062, -.02, -.085));
  P.tail = []; let t = grp(body, 0, .035, -.145); for (let i = 0; i < 9; i++) { P.tail.push(t); put(t, skin(new THREE.CapsuleGeometry(.0185 - i * .0009, .026, 6, 12), () => i > 6 && coat !== 'black' ? belly : (coat === 'orange' || coat === 'tabby') && i % 2 ? paint(0, .05, .0253) : base), 0, .014, 0); t = grp(t, 0, .028, 0); }
  return { root, body, P };
}
//        身高  身體仰角  前腳  後腳  前腳長 後腳長 頭高  頭低  尾巴起 尾捲  尾側彎 腿側
const POSE = {
  stand: [.17, 0, 0, 0, 1, 1, .075, 0, -.55, .1, 0, 0], sit: [.158, -.72, .72, .3, 1.12, .28, .105, .7, -1.35, .02, .28, 1], loaf: [.092, 0, .3, 0, .34, .2, .068, .06, -1.75, .02, .34, .7], sleep: [.083, 0, .5, 0, .3, .15, .012, .42, -1.72, .0, .37, .75], stretch: [.145, .42, -1.15, .35, 1.1, 1.05, .055, -.35, -.1, .16, 0, 0],
};
function dove(coat) {
  const [, base, wing] = COATS.dove[coat], neck = coat === 'white' ? null : 1, paint = (x, y, z) => coat === 'spot' && noise(x * .8 + 2, y * .8, z * .7) > .2 ? wing : z < -.07 ? wing : base;
  const root = new THREE.Group(), body = grp(root, 0, .115, 0), P = {};
  put(body, skin(egg(.074, .072, .115, v => { const t = v.z / .115; v.y += t > 0 ? t * t * .034 : -t * .004; v.x *= t < -.2 ? 1 + (t + .2) * .55 : 1; v.y *= t < -.2 ? 1 + (t + .2) * .4 : 1; }), paint));
  P.neck = grp(body, 0, .045, .07);
  put(P.neck, skin(egg(.043, .062, .043), (x, y, z) => neck && y < .028 ? (y < -.005 ? '#7e6a92' : Math.sin(x * 90 + y * 60) > 0 ? '#5f9a86' : '#6f87a0') : base), 0, .018, 0);
  P.head = grp(P.neck, 0, .072, .008); put(P.head, skin(egg(.0415, .0395, .044), () => neck ? (coat === 'spot' ? base : coat === 'cocoa' ? '#b08d72' : '#7e8b9a') : base), 0, .01, .004);
  const bk = new THREE.ConeGeometry(.0095, .034, 14); bk.rotateX(Math.PI / 2 + .18); put(P.head, new THREE.Mesh(bk, beakM), 0, .003, .058); put(P.head, new THREE.Mesh(egg(.0095, .006, .008), white), 0, .0125, .047);
  for (const s of [-1, 1]) { const e = grp(P.head, s * .034, .017, .018); put(e, new THREE.Mesh(new THREE.SphereGeometry(.0092, 16, 12), flat('#e8894a'))); put(e, new THREE.Mesh(new THREE.SphereGeometry(.0068, 14, 12), shiny), s * .0042, 0, .001); put(e, new THREE.Mesh(new THREE.SphereGeometry(.0021, 8, 6), white), s * .0104, .003, .003); (P.eyes ||= []).push(e); }
  P.wings = [-1, 1].map(s => { const w = grp(body, s * .055, .036, .038), g = egg(.014, .052, .108, v => { v.z -= .078; v.y -= .022 + Math.max(0, -v.z - .1) * -.12; }); put(w, skin(g, (x, y, z) => (Math.abs(z + .098 + y * .3) < .009 || Math.abs(z + .137 + y * .3) < .009) && coat !== 'white' ? '#3f454f' : z < -.16 ? wing : base)); return w; });
  P.tail = grp(body, 0, .008, -.1); const tg = new THREE.BoxGeometry(.062, .011, .1, 6, 1, 6), tp = tg.attributes.position; for (let i = 0; i < tp.count; i++) tp.setX(i, tp.getX(i) * (1 - tp.getZ(i) * 3.2)); tg.computeVertexNormals(); put(P.tail, skin(tg, (x, y, z) => z < -.028 && coat !== 'white' ? '#4a515c' : wing), 0, 0, -.035); P.tail.rotation.x = -.12;
  P.legs = [-1, 1].map(s => { const l = grp(body, s * .03, -.055, .005); put(l, new THREE.Mesh(new THREE.CylinderGeometry(.0062, .0062, .056, 10), feet), 0, -.028, 0); for (let i = -1; i <= 2; i++) { const t = put(l, new THREE.Mesh(new THREE.CapsuleGeometry(.0048, .026, 4, 8), feet), i < 2 ? i * .011 : 0, -.0555, i < 2 ? .017 : -.013); t.rotation.set(Math.PI / 2, 0, i < 2 ? -i * .45 : 0); } return l; });
  return { root, body, P };
}

// 虎皮鸚鵡：照著主人以前養的那一對做的。藍白那隻白頭淺灰紋、水藍胸腹；黃綠那隻黃綠額頭、後腦深紋、綠腰、淡黃翅尾。
const BUD = {
  sky: { face: '#f7f5ef', brow: '#f4f2ec', bar: '#a9a7a3', nape: '#f1efe9', chest: '#7fd0d6', belly: '#8ed8da', patch: '#f6f6f0', back: '#9fd6da', rump: '#2fb0bf', wing: '#eef2ef', ink: '#6f777b', tip: '#fbfaf3', tail: '#f8f6ee', dark: .8 },
  lemon: { face: '#f3e35a', brow: '#cfcb48', bar: '#57543f', nape: '#efebb6', chest: '#80d1a0', belly: '#f3f0be', patch: '#8fd49a', back: '#ebe8b4', rump: '#2f9f78', wing: '#f3ee9c', ink: '#54483a', tip: '#f8f6d8', tail: '#f3efa8', dark: 1 },
};
const cere = flat('#b9a8cf'), bill = flat('#eca64e'), toe = flat('#e3a096'), violet = flat('#4a53b5');
const mix = (a, b, k) => C(a).lerp(C(b), Math.min(1, Math.max(0, k))), ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// 一片疊一片的羽毛：每片的弧形邊緣是深色
const scale = (u, v, s) => { let e = 0; for (const o of [0, 1]) { const r = Math.floor(v / s) + o, x = u / s - (r & 1) * .5, dx = x - Math.round(x), dy = v / s - r + .5; const d = Math.hypot(dx * 1.05, dy * .8 - .1); e = Math.max(e, ss(.26, .46, d) * (1 - ss(.54, .7, d)) * ss(.12, -.3, dy)); } return e; };
const eggD = (rx, ry, rz, fn) => { const g = new THREE.SphereGeometry(1, 96, 72), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i) * rx, p.getY(i) * ry, p.getZ(i) * rz); fn?.(v); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
function budgie(coat) {
  const c = BUD[coat], root = new THREE.Group(), body = grp(root, 0, .088, 0), P = {}, lem = coat === 'lemon';
  put(body, skin(eggD(.05, .05, .088, v => { const t = v.z / .088; if (t > 0) v.y += t * t * .012; else { v.x *= 1 + t * .42; v.y *= 1 + t * .4; v.y += -t * .006; } }), (x, y, z) => {
    const n = noise(x * .7 + 1.1, y * .7 + .3, z * .6 + (lem ? .2 : 1.4)), low = lem ? mix(c.chest, c.belly, ss(.045, .012, z)).lerp(C(c.patch), ss(.18, .4, n) * .8) : mix(c.chest, c.belly, ss(.05, -.02, z)).lerp(C(c.patch), ss(.02, .032, x) * ss(-.005, -.03, z));
    const up = z < -.02 ? C(c.rump) : mix(mix(c.back, c.rump, ss(.0, -.02, z)), c.ink, scale(x, z, .015) * .7 * c.dark); if (z > .05) up.lerp(C(c.nape), ss(.05, .065, z)).lerp(C(c.bar), (Math.sin(z * 900) > .2 ? .7 : 0) * ss(.055, .066, z)); if (z < -.066) up.lerp(C(c.tail), ss(-.066, -.082, z)), low.lerp(C(c.tail), ss(-.05, -.075, z));
    return low.lerp(up, ss(.004, .016, y));
  }));
  // 脖子的絨毛把頭和身體連成一體
  put(body, skin(eggD(.0385, .042, .033, v => { if (v.y < 0) { v.x *= 1 + v.y * 3; v.z *= 1 + v.y * 5; } }), (x, y, z) => { const up = C(c.nape).lerp(C(c.bar), ss(-.2, .6, Math.sin((z * .8 - y) * 620)) * (lem ? .8 : .5) * ss(-.03, -.008, z - y * .2) * ss(.0, .02, y)); return mix(c.chest, up, ss(-.004, .014, y - z * .7)).lerp(C(c.face), ss(.012, .024, z) * ss(-.014, .008, y)); }), 0, .02, .06);
  P.head = grp(body, 0, .036, .078);
  const f = V(0, .62, .8).normalize(), dir = V(0, 0, 0);
  put(P.head, skin(eggD(.044, .045, .045, v => { if (v.y > 0 && v.z > 0) v.z *= 1 + .06 * v.y / .045; if (v.y < 0) v.x *= 1.03; }), (x, y, z) => {
    dir.set(x, y, z).normalize(); const a = Math.acos(Math.min(1, dir.dot(f))) + noise(x * 2, y * 2, z * 2) * .02, mask = ss(.1, -.12, dir.y + Math.max(0, -dir.z) * .3 + Math.abs(dir.x) * .12) * ss(-.25, .15, dir.z), bar = ss(-.35, .6, Math.sin(a * 33));
    const crown = ss(.55, 1.0, a) * ss(.75, .35, dir.z), bg = mix(c.brow, c.nape, crown), k = bar * ss(.55, .95, a) * (lem ? lerp(.3, .85, crown) : .6), spot = lem ? ss(.42, .24, Math.hypot(dir.x, dir.z + .28)) * (dir.y > 0 ? 1 : 0) : 0;
    return bg.lerp(C(c.bar), k * (1 - spot)).lerp(C(c.face), mask);
  }), 0, .014, .004);
  // 臉頰與喉嚨蓬蓬的一圈
  put(P.head, skin(eggD(.034, .024, .026), () => c.face), 0, -.014, .021);
  const cr = put(P.head, new THREE.Mesh(egg(.0125, .0075, .0075), cere), 0, .0155, .047); cr.rotation.x = .25;
  const bk = egg(.0098, .0155, .0105, v => { const t = -v.y / .0155; if (t > 0) { v.x *= 1 - t * .72; v.z = v.z * (1 - t * .6) - t * t * .0035; } }); put(P.head, new THREE.Mesh(bk, bill), 0, .0035, .0475);
  for (const s of [-1, 1]) {
    put(P.head, new THREE.Mesh(new THREE.SphereGeometry(.0014, 8, 6), lash), s * .0048, .0168, .0538);
    const e = grp(P.head, s * .0355, .0205, .0275); e.rotation.y = s * 1.0; const ring = put(e, new THREE.Mesh(new THREE.SphereGeometry(.0088, 20, 16), flat(lem ? '#cfcaa0' : '#d9d6d0')), 0, 0, -.0012); ring.scale.z = .5; const ball = put(e, new THREE.Mesh(new THREE.SphereGeometry(.0077, 20, 16), shiny)); ball.scale.z = .62; put(e, new THREE.Mesh(new THREE.SphereGeometry(.0023, 8, 6), white), -s * .002, .003, .0042); (P.eyes ||= []).push(e);
    const lid = grp(P.head, s * .0362, .0195, .028); lid.rotation.y = s * 1.0; const l = put(lid, new THREE.Mesh(new THREE.TorusGeometry(.0068, .0011, 6, 16, 2.3), lash), 0, .003, .0022); l.rotation.z = Math.PI + .42; lid.visible = false; (P.shut ||= []).push(lid);
    const ch = put(P.head, new THREE.Mesh(egg(.0095, .0052, .0036), violet), s * .0295, -.0105, .0345); ch.rotation.set(.1, s * .8, s * .45);
  }
  P.wings = [-1, 1].map(s => { const w = grp(body, s * .037, .02, .042), g = eggD(.0115, .036, .078, v => { const t = -v.z / .078; if (t > 0) v.y *= 1 - t * .55; v.y += .004 + t * .008; v.x -= s * Math.max(0, t) * .0165; v.z -= .06; });
    put(w, skin(g, (x, y, z) => { const t = -z / .138, e = scale(y + .003, z, lem ? .0165 : .0185); if (lem) return mix(mix(c.back, c.wing, ss(.42, .52, t)), c.ink, e * ss(.6, .46, t)).lerp(C(c.tip), ss(.78, .9, t)); return mix(mix(c.back, c.wing, ss(.1, .34, t)), c.ink, e * .8 * ss(.86, .72, t)).lerp(C(c.tip), ss(.78, .9, t)); })); return w; });
  P.tail = grp(body, 0, .004, -.074);
  for (const [x, len, w, y] of [[0, .17, .0125, .002], [-.007, .125, .011, 0], [.007, .125, .011, 0], [-.013, .085, .01, -.002], [.013, .085, .01, -.002]]) { const g = egg(w, .0032, len / 2, v => { const t = -v.z / (len / 2); v.x *= 1 - Math.max(0, t) * .35; v.z -= len / 2 - .012; }); put(P.tail, skin(g, (a, b, z) => mix(c.tail, lem ? '#e6dc62' : '#dff0ee', Math.abs(a) > w * .55 ? .7 : 0).lerp(C(c.rump), ss(-.022, 0, z) * .7)), x, y, 0); }
  P.legs = [-1, 1].map(s => { const l = grp(body, s * .021, -.036, .004); put(l, skin(egg(.0125, .017, .013), () => lem ? c.belly : c.chest), 0, .0, 0); put(l, new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .04, 10), toe), 0, -.027, 0); for (const [x, z, r] of [[-.006, .013, .3], [.006, .013, -.3], [-.005, -.011, -.35], [.005, -.011, .35]]) { const t = put(l, new THREE.Mesh(new THREE.CapsuleGeometry(.0036, .019, 4, 8), toe), x, -.048, z); t.rotation.set(Math.PI / 2, 0, r); } return l; });
  return { root, body, P };
}

const shadowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(40,20,10,.55)'); g.addColorStop(.5, 'rgba(40,20,10,.26)'); g.addColorStop(1, 'rgba(40,20,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
let blobT; export const GAP = .128; // 兩隻鸚鵡靠在一起的距離

export class Pet {
  // w 由主程式提供：path(room,a,b) 找路、perch(room) 找可以趴的地方、rug(room)
  constructor(d, w) { this.d = d; this.w = w; Object.assign(this, d.kind === 'cat' ? cat(d.coat) : d.kind === 'budgie' ? budgie(d.coat) : dove(d.coat)); this.bud = d.kind === 'budgie'; this.face = null; this.lean = 0; this.follow = false; this.snugT = 0; this.tilt = -.5; this.root.scale.setScalar(d.kind === 'cat' ? 1.6 : this.bud ? 1.42 : 1.5); this.pos = V(0, 0, .8); this.yaw = R() * 6; this.act = 'stand'; this.left = 1 + R() * 2; this.t = R() * 9; this.pose = [...POSE.stand]; this.path = []; this.air = null; this.love = 0; this.puff = 0; blobT ||= shadowTex(); this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; this.blob.scale.set(d.kind === 'cat' ? .44 : this.bud ? .2 : .31, d.kind === 'cat' ? .62 : this.bud ? .28 : .4, 1); this.g = new THREE.Group(); this.g.add(this.root, this.blob); this.g.traverse(o => { o.layers.set(1); o.userData.pet = this; }); }
  place() { const s = this.w.spot(this.d.room); this.pos.copy(s); this.path = []; this.air = null; this.act = 'stand'; this.left = 1; this.face = null; this.lean = 0; this.follow = false; this.edge = null; }
  go(to, then, time) { this.path = this.w.path(this.d.room, this.pos, to); this.act = 'walk'; this.then = then; this.thenT = time; }
  hop(to, then, time, far) { this.edge = null; this.air = { a: this.pos.clone(), b: to.clone(), k: 0, T: far ? .55 + this.pos.distanceTo(to) * .42 : .5 }; this.act = 'air'; this.then = then; this.thenT = time; }
  // 一對鸚鵡：一隻先飛，另一隻跟過去，靠在一起
  flock() {
    const m = this.w.mate(this), o = this.d.room, r = R(); this.lean = 0;
    const lead = () => { if (m) { m.follow = true; m.lean = 0; if (m.act === 'snug') m.act = 'stand'; m.left = Math.min(m.left, .7 + R()); } };
    if (m && (this.follow || r < .3) && this.pos.distanceTo(m.pos) > .1) {
      if (m.air || m.act === 'walk' || m.act === 'eat') { this.act = 'stand'; this.left = .5; return; }
      this.follow = false; const yaw = m.face ?? m.yaw, s = m.edge ? this.w.seat(m, yaw) : this.w.side(o, m.pos, yaw, this.pos);
      if (s) { m.face = yaw; m.left = Math.max(m.left, 6); this.hop(s.p, 'snug', 20 + R() * 20, true); this.face = yaw; this.lean = -s.s; this.to = m; this.edge = s.edge || null; return; }
    }
    this.follow = false;
    // 最愛站在螢幕上緣，有時面向你，有時把尾巴垂在螢幕前面
    if (r < .72 && R() < .55) { const e = this.w.edge(o); if (e) { this.hop(e.p, 'stand', 6 + R() * 4, true); this.face = e.a + (R() < .5 ? Math.PI : 0); this.edge = e.edge; return lead(); } }
    if (r < .72) for (let k = 0; k < 5; k++) { const p = this.w.perch(o, false), yaw = (R() - .5) * .6; if (!p || m && k < 4 && !this.w.side(o, p, yaw, p)) continue; this.hop(p, 'stand', 5 + R() * 4, true); this.face = yaw; return lead(); }
    if (r < .9) { const p = this.w.spot(o); this.face = null; if (this.pos.y > .04 || this.pos.distanceTo(p) > 1) this.hop(p, 'peck', 4 + R() * 5, true); else this.go(p, 'peck', 4 + R() * 5); return lead(); }
    this.act = R() < .5 ? 'rest' : 'stand'; this.left = 5 + R() * 8;
  }
  next() {
    if (this.bud) return this.flock();
    const cat = this.d.kind === 'cat', r = R(), floor = this.pos.y < .04; this.on = null;
    if (!floor && r < .55) { this.act = cat ? (r < .3 ? 'sleep' : 'sit') : (r < .3 ? 'rest' : 'stand'); this.left = 8 + R() * 16; return; }
    if (!floor) { const s = this.w.spot(this.d.room, this.pos); return this.hop(s, 'stand', 1.5, !cat); }
    if (r < .34) { const p = this.w.perch(this.d.room, cat); if (p) { if (cat) { this.goal = p; const f = this.w.near(this.d.room, p); return this.go(f, 'jump', 0); } return this.hop(p, 'rest', 10 + R() * 14, true); } }
    if (r < .7) return this.go(this.w.spot(this.d.room), cat ? 'sit' : 'peck', 3 + R() * 6);
    this.act = cat ? (r < .78 ? 'stretch' : r < .9 ? 'sit' : 'loaf') : (r < .88 ? 'peck' : 'rest'); this.left = this.act === 'stretch' ? 2.2 : 5 + R() * 10;
  }
  pet() { this.love = 2.2; if (this.act === 'snug') return; if (this.act === 'walk') { this.path = []; } if (!this.air) { this.act = this.d.kind === 'cat' ? 'sit' : 'rest'; this.left = 5; } }
  eat(p, bowl) { if (this.air && !this.bud) return; if (!this.bud) return this.go(p, 'eat', 5); this.lean = 0; this.follow = false; this.hop(p, 'eat', 6, true); this.face = Math.atan2(bowl.x - p.x, bowl.z - p.z); }
  update(dt) {
    this.t += dt; const cat = this.d.kind === 'cat', { P, t } = this; this.love = Math.max(0, this.love - dt); let step = 0;
    if (this.act === 'walk') {
      const q = this.path[0]; if (!q) { if (this.then === 'jump') this.hop(this.goal, R() < .6 ? 'sleep' : 'loaf', 12 + R() * 20); else { this.act = this.then; this.left = this.thenT; } }
      else { const dx = q.x - this.pos.x, dz = q.z - this.pos.z, l = Math.hypot(dx, dz), v = cat ? .42 : this.bud ? .15 : .2; let da = Math.atan2(dx, dz) - this.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); this.yaw += da * Math.min(1, dt * 7); if (l < .04) this.path.shift(); else { const m = Math.min(l, v * dt * Math.max(.15, Math.cos(da))); this.pos.x += dx / l * m; this.pos.z += dz / l * m; this.pos.y = lerp(this.pos.y, q.y, .3); step = 1; } }
    } else if (this.act === 'air') { const a = this.air; a.k = Math.min(1, a.k + dt / a.T); const e = a.k * a.k * (3 - 2 * a.k); this.pos.lerpVectors(a.a, a.b, e); this.pos.y += Math.sin(Math.PI * e) * (cat ? .16 : .3); let da = Math.atan2(a.b.x - a.a.x, a.b.z - a.a.z) - this.yaw; this.yaw += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 9); if (a.k >= 1) { this.pos.copy(a.b); this.air = null; this.act = this.then; this.left = this.thenT; if (this.act === 'snug') { const m = this.to; if (m && !m.air && m.act !== 'walk' && this.w.mate(this) === m && Math.abs(m.pos.distanceTo(this.pos) - GAP) < .03) { m.act = 'snug'; m.lean = -this.lean; m.left = this.left + 1; m.follow = false; m.snugT = this.snugT = 0; } else { this.act = 'stand'; this.left = 1; this.lean = 0; } } } }
    else if ((this.left -= dt) < 0) this.next();
    if (this.bud) { if (this.edge && !this.air) { const q = this.w.edgeAt(this.edge, this.d.room); if (!q || q.distanceTo(this.pos) > .02) this.hop(this.w.spot(this.d.room, this.pos), 'stand', 1.5, true); } this.snugT += dt; if (this.act === 'snug' && this.w.mate(this)?.act !== 'snug') { this.act = 'stand'; this.lean = 0; this.left = Math.min(this.left, 1 + R() * 2); } if (this.face !== null && this.act !== 'walk' && this.act !== 'air') { const da = this.face - this.yaw; this.yaw += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 5); } }
    const A = this.act, blink = Math.sin(t * .9) > .985 || Math.sin(t * .37 + 1) > .996, shut = A === 'sleep' || A === 'rest' && this.left > 4 && this.left < 12 || this.love > 0 || blink || A === 'snug' && this.nap; P.eyes.forEach(e => { e.visible = !(shut && this.bud); e.scale.y = shut ? P.shut ? .001 : .15 : 1; }); P.shut?.forEach(e => e.visible = shut);
    if (cat) {
      const T = POSE[A === 'walk' || A === 'air' || A === 'eat' ? 'stand' : A] || POSE.stand; T.forEach((v, i) => this.pose[i] = lerp(this.pose[i], v, Math.min(1, dt * 6))); const p = this.pose, w = t * 9.5, br = Math.sin(t * (A === 'sleep' ? 1.5 : 2.4)) * .012;
      this.body.position.y = p[0] + (step ? Math.abs(Math.sin(w)) * .005 : 0); this.body.rotation.x = p[1] + (A === 'air' ? -.35 * Math.cos(this.air?.k * 3.1 || 0) : 0); this.body.scale.set(1 + br, 1 + br, 1);
      P.legs.forEach((l, i) => { const f = i < 2, s = step ? Math.sin(w + (i === 0 || i === 3 ? 0 : Math.PI)) * .55 : A === 'air' ? (f ? -.9 : .9) : 0; l.rotation.x = (f ? p[2] : p[3]) + s; l.scale.y = f ? p[4] : p[5]; }); P.thigh.forEach(m => m.scale.setScalar(.75 + p[11] * .45));
      P.head.position.y = p[6] - (A === 'eat' ? .1 : 0); P.head.rotation.set(p[7] + (A === 'eat' ? .7 + Math.sin(t * 9) * .08 : 0) + (this.love > 0 ? -.18 : 0), A === 'sit' || A === 'loaf' ? Math.sin(t * .5) * .5 * (Math.sin(t * .23) > 0 ? 1 : .2) : 0, A === 'sleep' ? .25 : this.love > 0 ? Math.sin(t * 5) * .1 : 0); P.ears.forEach((e, i) => e.rotation.x = -.08 + (Math.sin(t * 1.3 + i * 2) > .97 ? .3 : 0));
      P.tail.forEach((s, i) => { s.rotation.x = i ? p[9] * (A === 'sit' ? 1 : 1.2) : p[8] - .2; s.rotation.z = p[10] * (i ? 1 : .6) + Math.sin(t * (step ? 4 : 1.6) - i * .5) * (A === 'sleep' ? .01 : .055); });
    } else if (this.bud) {
      const fly = A === 'air', snug = A === 'snug', w = t * 15, k = Math.min(1, dt * 4), peck = A === 'peck' || A === 'eat' ? Math.max(0, Math.sin(t * 4.2) * 1.5 - .4) : 0;
      // 依偎時輪流：打瞌睡、幫對方理毛、一起張望
      const ph = this.snugT % 16, mine = (this.snugT % 32 < 16) === (this.lean > 0), preen = snug && ph > 8 && ph < 13 && mine; this.nap = snug && ph < 13 && !preen;
      this.puff = lerp(this.puff, A === 'rest' || snug || this.love > 0 ? 1 : 0, Math.min(1, dt * 3)); const pf = this.puff, br = Math.sin(t * 2.6) * .008;
      this.tilt = lerp(this.tilt, fly ? -.16 : peck || A === 'eat' || A === 'peck' ? -.2 : step ? -.42 : this.edge ? -1 : -.72, k); const tl = this.tilt + peck * .42;
      this.body.position.y = lerp(.078, .066, pf) + (step ? Math.abs(Math.sin(w / 2)) * .012 : 0); this.body.rotation.set(tl, 0, (step ? Math.sin(w / 2) * .1 : 0) - (snug ? this.lean * .1 : 0)); this.body.scale.set(1 + pf * .15 + br, 1 + pf * .13 + br, 1);
      const H = P.head, hy = snug ? preen ? this.lean * 1.05 : this.nap ? this.lean * .3 : Math.sin(t * .9) * .5 : step || peck || fly ? 0 : Math.round(Math.sin(t * .9) * 1.7) * .42, hx = -tl * .93 + (peck ? peck * .35 : 0) + (snug ? preen ? .3 + Math.sin(t * 15) * .07 : this.nap ? .34 : 0 : A === 'rest' ? .22 : 0), hz = snug ? preen ? 0 : this.nap ? -this.lean * .26 : 0 : this.love > 0 ? Math.sin(t * 7) * .25 : Math.sin(t * .47) > .8 ? .35 : 0;
      const q = Math.min(1, dt * 9); H.rotation.set(lerp(H.rotation.x, hx, q), lerp(H.rotation.y, hy, q), lerp(H.rotation.z, hz, q)); H.position.set(0, .036 - pf * .008, .078 - pf * .01 + (this.love > 0 && !snug ? Math.sin(t * 11) * .006 : 0));
      P.wings.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, fly ? s * 1.1 : 0, fly ? s * (.3 + Math.sin(t * 46) * 1) : 0); g.scale.z = fly ? 1.2 : 1; });
      P.tail.rotation.x = fly ? 0 : this.edge ? -.12 : -tl - .12 + Math.sin(t * 2.6) * .015; // 尾巴不插進地板
      P.legs.forEach((l, i) => { l.rotation.x = -tl + (step ? Math.sin(w / 2 + i * Math.PI) * .5 : fly ? 1.2 : 0); l.scale.y = .82 - pf * .23; });
    } else {
      const fly = A === 'air', w = t * 13, peck = A === 'peck' || A === 'eat' ? Math.max(0, Math.sin(t * 3.1) * 1.6 - .5) : 0; this.puff = lerp(this.puff, A === 'rest' || this.love > 0 ? 1 : 0, Math.min(1, dt * 3)); const pf = this.puff, bob = step ? (Math.sin(w) > 0 ? Math.sin(w) : Math.sin(w) * .3) : 0;
      this.body.position.y = lerp(.115, .072, pf); this.body.rotation.x = peck * .55 + (fly ? -.35 : 0); this.body.scale.set(1 + pf * .16 + Math.sin(t * 2) * .008, 1 + pf * .1, 1 + pf * .02); this.body.rotation.z = step ? Math.sin(w / 2) * .07 : 0;
      P.neck.position.set(0, .045 - pf * .022, .07 + bob * .017 + peck * .02); P.neck.rotation.x = peck * .85 + (fly ? .5 : 0); P.head.rotation.set(peck * .3, step || peck || pf > .5 ? 0 : Math.round(Math.sin(t * .8) * 1.6) * .42, this.love > 0 ? Math.sin(t * 7) * .22 : 0);
      P.wings.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.set(0, fly ? s * 1.05 : 0, fly ? s * (.35 + Math.sin(t * 34) * .95) : -s * pf * .04); g.scale.z = fly ? 1.25 : 1; }); P.legs.forEach((l, i) => { l.rotation.x = step ? Math.sin(w / 2 + i * Math.PI) * .6 : fly ? 1.1 : 0; l.scale.y = 1 - pf * .7; });
    }
    const o = this.w.origin(this.d.room); this.root.position.set(o.x + this.pos.x, o.y + this.pos.y, o.z + this.pos.z); this.root.rotation.y = this.yaw; const under = this.air ? Math.min(this.air.a.y, this.air.b.y) : this.pos.y; this.blob.position.set(o.x + this.pos.x, o.y + under + .012, o.z + this.pos.z); this.blob.rotation.z = this.yaw; this.blob.material.opacity = this.air ? .35 : .9;
  }
  get lazy() { return this.act === 'sleep' || this.act === 'rest' || this.act === 'loaf' || this.act === 'sit' || this.act === 'snug'; }
}
