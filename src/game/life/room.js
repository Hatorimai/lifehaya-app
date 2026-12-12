// ホームの部屋。主人公が部屋の中を歩き、仕事・料理・食事・ひと休みをする。
// 家族が増えると人が増え、お金と暮らしの水準で家具が増える。年をとると髪が白くなる。
import * as THREE from './three/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const { PI, sin, cos, atan2, hypot, min, max } = Math;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
function box(w, h, d, m, r = 0.03) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)), m);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// ── 手描きの模様（画像ファイルを使わず canvas で作る）──
function canvasTex(w, h, draw, repeat = [1, 1]) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat);
  tex.anisotropy = 4;
  return tex;
}
// 木の床：板の継ぎ目と木目
const woodTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const shade = 236 + ((r * 37) % 5) * 4;
    g.fillStyle = `rgb(${shade},${shade - 6},${shade - 14})`; g.fillRect(0, r * rh, w, rh - 2);
    g.fillStyle = 'rgba(120,90,60,0.35)'; g.fillRect(0, r * rh + rh - 2, w, 2);
    const off = ((r * 97) % 4) * 64; g.fillRect(off, r * rh, 2, rh);
    g.strokeStyle = 'rgba(150,110,70,0.10)';
    for (let k = 0; k < 3; k++) { g.beginPath(); const y = r * rh + 5 + k * 9; g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1); g.stroke(); }
  }
}, [2, 2]);
// 床に落ちる窓の光
const glowTex = () => canvasTex(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
  grd.addColorStop(0, 'rgba(255,244,214,0.9)'); grd.addColorStop(1, 'rgba(255,244,214,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
});
// 部屋の下の、ふわっとした影
const shadowTex = () => canvasTex(128, 128, (g, w, h) => {
  const grd = g.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w / 2);
  grd.addColorStop(0, 'rgba(60,40,20,0.35)'); grd.addColorStop(1, 'rgba(60,40,20,0)');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
});

