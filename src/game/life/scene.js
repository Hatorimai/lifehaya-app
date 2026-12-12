// ホームの 3D：部屋（room.js）を描き、年齢で窓の空が朝から夕方へ変わる。
import * as THREE from './three/three.module.min.js';
import { buildRoom } from './room.js';

// opts.transparent: 背景を透かして、外側（CSS のグラデーション）を見せる。
export function createScene(canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: !!opts.transparent });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // 映画のような色の出方（明るいところが白飛びしにくい）
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const sky = new THREE.Color(0xcfe8f5);
  const room = buildRoom(sky);
  if (opts.transparent) { room.scene.background = null; renderer.setClearColor(0x000000, 0); }
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  const t0 = performance.now();

  // 22 歳は朝、50 歳は昼、70 歳を過ぎると夕方。
  function setAge(age) {
    const k = Math.max(0, Math.min(1, (age - 22) / 58));
    const stops = [[0, 0xcfe8f5], [0.45, 0xb8e0f5], [0.7, 0xf3e6cc], [0.88, 0xf4c49c], [1, 0xc9aecb]];
    let i = 0;
    while (i < stops.length - 2 && k > stops[i + 1][0]) i++;
    const [k0, c0] = stops[i], [k1, c1] = stops[i + 1];
    sky.copy(new THREE.Color(c0).lerp(new THREE.Color(c1), Math.min(1, (k - k0) / (k1 - k0))));
  }

  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    const v = aspect < 1 ? 2.4 : 2.2;
    const hH = aspect > 1 ? v : v / aspect, hW = hH * aspect;
    Object.assign(camera, { left: -hW, right: hW, top: hH * (aspect < 1 ? 1.26 : 1.1), bottom: -hH * (aspect < 1 ? 0.74 : 0.9) });
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    const t = (now - t0) / 1000;
    // 最初の 1.2 秒は少し寄ってから引く（開いたときの手応え）
    const intro = Math.max(0, 1 - t / 1.2), ease = intro * intro;
    camera.zoom = 1 + ease * 0.35; camera.updateProjectionMatrix();
    camera.position.set(6 + Math.sin(t * 0.1) * 0.4, 6.2, 6 - Math.sin(t * 0.1) * 0.4);
    camera.lookAt(0, 0.55, 0);
    room.tick(now, sky);
    renderer.render(room.scene, camera);
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  requestAnimationFrame(frame);
  return { setAge, resize, setLife: room.update, setPlace: room.setPlace, activity: room.activity, snapshot: () => canvas.toDataURL('image/png') };
}
