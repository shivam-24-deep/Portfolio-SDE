// Stop 3: a shadow passes the door, the sensor sees it, the camera flashes and a phone gets the alert.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, FACE, rng, pbr, mat, mesh, rbox, worldUV, tube, canvasTexture, pill, smooth, mix } from "./kit.js";
import { DOOR, ROOM } from "./room.js";

const Z = ROOM.back, WX = 1.19;            // boards hang on the wall, left of the door
const T = { walk: [0.8, 0.905], cone: 0.835, seen: 0.858, send1: [0.862, 0.879], flash: 0.882, send2: [0.888, 0.925], phone: [0.893, 0.935], note: 0.934 };

export function buildAlert({ parts, room, lights }) {
  const all = new THREE.Group(); room.add(all);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 1 }), tin = new THREE.MeshStandardMaterial({ color: 0xb4bac2, roughness: 0.3, metalness: 1 });
  const plastic = mat(0x101215, 0.45), brass = mat(0xc39a4e, 0.3, 1);

  /* ---------- Circuit boards ---------- */
  const pcb = (w, h, color, seed, marks) => {
    const art = canvasTexture(512, Math.round((512 * h) / w), (g, cw, ch) => {
      const r = rng(seed); g.fillStyle = color; g.fillRect(0, 0, cw, ch);
      g.lineWidth = 4; g.strokeStyle = "rgba(255,255,255,.1)";
      for (let i = 0; i < 46; i++) { let x = r() * cw, y = r() * ch; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { const l = 20 + r() * 90; if (r() < 0.5) x += r() < 0.5 ? l : -l; else y += r() < 0.5 ? l : -l; g.lineTo(x, y); } g.stroke(); g.fillStyle = "rgba(233,190,96,.75)"; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.85)"; g.font = `600 34px ${FACE}`; marks?.(g, cw, ch);
    });
    const b = mesh(rbox(w, h, 0.004, 0.0018, 3), mat(0xffffff, 0.42, 0.1, { map: art, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: 0.3 }));
    const p = b.geometry.attributes.position, uv = b.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    return b;
  };
  const parts2 = (list, z = 0.002) => mergeGeometries(list.map(([w, h, d, x, y]) => { const g = rbox(w, h, d, 0.0008, 2); g.translate(x, y, z + d / 2); return g; }));
  const header = (n, x, y, vertical = true) => Array.from({ length: n }, (_, i) => [0.0042, 0.0042, 0.011, x + (vertical ? 0 : (i - (n - 1) / 2) * 0.0066), y + (vertical ? (i - (n - 1) / 2) * 0.0066 : 0)]);

  // Board 1: ESP32 with the motion sensor
  const one = new THREE.Group(); one.position.set(WX - 0.02, 1.92, Z + 0.012); one.scale.setScalar(1.22); all.add(one);
  const walnut = pbr("walnut", 1, { color: 0xc08a5a }); walnut.roughness = 0.6;
  one.add(mesh(worldUV(rbox(0.2, 0.3, 0.02, 0.008, 4), 3.4), walnut, 0, 0, 0));
  const b1 = pcb(0.078, 0.145, "#1a2f52", 3, (g, w, h) => g.fillText("ESP32", 40, h - 60)); b1.position.set(-0.042, -0.035, 0.019); one.add(b1);
  b1.add(mesh(parts2([[0.05, 0.042, 0.007, 0, 0.034]]), tin), mesh(parts2([...header(18, -0.034, 0), ...header(18, 0.034, 0)]), gold), mesh(parts2([[0.03, 0.03, 0.004, 0, -0.018], [0.012, 0.009, 0.004, 0.018, -0.048], [0.012, 0.009, 0.004, -0.018, -0.048], [0.05, 0.02, 0.002, 0, 0.064]]), plastic), mesh(parts2([[0.02, 0.016, 0.007, 0, -0.066]]), tin));
  const sensor = new THREE.Group(); sensor.position.set(0.048, 0.06, 0.02); one.add(sensor);
  sensor.add(pcb(0.075, 0.056, "#1d5a3a", 8));
  sensor.add(mesh(rbox(0.053, 0.053, 0.01, 0.003), mat(0xe9e6de, 0.45), 0, 0, 0.006));
  const domeGeo = new THREE.IcosahedronGeometry(0.0245, 4); { const p = domeGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, 0); }
  const domeMat = new THREE.MeshPhysicalMaterial({ color: 0xf4f1e8, roughness: 0.38, transmission: 0, clearcoat: 0.4, flatShading: true, emissive: 0xffa21f, emissiveIntensity: 0 }); domeGeo.computeVertexNormals();
  sensor.add(mesh(domeGeo, domeMat, 0, 0, 0.011));
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x301008 }), led = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 14, 10), ledMat); led.position.set(0.05, -0.05, 0.016); one.add(led);
  for (const [i, c] of [[0, 0xc23b2a], [1, 0xe0a52c], [2, 0x2b2f36]]) one.add(tube([V(0.03 + i * 0.01, 0.032, 0.022), V(0.032 + i * 0.012, -0.0, 0.04), V(0.02 + i * 0.006, -0.03, 0.038), V(-0.004, -0.03 - i * 0.0066, 0.03)], 0.0018, mat(c, 0.5)));

  // Board 2: ESP32-CAM on a small shelf
  const two = new THREE.Group(); two.position.set(WX, 1.42, Z); all.add(two);
  two.add(mesh(worldUV(rbox(0.32, 0.022, 0.15, 0.006, 4), 3.4), walnut, 0, 0, 0.078));
  for (const s of [-1, 1]) two.add(mesh(rbox(0.012, 0.09, 0.008, 0.003), brass, s * 0.11, -0.055, 0.006), mesh(rbox(0.012, 0.008, 0.11, 0.003), brass, s * 0.11, -0.015, 0.058));
  const cam = new THREE.Group(); cam.position.set(0, 0.115, 0.085); cam.scale.setScalar(1.28); cam.rotation.set(-0.06, -0.12, 0); two.add(cam);
  cam.add(pcb(0.098, 0.146, "#1a2f52", 14, (g, w, h) => g.fillText("ESP32-CAM", 150, h - 34)));
  cam.add(mesh(parts2([[0.064, 0.05, 0.008, 0, -0.03]]), tin), mesh(parts2([...header(14, -0.044, 0), ...header(14, 0.044, 0)]), gold), mesh(parts2([[0.03, 0.05, 0.0015, 0, 0.02], [0.014, 0.01, 0.004, 0.03, 0.012]]), mat(0x6e4a1c, 0.5)));
  const eye = new THREE.Group(); eye.position.set(0, 0.038, 0.002); cam.add(eye);
  eye.add(mesh(rbox(0.036, 0.036, 0.012, 0.003), plastic, 0, 0, 0.006));
  const barrel = mesh(new THREE.CylinderGeometry(0.0135, 0.015, 0.014, 40), mat(0x0b0c0e, 0.3, 0.6), 0, 0, 0.018); barrel.rotation.x = Math.PI / 2; eye.add(barrel);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 32, 14, 0, 7, 0, 0.9), new THREE.MeshPhysicalMaterial({ color: 0x05060d, roughness: 0.05, clearcoat: 1, metalness: 0.3 })); glass.rotation.x = Math.PI / 2; glass.position.z = 0.0168; eye.add(glass);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffe9b8 }), flashLed = mesh(rbox(0.013, 0.013, 0.004, 0.002), flashMat, 0.034, 0.058, 0.004, false); cam.add(flashLed);
  const glowTex = canvasTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 1, 64, 64, 64); r.addColorStop(0, "#fff"); r.addColorStop(0.2, "#a8a8a8"); r.addColorStop(0.6, "#1e1e1e"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xfff0d0, opacity: 0 })); burst.scale.setScalar(0.7); burst.position.set(0.034, 0.058, 0.03); cam.add(burst);
  // Fewer lights keep the frame rate up: the shelf light is out of view here, so it becomes the camera flash
  const flash = lights.shelfGlow, shelfAt = flash.position.clone(), flashAt = V(WX + 0.05, 1.6, Z + 0.35), shelfColor = flash.color.clone(), flashColor = new THREE.Color(0xfff1dc), shelfPower = flash.intensity;
  const asFlash = (yes) => { flash.position.copy(yes ? flashAt : shelfAt); flash.color.copy(yes ? flashColor : shelfColor); flash.distance = yes ? 5 : 2.6; };

  /* ---------- Sensor cone ---------- */
  const from = V(WX + 0.038, 1.993, Z + 0.055), to = V(DOOR.x + 0.12, 0.35, Z + 0.95), len = from.distanceTo(to);
  const coneUni = { uTime: { value: 0 }, uOn: { value: 0 }, uHit: { value: 0 } };
  const coneGeo = new THREE.CylinderGeometry(0.012, 0.52, len, 72, 1, true); coneGeo.translate(0, -len / 2, 0);
  const cone = new THREE.Mesh(coneGeo, new THREE.ShaderMaterial({
    uniforms: coneUni, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vY, vA; varying vec3 vN, vV; void main(){ vY = -position.y / ${len.toFixed(3)}; vA = atan(position.z, position.x); vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOn, uHit; varying float vY, vA; varying vec3 vN, vV;
      void main() {
        float f = clamp(abs(dot(vN, vV)) / max(length(vN) * length(vV), 1e-5), 0., 1.);
        float grow = smoothstep(uOn * 1.15, uOn * 1.15 - .15, vY);
        float wave = smoothstep(.9, 1., sin((vY * 7. - uTime * .55) * 6.2831) * .5 + .5);
        float rib = smoothstep(.93, 1., abs(sin(vA * 6.)));
        float a = (.07 + .15 * wave + .022 * rib) * (.3 + .7 * f) * pow(clamp(1. - vY, 0., 1.), .7) * grow;
        a += (1. - f) * (1. - f) * .1 * grow * (1. - vY);
        gl_FragColor = vec4(mix(vec3(1., .56, .11), vec3(1., .26, .1), uHit) * a * (1. + uHit * .8), 1.);
      }`,
  }));
  cone.position.copy(from); cone.quaternion.setFromUnitVectors(V(0, -1, 0), to.clone().sub(from).normalize()); all.add(cone);

  /* ---------- Phone ---------- */
  const phone = new THREE.Group(); all.add(phone);
  const PW = 0.33, PH = 0.68;
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const flat = (w, h, r) => { const g = new THREE.ShapeGeometry(rr(w, h, r), 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
  const shell = new THREE.ExtrudeGeometry(rr(PW - 0.012, PH - 0.012, 0.046), { depth: 0.016, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 5, curveSegments: 14 }); shell.translate(0, 0, -0.022);
  phone.add(mesh(shell, new THREE.MeshStandardMaterial({ color: 0x5b5449, roughness: 0.26, metalness: 1 }), 0, 0, 0, false));
  phone.add(mesh(rbox(0.004, 0.07, 0.01, 0.002), tin, PW / 2 + 0.001, 0.1, -0.012, false));
  const wall = canvasTexture(660, 1360, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, w * 0.3, h); s.addColorStop(0, "#0b1626"); s.addColorStop(0.55, "#152a40"); s.addColorStop(1, "#4a3413"); g.fillStyle = s; g.fillRect(0, 0, w, h);
    [["#1b3850", 960, 50, 0], ["#224257", 1060, 60, 2], ["#8a5a18", 1190, 44, 4]].forEach(([c, y, a, k]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 10) g.lineTo(x, y + Math.sin(x * 0.009 + k) * a); g.lineTo(w, h); g.fill(); });
    pill(g, w / 2 - 82, 30, 164, 44, 22, "#020305");
    g.fillStyle = "#fff4df"; g.textAlign = "center"; g.font = `600 190px ${FACE}`; g.fillText("2:14", w / 2, 300);
    pill(g, w / 2 - 110, h - 40, 220, 11, 6, "rgba(255,255,255,.75)");
  });
  const face = new THREE.Mesh(flat(PW - 0.016, PH - 0.016, 0.04), new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.14, emissive: 0xffffff, emissiveMap: wall, emissiveIntensity: 0.85, envMapIntensity: 0.5 })); face.position.z = 0.0008; phone.add(face);
  const alertArt = canvasTexture(640, 620, (g, w, h) => {
    pill(g, 0, 0, w, h, 54, "#f8f1e4");
    pill(g, 34, 34, 84, 84, 22, "#f7b32b"); g.strokeStyle = "#1c1406"; g.lineWidth = 8; g.lineCap = "round"; for (const r of [14, 27]) { g.beginPath(); g.arc(76, 84, r, -Math.PI * 0.85, -Math.PI * 0.15); g.stroke(); } g.fillStyle = "#1c1406"; g.beginPath(); g.arc(76, 87, 6, 0, 7); g.fill();
    g.textAlign = "left"; g.fillStyle = "#5e5546"; g.font = `600 36px ${FACE}`; g.fillText("Mogha Security", 140, 66); g.fillStyle = "#17130b"; g.font = `700 60px ${FACE}`; g.fillText("Motion detected", 140, 122);
    // The photo: a doorway with a figure, as a small night camera would see it
    g.save(); g.beginPath(); g.roundRect(34, 152, w - 68, h - 186, 30); g.clip();
    g.fillStyle = "#1d2422"; g.fillRect(34, 152, w, h); g.fillStyle = "#39433f"; g.fillRect(180, 170, 290, 460); g.fillStyle = "#93a099"; g.fillRect(214, 196, 222, 400);
    const l = g.createRadialGradient(330, 330, 20, 330, 360, 330); l.addColorStop(0, "rgba(230,240,230,.55)"); l.addColorStop(1, "rgba(10,14,13,.5)"); g.fillStyle = l; g.fillRect(34, 152, w, h);
    g.filter = "blur(5px)"; g.fillStyle = "#0b0f0e"; g.beginPath(); g.ellipse(338, 288, 34, 42, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(262, 640); g.quadraticCurveTo(250, 352, 318, 336); g.lineTo(358, 336); g.quadraticCurveTo(428, 352, 416, 640); g.fill(); g.filter = "none";
    const r = rng(9); for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.12)"; g.fillRect(34 + r() * w, 152 + r() * h, 3, 3); }
    g.strokeStyle = "#f7b32b"; g.lineWidth = 7; const c = [232, 232, 212, 372]; for (const [x, y, sx, sy] of [[c[0], c[1], 1, 1], [c[0] + c[2], c[1], -1, 1], [c[0], c[1] + c[3] - 40, 1, -1], [c[0] + c[2], c[1] + c[3] - 40, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * 34, y); g.lineTo(x, y); g.lineTo(x, y + sy * 34); g.stroke(); }
    g.restore();
  });
  const NW = PW - 0.036, card = new THREE.Mesh(flat(NW, (NW * 620) / 640, 0.024), new THREE.MeshBasicMaterial({ map: alertArt, transparent: true, color: new THREE.Color(0.86, 0.86, 0.86) })); phone.add(card);
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xf7a52b, opacity: 0 })); aura.scale.set(1.25, 1.7, 1); aura.position.z = -0.08; phone.add(aura);

  /* ---------- Signal path ---------- */
  const signalMat = () => new THREE.ShaderMaterial({
    uniforms: { uHead: { value: -1 }, uDim: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform float uHead, uDim; varying float vU; void main(){ float d = uHead - vU; float a = d < 0. ? smoothstep(-.012, 0., d) : exp(-d * 7.); float base = step(vU, uHead) * uDim; gl_FragColor = vec4(vec3(1., .62, .13) * (a * 3.2 * step(-.5, uHead) + base), 1.); }",
  });
  const link = (points, r) => { const curve = new THREE.CatmullRomCurve3(points, false, "centripetal"); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, r, 8), signalMat()); m.frustumCulled = false; const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffb53a })); orb.scale.setScalar(0.17); all.add(m, orb); return { m, orb, curve }; };
  const first = link([V(WX - 0.04, 1.83, Z + 0.035), V(WX - 0.15, 1.77, Z + 0.07), V(WX - 0.16, 1.62, Z + 0.1), V(WX - 0.04, 1.53, Z + 0.1)], 0.0034);
  let second, tall = null;
  const home = V(), low = V();
  const layout = (portrait) => {
    if (tall === portrait) return; tall = portrait;
    home.copy(portrait ? V(1.5, 1.32, -1.12) : V(1.5, 1.38, -0.98)); low.copy(home).add(V(0, -1.5, 0));
    if (second) { all.remove(second.m, second.orb); second.m.geometry.dispose(); }
    const end = home.clone().add(portrait ? V(-0.06, 0.33, -0.03) : V(-0.15, 0.02, -0.04)), start = V(WX + 0.04, 1.53, Z + 0.1);
    second = link(portrait ? [start, V(1.36, 1.68, Z + 0.35), V(1.46, 1.82, -1.45), end] : [start, V(1.33, 1.62, -1.86), V(1.42, 1.72, -1.5), V(1.41, 1.6, -1.18), end], 0.0045);
  };

  /* ---------- Beats ---------- */
  const door = parts.door, face3 = V();
  let notice = 0;
  const runner = (l, u, dim) => { l.m.visible = u > 0 && (u < 1.6 || dim > 0); l.m.material.uniforms.uHead.value = u; l.m.material.uniforms.uDim.value = dim; l.orb.visible = u > 0 && u < 1; if (l.orb.visible) l.curve.getPointAt(u, l.orb.position); };
  function update(p, time, dt, camera, portrait, still) {
    layout(portrait);
    const on = p > 0.745; cone.visible = phone.visible = on;
    door.uniforms.uTime.value = time;
    // Now and then somebody walks past, even in the first view. At the end the whole chain repeats quietly.
    const idle = (time * 0.09) % 1, rest = smooth(0.955, 0.98, p), loop = still ? 0.22 : (time * 0.125) % 1;
    const scrub = mix(-0.3, 1.3, Math.min(1, Math.max(0, (p - T.walk[0]) / (T.walk[1] - T.walk[0]))));
    door.uniforms.uWalk.value = p < 0.78 ? mix(-0.3, 1.3, smooth(0.55, 1, idle)) : rest > 0.5 ? mix(-0.3, 1.3, Math.min(1, loop / 0.42)) : scrub;
    if (!on) { asFlash(false); flash.intensity = shelfPower; burst.material.opacity = 0; first.m.visible = first.orb.visible = second.m.visible = second.orb.visible = false; ledMat.color.setRGB(0.18, 0.05, 0.03); domeMat.emissiveIntensity = 0; return ""; }
    const again = rest > 0.5;
    const span = (a, b) => (p - a) / (b - a), beat = (a, w) => Math.max(0, 1 - Math.abs(loop - a) / w);
    const seen = again ? Math.max(0.12, beat(0.24, 0.12)) : smooth(T.seen - 0.004, T.seen + 0.006, p) * (1 - 0.8 * smooth(0.91, 0.94, p));
    coneUni.uTime.value = time; coneUni.uOn.value = smooth(T.cone - 0.022, T.cone + 0.01, p); coneUni.uHit.value = seen;
    ledMat.color.setRGB(0.2 + 5 * seen, 0.05 + 0.7 * seen, 0.03 + 0.2 * seen); domeMat.emissiveIntensity = 0.12 + seen * 0.6;
    runner(first, again ? span2(loop, 0.27, 0.33) : span(...T.send1), smooth(T.send1[0], T.send1[1], p) * 0.35);
    const f = still ? 0.12 : again ? beat(0.36, 0.022) * 0.55 : Math.max(0, 1 - Math.abs(p - T.flash) / 0.0065);
    if (p > 0.82) { asFlash(true); flash.intensity = f * 2.8; } else { asFlash(false); flash.intensity = shelfPower * (1 - smooth(0.78, 0.82, p)); } burst.material.opacity = f; flashMat.color.setRGB(0.8 + f * 9, 0.7 + f * 8.5, 0.5 + f * 5.5);
    runner(second, still ? 0.62 : again ? span2(loop, 0.39, 0.6) : span(...T.send2), smooth(T.send2[0], T.send2[1], p) * 0.3);
    // Phone
    const up = smooth(T.phone[0], T.phone[1], p), over = up + Math.sin(up * Math.PI) * 0.06;
    phone.visible = up > 0.001; phone.position.copy(low).lerp(home, over); phone.position.y += Math.sin(time * 0.9) * 0.008;
    phone.lookAt(face3.copy(camera.position).lerp(V(0.3, 1.4, 0.4), 0.35)); phone.rotateY((portrait ? 0.12 : 0.2) + (1 - up) * 1.6 + phoneTurn * -0.16); phone.rotateZ(-0.05 + (again && !still ? Math.sin(time * 46) * 0.008 * beat(0.62, 0.05) : 0));
    const want = p > T.note ? 1 : 0; notice += (want - notice) * (still ? 1 : Math.min(1, dt * 7)); card.visible = notice > 0.01; card.material.opacity = notice; card.position.set(0, mix(0.05, -0.045, notice), 0.004 + notice * 0.008); card.scale.setScalar(mix(0.8, 1.04, notice));
    aura.material.opacity = up * 0.1 + notice * 0.09;
    return "";
  }
  const span2 = (x, a, b) => (x < a ? 0 : (x - a) / (b - a));
  let phoneTurn = 0;
  layout(false);
  const seenAt = (g) => g > 66 && g < 80;
  return {
    update,
    things: [
      { object: one, label: "ESP32 with motion sensor", when: seenAt, set: (a) => { one.position.z = Z + 0.012 + a * 0.03; } },
      { object: two, label: "ESP32 camera", when: seenAt, set: (a) => { cam.rotation.y = -0.12 - a * 0.35; } },
      { object: phone, label: "Motion detected", when: (g) => g > 74 && g < 80, set: (a) => { phoneTurn = a; } },
      { object: door.group, label: "Door", when: seenAt, set: (a) => { door.knob.rotation.z = -a * 0.4; door.uniforms.uGlow.value = 1 + a * 0.35; } },
    ],
  };
}