// ── 家具 ─────────────────────────────
const F = {
  bed() {
    const g = new THREE.Group();
    g.add(at(box(0.8, 0.22, 1.3, mat(0x9a7350)), 0, 0.11, 0));
    g.add(at(box(0.74, 0.12, 1.22, mat(0xf6f1e8)), 0, 0.28, 0));
    g.add(at(box(0.76, 0.1, 0.8, mat(0x7fa7c9)), 0, 0.33, 0.22));
    g.add(at(box(0.5, 0.1, 0.24, mat(0xffffff)), 0, 0.37, -0.45));
    g.add(at(box(0.8, 0.5, 0.08, mat(0x9a7350)), 0, 0.25, -0.65));
    return g;
  },
  desk() {
    const g = new THREE.Group();
    g.add(at(box(0.9, 0.05, 0.45, mat(0xc9a57a)), 0, 0.5, 0));
    for (const x of [-0.4, 0.4]) g.add(at(box(0.05, 0.5, 0.4, mat(0xb08a60)), x, 0.25, 0));
    const lap = new THREE.Group();
    lap.add(at(box(0.32, 0.02, 0.22, mat(0x55606e)), 0, 0.535, 0.02));
    const scr = at(box(0.32, 0.22, 0.02, mat(0x55606e)), 0, 0.65, -0.09);
    scr.rotation.x = -0.15; lap.add(scr);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshBasicMaterial({ color: 0xbfe6ff }));
    glow.position.set(0, 0.65, -0.078); glow.rotation.x = -0.15; lap.add(glow);
    g.add(lap);
    g.add(at(box(0.08, 0.1, 0.08, mat(0xe9785b)), -0.32, 0.58, -0.05));
    return g;
  },
  chair() {
    const g = new THREE.Group();
    g.add(at(box(0.34, 0.05, 0.34, mat(0x3f8f8a)), 0, 0.3, 0));
    g.add(at(box(0.34, 0.34, 0.05, mat(0x3f8f8a)), 0, 0.5, 0.17));
    g.add(at(box(0.05, 0.3, 0.05, mat(0x55606e)), 0, 0.15, 0));
    return g;
  },
  kitchen() {
    const g = new THREE.Group();
    g.add(at(box(0.5, 0.6, 1.0, mat(0xf4ede2)), 0, 0.3, 0));
    g.add(at(box(0.52, 0.04, 1.02, mat(0x8a95a3)), 0, 0.62, 0));
    g.add(at(box(0.2, 0.03, 0.2, mat(0x3b3026)), 0.05, 0.65, 0.25));
    g.add(at(box(0.16, 0.08, 0.16, mat(0xc4553d)), 0.05, 0.7, 0.25));
    g.add(at(box(0.3, 0.9, 0.4, mat(0xe6e9ec)), 0, 0.45, -0.75));
    return g;
  },
  table() {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20), mat(0xc9a57a));
    top.position.y = 0.46; top.castShadow = top.receiveShadow = true; g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.46, 8), mat(0x8a6040));
    leg.position.y = 0.23; g.add(leg);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.07, 10), mat(0xffffff));
    cup.position.set(0.1, 0.52, 0); g.add(cup);
    return g;
  },
  stool() {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), mat(0x3f8f8a));
    s.position.y = 0.3; s.castShadow = true; g.add(s);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), mat(0x8a6040)); l.position.y = 0.15; g.add(l);
    return g;
  },
  sofa(color = 0xe9a15b) {
    const g = new THREE.Group();
    g.add(at(box(1.0, 0.22, 0.48, mat(color)), 0, 0.2, 0));
    g.add(at(box(1.0, 0.36, 0.14, mat(color)), 0, 0.36, 0.2));
    for (const x of [-0.5, 0.5]) g.add(at(box(0.12, 0.3, 0.48, mat(color)), x, 0.24, 0));
    return g;
  },
  tv() {
    const g = new THREE.Group();
    g.add(at(box(0.8, 0.3, 0.3, mat(0x8a6040)), 0, 0.15, 0));
    g.add(at(box(0.7, 0.42, 0.04, mat(0x2a2f36)), 0, 0.53, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.36), new THREE.MeshBasicMaterial({ color: 0x6fb8d6 }));
    scr.position.set(0, 0.53, 0.022); g.add(scr); g.userData.screen = scr;
    return g;
  },
  plant(s = 1) {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.22, 10), mat(0xc9805b));
    pot.position.y = 0.11; pot.castShadow = true; g.add(pot);
    for (let i = 0; i < 4; i++) {
      const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), mat(0x5fae5a, { flatShading: true }));
      l.position.set(cos(i * 1.6) * 0.07, 0.32 + i * 0.07, sin(i * 1.6) * 0.07); l.castShadow = true; g.add(l);
    }
    g.scale.setScalar(s);
    return g;
  },
  rug(color = 0xd7c4e8) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.015, 32), mat(color));
    m.scale.z = 0.7; m.position.y = 0.008; m.receiveShadow = true;
    return m;
  },
  shelf() {
    const g = new THREE.Group();
    g.add(at(box(0.7, 1.1, 0.28, mat(0xb08a60)), 0, 0.55, 0));
    const cols = [0xc4553d, 0x3f8f8a, 0xe9a15b, 0x5b7fa6, 0xf3e6cf];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
      const b = at(box(0.09, 0.2 + (i % 2) * 0.04, 0.2, mat(cols[(i + r) % 5]), 0.01), -0.24 + i * 0.12, 0.2 + r * 0.33, 0.04);
      g.add(b);
    }
    return g;
  },
  art(color = 0x5b7fa6) {
    const g = new THREE.Group();
    g.add(at(box(0.5, 0.38, 0.03, mat(0xf3e6cf)), 0, 0, 0));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), mat(color));
    p.position.z = 0.017; g.add(p);
    return g;
  },
  lamp() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.0, 6), mat(0x55606e)); pole.position.y = 0.5; g.add(pole);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 14, 1, true), mat(0xfff1d0, { emissive: 0xffe2a8, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
    shade.position.y = 1.02; g.add(shade);
    return g;
  },
  piano() {
    const g = new THREE.Group();
    g.add(at(box(0.9, 0.75, 0.36, mat(0x2a2f36), 0.04), 0, 0.375, 0));
    g.add(at(box(0.86, 0.03, 0.14, mat(0xffffff)), 0, 0.58, 0.22));
    return g;
  },
};

