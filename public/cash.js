/* Chip-in stage: the DuitNow QR as a glossy card that turns toward you, with notes and coins circling it.
   The QR face stays flat-lit (toneMapped off) and tilts at most ~18°, so it still scans off the screen. */
import * as THREE from "./vendor/three.module.min.js";

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

function radialTexture(stops, size = 256) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d"), grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grd.addColorStop(o, col);
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function cardTexture(qr, renderer) {
  const W = 1024, H = 1312, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const ink = css("--ink"), paper = css("--paper"), muted = css("--muted");
  rr(g, 0, 0, W, H, 64); g.fillStyle = paper; g.fill();
  g.imageSmoothingEnabled = false;
  g.drawImage(qr, 52, 52, 920, 920);
  g.setLineDash([10, 10]); g.strokeStyle = ink; g.lineWidth = 2;
  g.beginPath(); g.moveTo(64, 1010); g.lineTo(W - 64, 1010); g.stroke(); g.setLineDash([]);
  g.fillStyle = ink; g.textBaseline = "alphabetic";
  g.font = '300 64px "Inter Tight"'; g.letterSpacing = "-2px";
  g.fillText("KYLE", 64, 1102);
  g.font = '400 30px "Inter Tight"'; g.letterSpacing = "1px"; g.fillStyle = muted;
  g.fillText("BIRTHDAY KITTY · DUITNOW QR", 64, 1152);
  g.fillStyle = ink; g.font = '400 132px "Instrument Serif"'; g.letterSpacing = "0px"; g.textAlign = "right";
  g.fillText("RM20", W - 64, 1250);
  g.textAlign = "left"; g.font = '400 26px "Inter Tight"'; g.letterSpacing = "1px"; g.fillStyle = muted;
  g.fillText("SCAN TO CHIP IN", 64, 1238);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return { tex: t, aspect: H / W };
}