// ── 人 ───────────────────────────────
function person({ shirt = 0x3f8f8a, pants = 0x3b4a5e, skin = 0xf2cfae, hair = 0x3b2a20, scale = 1 } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const mShirt = mat(shirt), mPants = mat(pants), mSkin = mat(skin), mHair = mat(hair);
  const legs = [];
  for (const x of [-0.055, 0.055]) {
    const hip = new THREE.Group(); hip.position.set(x, 0.3, 0);
    const leg = box(0.085, 0.3, 0.09, mPants, 0.03); leg.position.y = -0.15; hip.add(leg);
    body.add(hip); legs.push(hip);
  }
  const torso = box(0.24, 0.3, 0.15, mShirt, 0.06); torso.position.y = 0.45; body.add(torso);
  const arms = [];
  for (const x of [-0.15, 0.15]) {
    const sh = new THREE.Group(); sh.position.set(x, 0.57, 0);
    const arm = box(0.07, 0.26, 0.08, mShirt, 0.03); arm.position.y = -0.12; sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mSkin); hand.position.y = -0.26; sh.add(hand);
    body.add(sh); arms.push(sh);
  }
  const head = new THREE.Group(); head.position.y = 0.72; body.add(head);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), mSkin); face.castShadow = true; head.add(face);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.128, 16, 10, 0, PI * 2, 0, PI * 0.55), mHair);
  cap.rotation.x = -0.35; cap.position.z = -0.01; head.add(cap);
  const eyes = [];
  for (const x of [-0.045, 0.045]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), mat(0x2a2320, { roughness: 0.3 })); eye.position.set(x, 0.0, 0.108); head.add(eye); eyes.push(eye);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); hi.position.set(x + 0.006, 0.007, 0.124); head.add(hi);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), mat(0xf0a49a, { roughness: 1 })); cheek.scale.set(1, 0.6, 0.3); cheek.position.set(x * 1.75, -0.04, 0.098); head.add(cheek);
  }
  // 前髪
  const fringe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 8, 0, PI * 2, 0, PI * 0.32), mHair);
  fringe.rotation.x = 0.55; fringe.position.set(0, 0.01, 0.012); head.add(fringe);
  // 靴
  for (const hip of legs) { const shoe = box(0.095, 0.05, 0.14, mat(0x3a2f28), 0.02); shoe.position.set(0, -0.29, 0.025); hip.add(shoe); }
  g.scale.setScalar(scale);
  g.userData = { body, legs, arms, head, eyes, mShirt, mHair, mPants };
  return g;
}

// 歩いて、場所に着いたら決まった格好でしばらく過ごす。
class Actor {
  constructor(obj, pick) { this.obj = obj; this.pick = pick; this.spot = null; this.state = 'idle'; this.t = 0; this.wait = 0.5; }
  update(dt, now) {
    const u = this.obj.userData;
    this.t += dt;
    if (this.state === 'idle' && this.t > this.wait) {
      this.spot = this.pick(this.spot);
      this.state = 'walk'; this.t = 0;
      this.pose('stand');
    }
    if (this.state === 'walk') {
      const p = this.obj.position, [tx, tz] = this.spot.at;
      const dx = tx - p.x, dz = tz - p.z, d = hypot(dx, dz);
      const sp = 0.55 * dt;
      if (d < 0.03) {
        p.set(tx, 0, tz);
        this.state = 'do'; this.t = 0; this.wait = this.spot.time * (0.7 + Math.random() * 0.6);
        this.obj.rotation.y = this.spot.face;
        this.pose(this.spot.pose);
      } else {
        p.x += dx / d * min(sp, d); p.z += dz / d * min(sp, d);
        const want = atan2(dx, dz);
        let da = want - this.obj.rotation.y; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
        this.obj.rotation.y += da * min(1, dt * 10);
        const k = sin(now * 9);
        u.legs[0].rotation.x = k * 0.6; u.legs[1].rotation.x = -k * 0.6;
        u.arms[0].rotation.x = -k * 0.5; u.arms[1].rotation.x = k * 0.5;
        u.body.position.y = Math.abs(sin(now * 9)) * 0.015;
      }
    } else if (this.state === 'do') {
      const k = now * 6;
      if (this.spot.pose === 'type') { u.arms[0].rotation.x = -1.1 + sin(k * 2) * 0.12; u.arms[1].rotation.x = -1.1 - sin(k * 2) * 0.12; }
      else if (this.spot.pose === 'cook') { u.arms[1].rotation.x = -1.0 + sin(k) * 0.3; }
      else if (this.spot.pose === 'eat') { u.arms[1].rotation.x = -1.2 + Math.max(0, sin(k * 0.5)) * 0.8; }
      else if (this.spot.pose === 'water') { u.arms[0].rotation.x = -1.0; u.arms[0].rotation.z = sin(k * 0.4) * 0.1; }
      else if (this.spot.pose === 'exercise') {
        const j = Math.abs(sin(now * 4));
        u.arms[0].rotation.z = -0.3 - j * 2.4; u.arms[1].rotation.z = 0.3 + j * 2.4;
        u.legs[0].rotation.z = -j * 0.25; u.legs[1].rotation.z = j * 0.25;
        u.body.position.y = j * 0.06;
      }
      else if (this.spot.pose === 'sleep') { u.body.position.y = 0.38 + sin(now * 1.5) * 0.006; }
      else if (this.spot.pose === 'sit') { u.head.rotation.y = sin(now * 0.5) * 0.3; }
      if (this.t > this.wait) { this.state = 'idle'; this.t = 0; this.wait = 0.2; this.pose('stand'); }
    }
  }
  pose(kind) {
    const u = this.obj.userData;
    u.body.rotation.set(0, 0, 0); u.body.position.set(0, 0, 0); u.head.rotation.set(0, 0, 0);
    for (const a of [...u.legs, ...u.arms]) a.rotation.set(0, 0, 0);
    if (kind === 'sit' || kind === 'type' || kind === 'eat') {
      u.body.position.y = 0.04; u.body.position.z = 0.05;
      for (const l of u.legs) l.rotation.x = -PI / 2;
      if (kind === 'sit') for (const a of u.arms) a.rotation.x = -0.4;
    } else if (kind === 'sleep') {
      u.body.rotation.x = -PI / 2; u.body.position.y = 0.38; u.body.position.z = 0.35;
    }
  }
  label() { return this.state === 'walk' || !this.spot ? null : this.spot.label; }
}