function noteTexture(renderer) {
  const W = 1024, H = 488, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), bg = css("--note"), ink = css("--note-ink");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = ink; g.globalAlpha = .16; g.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(700, 244, 40 + i * 14, 18 + i * 8, i * .06, 0, Math.PI * 2); g.stroke(); }
  for (let x = 0; x < W; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40 * Math.sin(x / 60), H); g.stroke(); }
  g.globalAlpha = 1; g.lineWidth = 4; g.strokeRect(22, 22, W - 44, H - 44); g.lineWidth = 1.5; g.strokeRect(36, 36, W - 72, H - 72);
  g.beginPath(); g.arc(220, 244, 120, 0, Math.PI * 2); g.fillStyle = bg; g.fill(); g.lineWidth = 3; g.stroke();
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = '400 190px "Instrument Serif"'; g.fillText("7", 220, 254);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.font = '400 30px "Inter Tight"'; g.letterSpacing = "3px"; g.fillText("LEVEL 7 · BIRTHDAY NOTE", 380, 100);
  g.font = '300 26px "Inter Tight"'; g.letterSpacing = "1px"; g.fillText("Good for one night of karaoke", 380, 410);
  g.textAlign = "right"; g.font = '400 230px "Instrument Serif"'; g.letterSpacing = "0px"; g.fillText("20", W - 70, 330);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function coinTexture() {
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S;
  const g = c.getContext("2d"), gold = new THREE.Color(css("--gold"));
  g.fillStyle = "#" + gold.getHexString(); g.fillRect(0, 0, S, S);
  g.strokeStyle = "#" + gold.clone().multiplyScalar(.55).getHexString(); g.fillStyle = g.strokeStyle;
  g.lineWidth = 6; g.beginPath(); g.arc(S / 2, S / 2, S * .4, 0, Math.PI * 2); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = '400 130px "Instrument Serif"'; g.fillText("7", S / 2, S / 2 + 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function mountCash(host, canvas) {
  await Promise.all([document.fonts.load('300 40px "Inter Tight"'), document.fonts.load('400 40px "Instrument Serif"')]).catch(() => {});
  const qr = await loadImg("img/qr-kyle-duitnow.png?v=2");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);

  /* dark studio with round softboxes for the reflections */
  const env = new THREE.Scene(); env.background = new THREE.Color(0x050506);
  const ball = new THREE.SphereGeometry(.5, 32, 16);
  for (const [col, w, h, p, k] of [
    [0xffffff, 5, 3.2, [-3, 4.5, 4], 3.2], [0xffffff, 1.2, 6, [6, .5, 2], 1.1], [0xffffff, 3, 1, [1.5, 5, -1], .8],
    [0xffe2a8, 4, 5, [-5, 0, -4], .7], [0xffe2a8, 4, 5, [5, 0, -4], .7], [0xffffff, 6, 3, [0, -5, 1], .3]
  ]) {
    const m = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) }));
    m.scale.set(w, h, .3); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, .02).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1f, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(-3, 4, 5); scene.add(key);

  const glowTex = radialTexture([[0, "rgba(255,255,255,1)"], [.3, "rgba(255,255,255,.35)"], [.7, "rgba(255,255,255,.05)"], [1, "rgba(255,255,255,0)"]]);
  const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xfff1d6, opacity: .09, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  haze.scale.setScalar(7.5); haze.position.set(0, .1, -2.4); scene.add(haze);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffe9c2, opacity: .5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  floor.position.set(0, -2.15, -.6); floor.scale.set(3.6, .42, 1); scene.add(floor);

  /* the QR card */
  const robot = new THREE.Group(); scene.add(robot);
  const card = new THREE.Group(); robot.add(card);
  const { tex, aspect } = cardTexture(qr, renderer);
  const CW = 2, CH = CW * aspect, R = CW * 64 / 1024;
  const shape = new THREE.Shape(); shape.moveTo(-CW / 2 + R, -CH / 2);
  shape.lineTo(CW / 2 - R, -CH / 2); shape.quadraticCurveTo(CW / 2, -CH / 2, CW / 2, -CH / 2 + R);
  shape.lineTo(CW / 2, CH / 2 - R); shape.quadraticCurveTo(CW / 2, CH / 2, CW / 2 - R, CH / 2);
  shape.lineTo(-CW / 2 + R, CH / 2); shape.quadraticCurveTo(-CW / 2, CH / 2, -CW / 2, CH / 2 - R);
  shape.lineTo(-CW / 2, -CH / 2 + R); shape.quadraticCurveTo(-CW / 2, -CH / 2, -CW / 2 + R, -CH / 2);
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 12 }),
    new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .9 })
  );
  body.position.z = -.05; card.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  face.position.z = .014; card.add(face);

  /* notes and coins on a ring around the card, behind it (notes) and in front at the edges (coins) */
  const noteTex = noteTexture(renderer);
  const noteGeo = new THREE.PlaneGeometry(1.5, 1.5 * 488 / 1024, 24, 1);
  const pos = noteGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) / .75; pos.setZ(i, -.1 * x * x); }
  noteGeo.computeVertexNormals();
  const noteMat = new THREE.MeshStandardMaterial({ map: noteTex, side: THREE.DoubleSide, roughness: .75, metalness: 0, envMapIntensity: .6 });
  const coinFace = coinTexture();
  const gold = new THREE.Color(css("--gold"));
  const coinMats = [
    new THREE.MeshPhysicalMaterial({ color: gold, metalness: .75, roughness: .34, clearcoat: .6, envMapIntensity: 1.8, emissive: gold, emissiveIntensity: .12 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: coinFace, emissiveMap: coinFace, emissive: 0xffffff, emissiveIntensity: .22, metalness: .7, roughness: .3, clearcoat: .6, envMapIntensity: 1.8 }),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: coinFace, emissiveMap: coinFace, emissive: 0xffffff, emissiveIntensity: .22, metalness: .7, roughness: .3, clearcoat: .6, envMapIntensity: 1.8 })
  ];
  const coinGeo = new THREE.CylinderGeometry(.24, .24, .05, 48); coinGeo.rotateX(Math.PI / 2);
  const ring = [];
  const NOTES = 7, COINS = 9;
  for (let i = 0; i < NOTES; i++) {
    const m = new THREE.Mesh(noteGeo, noteMat); scene.add(m);
    ring.push({ m, kind: "note", a: (i / NOTES) * Math.PI * 2, ph: i * 1.7, z: -.7 - (i % 3) * .25 });
  }
  for (let i = 0; i < COINS; i++) {
    const m = new THREE.Mesh(coinGeo, coinMats); scene.add(m);
    ring.push({ m, kind: "coin", a: ((i + .5) / COINS) * Math.PI * 2, ph: i * 2.3, z: .45 + (i % 2) * .25 });
  }

  /* layout */
  let W = 1, H = 1, rx = 2.3, ry = 1.9;
  const fitW = () => (W / H < .9 ? 3.9 : 5.6), fitH = 4.3;
  function layout() {
    W = host.clientWidth; H = host.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, Math.max(fitH / 2 / t, fitW() / 2 / t / camera.aspect));
    camera.updateProjectionMatrix();
    const narrow = W / H < .9;
    rx = narrow ? 1.6 : 2.3; ry = narrow ? 1.85 : 1.75;
    render();
  }
  new ResizeObserver(layout).observe(host);

  /* interaction */
  const target = new THREE.Vector2(), look = new THREE.Vector2();
  let lastMove = -1e9;
  host.addEventListener("pointermove", e => {
    const r = host.getBoundingClientRect();
    target.set(THREE.MathUtils.clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1.2, 1.2),
      THREE.MathUtils.clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1.2, 1.2));
    lastMove = performance.now();
  }, { passive: true });
  host.addEventListener("pointerleave", () => { lastMove = -1e9; });

  let visible = true, raf = 0, last = 0, intro = 0, t0 = performance.now();
  function render() { renderer.render(scene, camera); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60); last = now;
    const t = (now - t0) / 1000;
    if (now - lastMove > 3500) target.set(Math.sin(t * .45) * .45, Math.sin(t * .31 + 1.2) * .2);
    const k = 1 - Math.pow(.0025, dt);
    look.x += (target.x - look.x) * k; look.y += (target.y - look.y) * k;

    intro = Math.min(1, intro + dt * 1.4);
    const q = intro - 1, s = 1 + 2.4 * q * q * q + 1.4 * q * q;
    robot.scale.setScalar(Math.max(.001, s));
    const bob = Math.sin(t * 1.6) * .06;
    robot.position.y = bob;
    card.rotation.y = look.x * .32;
    card.rotation.x = look.y * .22;
    card.rotation.z = -look.x * .03 + Math.sin(t * 1.1) * .01;

    for (const it of ring) {
      const a = it.a + t * .12;
      const x = Math.cos(a) * rx + look.x * (it.kind === "coin" ? .12 : -.08);
      const y = Math.sin(a) * ry + Math.sin(t * 2 + it.ph) * .1 - look.y * .06;
      it.m.position.set(x, y + bob * .3, it.z);
      it.m.scale.setScalar(Math.max(.001, s));
      if (it.kind === "note") {
        it.m.rotation.set(Math.sin(t * 1.3 + it.ph) * .35, Math.cos(t * .9 + it.ph) * .5, a + Math.PI / 2 + Math.sin(t * 1.7 + it.ph) * .12);
      } else {
        it.m.rotation.set(Math.sin(t + it.ph) * .25, t * 1.6 + it.ph, 0);
      }
    }
    floor.scale.set(3.6 - bob * 3, .42 - bob * .4, 1);
    floor.material.opacity = .45 + (.06 - bob) * 1.2;
    render();
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; kick(); }).observe(host);
  document.addEventListener("visibilitychange", kick);

  layout();
  host.classList.add("is-3d");
  kick();
}