// ── 部屋 ──────────────────────────────
export function buildRoom(sky) {
  const scene = new THREE.Scene();
  scene.background = sky;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc8b49a, 1.5));
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.0);
  sun.position.set(2.5, 5, 3.5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 15 });
  sun.shadow.bias = -0.0015;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbcd6ff, 0.45); fill.position.set(-4, 3, 2); scene.add(fill);
  const lampLight = new THREE.PointLight(0xffd9a0, 0, 4); lampLight.position.set(-1.3, 1.2, -0.1); scene.add(lampLight);

  const room = new THREE.Group(); scene.add(room);
  const S = 1.6;   // 部屋の半分の幅
  const floorMat = mat(0xe8d6bb), wallMat = mat(0xf6efe4), wallMat2 = mat(0xefe4d3);
  const wood = woodTex();
  if (wood) { floorMat.map = wood; floorMat.needsUpdate = true; }
  room.add(at(box(S * 2, 0.16, S * 2, floorMat, 0.02), 0, -0.08, 0));
  // 幅木（壁と床の境目）
  const trim = mat(0xd9c6a8);
  room.add(at(box(S * 2, 0.08, 0.03, trim, 0.01), 0, 0.04, -S + 0.015));
  room.add(at(box(0.03, 0.08, S * 2, trim, 0.01), -S + 0.015, 0.04, 0));
  // 窓から床へ落ちる光
  const gt = glowTex();
  if (gt) {
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
    glow.rotation.x = -PI / 2; glow.position.set(0.45, 0.005, -0.75); room.add(glow);
    room.userData.glow = glow;
  }
  // 部屋の下の影（宙に浮いたジオラマに見せる）
  const st = shadowTex();
  if (st) {
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
    blob.rotation.x = -PI / 2; blob.position.y = -0.7; scene.add(blob);
  }
  // 光の中を舞うほこり
  const dustGeo = new THREE.BufferGeometry(), N = 40, dp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { dp[i * 3] = -0.2 + Math.random() * 1.3; dp[i * 3 + 1] = 0.2 + Math.random() * 1.4; dp[i * 3 + 2] = -1.4 + Math.random() * 1.2; }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff6dc, size: 0.025, transparent: true, opacity: 0.7, depthWrite: false }));
  room.add(dust);
  const base = at(box(S * 2 + 0.02, 0.5, S * 2 + 0.02, mat(0xb9a07e), 0.02), 0, -0.41, 0); room.add(base);
  const backWall = at(box(S * 2, 1.9, 0.12, wallMat, 0.02), 0, 0.95, -S - 0.06); room.add(backWall);
  const leftWall = at(box(0.12, 1.9, S * 2 + 0.12, wallMat2, 0.02), -S - 0.06, 0.95, -0.06); room.add(leftWall);
  // 窓（空の色が見える）
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshBasicMaterial({ color: 0xbfe3f2 }));
  winGlass.position.set(0.25, 1.25, -S + 0.005); room.add(winGlass);
  const frameM = mat(0xffffff);
  for (const [w, h, x, y] of [[1.0, 0.06, 0.25, 1.56], [1.0, 0.06, 0.25, 0.94], [0.06, 0.66, -0.22, 1.25], [0.06, 0.66, 0.72, 1.25], [0.04, 0.6, 0.25, 1.25]]) room.add(at(box(w, h, 0.05, frameM, 0.01), x, y, -S + 0.02));
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  cloud.scale.set(1.8, 0.8, 0.2); cloud.position.set(0.05, 1.33, -S + 0.01); room.add(cloud);

  // 家具（段ごとに増える）
  const sets = [];
  const add = (tier, obj, x, z, ry = 0, y = 0) => { obj.position.set(x, y, z); obj.rotation.y = ry; obj.visible = false; obj.userData.tier = tier; room.add(obj); sets.push(obj); return obj; };
  add(0, F.bed(), -1.05, -0.85);
  add(0, F.desk(), 0.25, -1.3);
  add(0, F.chair(), 0.25, -0.82, PI);
  add(0, F.kitchen(), -1.3, 0.75);
  add(0, F.table(), -0.45, 1.0);
  add(0, F.stool(), -0.45, 0.58);
  add(0, F.plant(0.8), 1.35, -1.35);
  add(1, F.rug(), 1.0, 0.25);
  add(1, F.sofa(), 1.05, 0.95, PI);
  add(1, F.tv(), 1.05, -0.45);
  add(1, F.art(0x5b7fa6), -S + 0.02, 1.3, PI / 2, 1.2);
  add(2, F.shelf(), -0.45, -1.42);
  add(2, F.lamp(), -1.38, -0.15);
  add(2, F.plant(1.1), 1.45, 1.4);
  add(2, F.stool(), -0.05, 1.3);
  add(3, F.piano(), 1.38, -0.95, -PI / 2);
  add(3, F.art(0xe9785b), 1.0, 1.35, 0, 1.25).visible = false;
  sets[sets.length - 1].position.set(-0.6, 1.35, -S + 0.03);

  // 過ごす場所。at は立つ場所、face は向き。
  const SPOTS = {
    desk: { at: [0.25, -0.82], face: PI, pose: 'type', time: 6, label: '仕事中' },
    read: { at: [0.25, -0.82], face: PI, pose: 'type', time: 5, label: '調べもの中' },
    bed: { at: [-1.05, -1.2], face: 0, pose: 'sleep', time: 5, label: 'ひと休み' },
    cook: { at: [-0.92, 0.75], face: -PI / 2, pose: 'cook', time: 4, label: '料理中' },
    eat: { at: [-0.45, 0.58], face: 0, pose: 'eat', time: 4, label: 'ごはん' },
    eat2: { at: [-0.05, 1.3], face: -PI / 2 - 0.5, pose: 'eat', time: 4, label: 'ごはん' },
    sofa: { at: [1.05, 0.98], face: PI, pose: 'sit', time: 5, label: 'くつろぎ中', tier: 1 },
    sofa2: { at: [0.8, 0.98], face: PI, pose: 'sit', time: 5, label: 'くつろぎ中', tier: 1 },
    plant: { at: [1.1, -1.1], face: PI * 0.75, pose: 'water', time: 3, label: '水やり' },
    window: { at: [0.6, -0.95], face: PI, pose: 'stand', time: 3, label: '窓の外をながめる' },
    piano: { at: [1.05, -0.95], face: PI / 2, pose: 'type', time: 5, label: 'ピアノ', tier: 3 },
    walk: { at: [0.3, 0.3], face: 0, pose: 'stand', time: 1.5, label: null },
    study: { at: [0.25, -0.82], face: PI, pose: 'type', time: 6, label: '勉強中' },
    side: { at: [0.25, -0.82], face: PI, pose: 'type', time: 6, label: '副業中' },
    exercise: { at: [0.75, 0.15], face: 0.8, pose: 'exercise', time: 5, label: '運動中' },
    game: { at: [1.05, 0.98], face: PI, pose: 'sit', time: 6, label: 'ゲームと趣味', tier: 1 },
    family: { at: [0.8, 0.98], face: PI, pose: 'sit', time: 5, label: '家族の時間', tier: 1 },
    talk: { at: [-0.45, 0.58], face: 0, pose: 'eat', time: 4, label: '家族の時間' },
    sleep: { at: [-1.05, -1.2], face: 0, pose: 'sleep', time: 6, label: 'ねている' },
    hobby: { at: [-0.55, -0.75], face: PI / 2, pose: 'sit', time: 5, label: '趣味の時間' },
    play: { at: [0.5, 0.5], face: 0.5, pose: 'sit', time: 3, label: null },
  };

  let info = { working: true, tier: 0, age: 22, married: false, kids: [], partner: false };
  const usable = id => (SPOTS[id].tier || 0) <= info.tier;
  const choose = (list, avoid) => {
    const ok = list.filter(([id, w]) => w > 0 && usable(id) && SPOTS[id] !== avoid);
    let tot = ok.reduce((a, x) => a + x[1], 0), r = Math.random() * tot;
    for (const [id, w] of ok) { r -= w; if (r <= 0) return SPOTS[id]; }
    return SPOTS.walk;
  };
  const me = person({ shirt: 0x3f8f8a, pants: 0x3b4a5e, hair: 0x3b2a20 });
  me.position.set(0.3, 0, 0.3);
  room.add(me);
  // 振り分けた時間のとおりに過ごす（長い時間ほど選ばれやすい）。
  const hero = new Actor(me, prev => {
    const t = info.time || { sleep: 7, study: 0, side: 0, exercise: 0.5, play: 2, family: 1 };
    const fam = info.married || info.partner || info.kids.some(k => k >= 0 && k < 22);
    return choose([
      [info.working ? 'desk' : 'read', info.working ? 9 * 0.35 : 0.6],
      ['cook', 0.8], ['eat', 0.8], ['plant', 0.3], ['window', 0.3],
      ['sleep', t.sleep * 0.2], ['bed', 0.3],
      ['study', t.study], ['side', t.side], ['exercise', t.exercise * 1.5],
      ['game', t.play * 0.6], ['hobby', t.play * 0.4], ['sofa', t.play * 0.3], ['piano', t.play * 0.4],
      [fam ? 'family' : 'window', t.family * 0.6], [fam ? 'talk' : 'sofa', t.family * 0.4],
    ], prev);
  });

  const mate = person({ shirt: 0xe9785b, pants: 0x6a5a4a, hair: 0x5a3a28 });
  mate.position.set(-0.2, 0, 0.6); mate.visible = false; room.add(mate);
  const partner = new Actor(mate, prev => choose([['cook', 1.5], ['eat2', 1.5], ['sofa2', 2], ['plant', 0.8], ['window', 0.8], ['walk', 0.6]], prev));

  const kidObjs = [0x7fa7c9, 0xf0c14b, 0x8fcf7a].map((c, i) => {
    const k = person({ shirt: c, pants: 0x55606e, hair: 0x3b2a20, scale: 0.6 });
    k.position.set(0.2 + i * 0.2, 0, 0.5); k.visible = false; room.add(k);
    const spots = [{ at: [0.5 + i * 0.25, 0.2], face: 0.3, pose: 'sit', time: 3, label: null }, { at: [0.9, 0.5 - i * 0.2], face: 2, pose: 'stand', time: 2, label: null }, { at: [-0.1, 0.0 + i * 0.3], face: -1, pose: 'stand', time: 1, label: null }, { at: [0.2 + i * 0.3, 0.9], face: 1, pose: 'sit', time: 3, label: null }];
    return new Actor(k, prev => spots[(spots.indexOf(prev) + 1 + Math.floor(Math.random() * 3)) % spots.length]);
  });

  function update(next) {
    info = next;
    for (const o of sets) o.visible = o.userData.tier <= info.tier;
    // 持ち家は床が木に、ゆとりのある暮らしは壁が明るく
    floorMat.color.set(info.owned ? 0xc9a57a : 0xe8d6bb);
    wallMat.color.set(info.tier >= 2 ? 0xfaf3e6 : 0xf6efe4);
    // 年齢：髪が白くなる。働いている間はスーツ
    const a = info.age;
    const hair = a >= 70 ? 0xe8e4de : a >= 55 ? 0x9a948c : 0x3b2a20;
    me.userData.mHair.color.set(hair);
    me.userData.mShirt.color.set(info.working ? 0x37475e : 0x3f8f8a);
    me.userData.mPants.color.set(info.working ? 0x2b3442 : 0x6a5a4a);
    mate.userData.mHair.color.set(a >= 70 ? 0xe8e4de : a >= 55 ? 0xa09088 : 0x5a3a28);
    mate.visible = !!(info.married || info.partner);
    kidObjs.forEach((k, i) => {
      const age = info.kids[i];
      const show = age != null && age >= 0 && age < 22;
      k.obj.visible = show;
      if (show) k.obj.scale.setScalar(age < 6 ? 0.5 : age < 13 ? 0.65 : 0.85);
    });
  }

  let lastNow = 0;
  function tick(now, skyColor) {
    const t = now / 1000, dt = Math.min(0.1, t - (lastNow || t));
    lastNow = t;
    hero.update(dt, t);
    if (mate.visible) partner.update(dt, t);
    for (const k of kidObjs) if (k.obj.visible) k.update(dt, t);
    winGlass.material.color.copy(skyColor);
    cloud.position.x = 0.25 + sin(t * 0.15) * 0.3;
    const pos = dust.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + dt * 0.04; if (y > 1.7) y = 0.2;
      pos.setY(i, y); pos.setX(i, pos.getX(i) + sin(t * 0.5 + i) * dt * 0.02);
    }
    pos.needsUpdate = true;
    // まばたき
    const blink = (t % 3.7) < 0.12 ? 0.15 : 1;
    for (const p of [me, mate, ...kidObjs.map(k => k.obj)]) for (const e of p.userData.eyes || []) e.scale.y = blink;
    lampLight.intensity = info.tier >= 2 ? 0.6 : 0;
    const tv = sets.find(o => o.userData.screen);
    if (tv) tv.userData.screen.material.color.setHSL(0.55 + sin(t * 0.7) * 0.05, 0.5, 0.6 + sin(t * 2.3) * 0.05);
  }

  // ── 部屋の外の場面（職場・カフェ・自分の店）──
  // 部屋と同じ大きさの台に、場面ごとの家具と人を置く。見せるときは部屋を隠す。
  const places = {};
  function placeBase(floorColor, wallColor) {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    g.add(at(box(S * 2, 0.16, S * 2, mat(floorColor), 0.02), 0, -0.08, 0));
    g.add(at(box(S * 2 + 0.02, 0.5, S * 2 + 0.02, mat(0xb9a07e), 0.02), 0, -0.41, 0));
    g.add(at(box(S * 2, 1.9, 0.12, mat(wallColor), 0.02), 0, 0.95, -S - 0.06));
    g.add(at(box(0.12, 1.9, S * 2 + 0.12, mat(wallColor), 0.02), -S - 0.06, 0.95, -0.06));
    return g;
  }
  // 座って手を動かす人（主人公は me と同じ色、ほかの人は色を変える）
  function worker(g, x, z, face, shirt, isMe = false) {
    const p = person({ shirt, pants: 0x3b4a5e, hair: isMe ? 0x3b2a20 : [0x2a2320, 0x6a4a30, 0x1f1a18][Math.floor(Math.abs(x * 7)) % 3] });
    p.position.set(x, 0, z); p.rotation.y = face;
    p.userData.legs.forEach(l => { l.rotation.x = -PI / 2; });
    p.userData.body.position.y -= 0.18;
    g.add(p);
    return p;
  }
  {
    const g = placeBase(0xd8dde3, 0xeef1f4); places.office = g;
    const people = [];
    for (const [x, z, me2] of [[-0.7, -0.6, false], [0.5, -0.6, true], [-0.7, 0.6, false], [0.5, 0.6, false]]) {
      g.add(at(F.desk(), x, 0, z - 0.42));
      g.add(at(F.chair(), x, 0, z, PI));
      people.push(worker(g, x, z, PI, me2 ? 0x37475e : [0x8a6a9a, 0x5b8a7a, 0xb07050][people.length % 3], me2));
    }
    g.add(at(F.plant(1.1), 1.35, 0, -1.35)); g.add(at(F.shelf(), -1.3, 0, -1.42));
    g.userData = { people, label: '職場で仕事中' };
  }
  {
    const g = placeBase(0xc9a57a, 0xf3e3cf); places.cafe = g;
    g.add(at(box(1.6, 0.9, 0.4, mat(0x7a5236), 0.04), -0.4, 0.45, -1.25));
    g.add(at(box(1.6, 0.05, 0.45, mat(0xe8d8c0), 0.02), -0.4, 0.92, -1.25));
    const people = [];
    for (const [x, z, me2] of [[0.7, 0.2, true], [-0.6, 0.5, false], [0.6, 1.1, false]]) {
      g.add(at(F.table(), x, 0, z - 0.38));
      g.add(at(F.stool(), x, 0, z));
      people.push(worker(g, x, z, PI, me2 ? 0x3f8f8a : [0xc4553d, 0x5b7fa6][people.length % 2], me2));
    }
    g.add(at(F.plant(1.0), 1.35, 0, -1.35)); g.add(at(F.lamp(), -1.38, 0, 0.6));
    g.userData = { people, label: 'カフェで勉強・副業' };
  }
  {
    const g = placeBase(0xe8d6bb, 0xf6efe4); places.shop = g;
    for (const x of [-1.0, -0.2]) g.add(at(F.shelf(), x, 0, -1.42));
    g.add(at(box(1.0, 0.85, 0.45, mat(0x3f8f8a), 0.04), 0.7, 0.42, -0.2));
    const people = [worker(g, 0.7, -0.62, 0, 0xe9a15b, true)];
    const guest = person({ shirt: 0x5b7fa6, pants: 0x3b4a5e }); guest.position.set(0.2, 0, 0.8); guest.rotation.y = PI * 0.8; g.add(guest);
    g.add(at(F.plant(1.1), 1.35, 0, 1.35));
    g.userData = { people, label: '自分の店で働く', guest };
  }
  let place = null;
  function setPlace(kind) {
    place = places[kind] ? kind : null;
    room.visible = !place;
    for (const [k, g] of Object.entries(places)) g.visible = k === place;
  }
  function tickPlace(t) {
    if (!place) return;
    const g = places[place];
    g.userData.people.forEach((p, i) => {
      const k = sin(t * 9 + i * 1.7);
      p.userData.arms.forEach((a, j) => { a.rotation.x = -1.2 + (j ? k : -k) * 0.12; });
      p.userData.head.rotation.x = 0.15 + sin(t * 0.8 + i) * 0.05;
    });
    if (g.userData.guest) g.userData.guest.position.x = 0.2 + sin(t * 0.4) * 0.5;
  }

  return { scene, update, tick: (now, sky) => { tick(now, sky); tickPlace(now / 1000); }, setPlace, activity: () => (place ? places[place].userData.label : hero.label()) };
}
