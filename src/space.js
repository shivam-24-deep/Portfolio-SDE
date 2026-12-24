// Stop 2: the space behind the laptop screen. Emails fly to a scanning ring; one of them is not safe.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, FACE, rng, tex, mat, mesh, rbox, canvasTexture, pill, clamp01, smooth, mix } from "./kit.js";
import { mirrorFloor } from "./mirror.js";

export const SCALE = 11;
const FLOOR = -2.1, RING = V(0, 0.55, -9.2), R = 1.62;
const EW = 1.06, EH = 0.7, ED = 0.075; // envelope size
const GREEN = new THREE.Color(0x52c98b), RED = new THREE.Color(0xff3b25), GOLD = new THREE.Color(0xf7b32b), DEEP = new THREE.Color(0xc4160c), BLUE = new THREE.Color(0x86a9d6);
// Scroll positions of each beat
const T = { redIn: 0.375, redRing: 0.43, redOut: 0.462, open: 0.475, labels: [0.492, 0.508, 0.524], gauge: [0.485, 0.565] };

export async function buildSpace({ lite }) {
  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x070d17);
  scene.background = fogColor; scene.fog = new THREE.Fog(fogColor, 4, 26);
  const rnd = rng(11), things = [];

  /* ---------- Hall: floor, ribs, lights ---------- */
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1c2634, roughness: 0.42, metalness: 0.35, normalMap: tex("wall_nor", [16, 16]), normalScale: new THREE.Vector2(0.35, 0.35), roughnessMap: tex("floor_rough", [14, 14]) });
  const floor = mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), floorMat, 0, FLOOR, -18); floor.castShadow = false; scene.add(floor);
  const mirror = lite ? null : mirrorFloor(floorMat, FLOOR, 0.75);
  const seams = []; // thin inlaid lines that lead to the ring
  for (const x of [-3.2, -1.6, 1.6, 3.2]) { const g = new THREE.BoxGeometry(0.018, 0.004, 34); g.translate(x, FLOOR + 0.002, -17); seams.push(g); }
  for (let z = -2; z > -30; z -= 3.2) { const g = new THREE.BoxGeometry(6.4, 0.004, 0.018); g.translate(0, FLOOR + 0.002, z); seams.push(g); }
  scene.add(new THREE.Mesh(mergeGeometries(seams), new THREE.MeshBasicMaterial({ color: 0x3b4d66 })));

  const ribMat = new THREE.MeshStandardMaterial({ color: 0x3a4657, roughness: 0.46, metalness: 0.75, normalMap: tex("wall_nor", [1, 4]), normalScale: new THREE.Vector2(0.6, 0.6) });
  const ribs = [], slits = [];
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) {
    const z = -1.6 - i * 3.2;
    const a = rbox(0.5, 5.6, 0.42, 0.04); a.rotateZ(s * 0.16); a.translate(s * 4.6, 0.5, z); ribs.push(a);
    const b = rbox(0.5, 4.2, 0.42, 0.04); b.rotateZ(s * 0.92); b.translate(s * 2.75, 4.35, z); ribs.push(b);
    const c = new THREE.BoxGeometry(0.02, 4.4, 0.05); c.rotateZ(s * 0.16); c.translate(s * 4.33, 0.5, z + 0.12); slits.push(c);
  }
  const ribMesh = mesh(mergeGeometries(ribs), ribMat); scene.add(ribMesh);
  scene.add(new THREE.Mesh(mergeGeometries(slits), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.42, 0.07) })));

  scene.add(new THREE.HemisphereLight(0x5c7fb2, 0x0a0c12, 0.9));
  const key = new THREE.SpotLight(0xffd9a6, 105, 26, 0.62, 0.8, 1.6); key.position.set(-3.6, 6.4, 1.4); key.target.position.set(0.3, 0, -6);
  key.castShadow = !lite; key.shadow.mapSize.setScalar(1024); key.shadow.bias = -0.001; key.shadow.normalBias = 0.02; key.shadow.camera.near = 2; key.shadow.camera.far = 24; scene.add(key, key.target);
  const back = new THREE.PointLight(0x7da8ff, 26, 18, 1.8); back.position.set(3, 3.4, -14); scene.add(back);
  const ringLight = new THREE.PointLight(0xffc05a, 13, 9, 1.7); ringLight.position.copy(RING); scene.add(ringLight);
  const redLight = new THREE.PointLight(0xff5038, 0, 2.6, 1.7); scene.add(redLight);

  /* ---------- Scanning ring ---------- */
  const ring = new THREE.Group(); ring.position.copy(RING); scene.add(ring);
  const steel = new THREE.MeshStandardMaterial({ color: 0x6a7482, roughness: 0.27, metalness: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a212c, roughness: 0.42, metalness: 0.8 });
  const profile = (r, w, d, b = 0.025) => { const p = [[-w / 2 + b, -d / 2], [w / 2 - b, -d / 2], [w / 2, -d / 2 + b], [w / 2, d / 2 - b], [w / 2 - b, d / 2], [-w / 2 + b, d / 2], [-w / 2, d / 2 - b], [-w / 2, -d / 2 + b], [-w / 2 + b, -d / 2]].map(([x, y]) => new THREE.Vector2(r + x, y)); const g = new THREE.LatheGeometry(p, lite ? 72 : 128); g.rotateX(Math.PI / 2); return g; };
  ring.add(mesh(profile(R + 0.2, 0.2, 0.46), dark), mesh(profile(R + 0.33, 0.1, 0.3), steel), mesh(profile(R + 0.09, 0.05, 0.5, 0.012), steel));
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tubeRing = new THREE.Mesh(new THREE.TorusGeometry(R + 0.045, 0.024, 12, 128), lightMat); ring.add(tubeRing);
  const clamps = []; for (let i = 0; i < 12; i++) { const g = rbox(0.16, 0.3, 0.56, 0.02); g.translate(0, R + 0.24, 0); g.rotateZ((i * Math.PI) / 6); clamps.push(g); }
  const clampMesh = mesh(mergeGeometries(clamps), steel); ring.add(clampMesh);
  const ticks = []; for (let i = 0; i < 72; i++) { const g = new THREE.BoxGeometry(0.012, i % 6 ? 0.045 : 0.09, 0.01); g.translate(0, R + 0.2, 0.236); g.rotateZ((i * Math.PI) / 36); ticks.push(g); }
  const tickMesh = new THREE.Mesh(mergeGeometries(ticks), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 0.8, 0.25) })); ring.add(tickMesh);
  // Two legs carry the ring
  for (const s of [-1, 1]) { const leg = mesh(rbox(0.24, 1.7, 0.4, 0.03), dark, s * 1.35, FLOOR - RING.y + 0.8, 0); leg.rotation.z = -s * 0.3; ring.add(leg); const foot = mesh(rbox(0.9, 0.12, 0.8, 0.04), steel, s * 1.62, FLOOR - RING.y + 0.06, 0); ring.add(foot); }
  const veil = { uTime: { value: 0 }, uColor: { value: GOLD.clone() }, uPulse: { value: 0 } };
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R + 0.03, 96), new THREE.ShaderMaterial({
    uniforms: veil, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `
      uniform float uTime, uPulse; uniform vec3 uColor; varying vec2 vP;
      void main() {
        float r = length(vP) / ${(R + 0.03).toFixed(2)};
        float line = mod(uTime * .42, 2.); line = (line < 1. ? line : 2. - line) * 2. - 1.;
        float y = vP.y / ${R.toFixed(2)}, below = smoothstep(.55, 0., abs(y - line));
        float a = .012 + .13 * pow(r, 9.) + .07 * below * below + .75 * smoothstep(.014, .0, abs(y - line));
        a += .022 * smoothstep(.6, 1., sin(vP.y * 62.)) + uPulse * .4 * smoothstep(.3, 1., r);
        gl_FragColor = vec4(uColor * a * smoothstep(1., .985, r), 1.);
      }`,
  }));
  ring.add(disc);

  /* ---------- Envelopes ---------- */
  const paper = canvasTexture(512, 338, (g, w, h) => {
    g.fillStyle = "#efe6d4"; g.fillRect(0, 0, w, h);
    const r = rng(5); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,96,60" : "255,255,255"},${r() * 0.09})`; g.fillRect(r() * w, r() * h, 1 + r() * 9, 1); }
    g.strokeStyle = "rgba(90,70,45,.4)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.42, h * 0.47); g.moveTo(w, h); g.lineTo(w * 0.58, h * 0.47); g.stroke();
    const s = g.createLinearGradient(0, h * 0.45, 0, h); s.addColorStop(0, "rgba(60,40,20,.16)"); s.addColorStop(1, "rgba(60,40,20,0)"); g.fillStyle = s; g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h * 0.42); g.lineTo(w, h); g.fill();
  });
  const bodyGeo = rbox(EW, EH, ED, 0.022, 4), flapGeo = (() => {
    const s = new THREE.Shape(); const w = EW / 2 - 0.012; s.moveTo(-w, 0); s.lineTo(w, 0); s.quadraticCurveTo(w, -0.03, w - 0.03, -0.05); s.lineTo(0.05, -0.4); s.quadraticCurveTo(0, -0.435, -0.05, -0.4); s.lineTo(-w + 0.03, -0.05); s.quadraticCurveTo(-w, -0.03, -w, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.005, bevelSegments: 2, curveSegments: 10 }); return g;
  })();
  // Flat texture on the box front: UV from position
  { const p = bodyGeo.attributes.position, uv = bodyGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / EW + 0.5, p.getY(i) / EH + 0.5); }
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: paper, roughness: 0.82 });
  const flapMat = new THREE.MeshStandardMaterial({ color: 0xe6dbc6, roughness: 0.8 });
  const sealGeo = new THREE.CylinderGeometry(0.066, 0.07, 0.02, 40); sealGeo.rotateX(Math.PI / 2);
  const sealMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1, emissive: 0xffffff, emissiveIntensity: 0 });

  const flow = lite ? 7 : 11; // safe emails in the queue
  const bodies = new THREE.InstancedMesh(bodyGeo, paperMat, flow), flaps = new THREE.InstancedMesh(flapGeo, flapMat, flow), seals = new THREE.InstancedMesh(sealGeo, sealMat, flow);
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(EW * 1.6, EH * 1.9), new THREE.MeshBasicMaterial({ map: glowMap(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), flow);
  for (const m of [bodies, flaps]) { m.castShadow = m.receiveShadow = true; }
  for (const m of [bodies, flaps, seals, halos]) { m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(flow * 3).fill(1), 3); scene.add(m); }
  const lane = Array.from({ length: flow }, (_, i) => ({ x: (rnd() - 0.5) * 1.5, y: (rnd() - 0.5) * 0.95, side: i % 2 ? 1 : -1, r: rnd() * 6, spin: 0.4 + rnd() * 0.6, wide: 1.5 + rnd() * 1.6 }));
  const flapAt = new THREE.Matrix4().makeTranslation(0, EH / 2 - 0.016, ED / 2 + 0.003), sealAt = new THREE.Matrix4().makeTranslation(0, -0.045, ED / 2 + 0.022), haloAt = new THREE.Matrix4().makeTranslation(0, 0, -ED);

  /* ---------- The dangerous email ---------- */
  const bad = new THREE.Group(); scene.add(bad);
  const badBody = paperMat.clone(), badFlap = flapMat.clone(); badBody.emissive = RED.clone(); badBody.emissiveIntensity = 0; badBody.emissiveMap = paper; badFlap.emissive = RED.clone(); badFlap.emissiveIntensity = 0;
  const badBox = mesh(bodyGeo, badBody); bad.add(badBox);
  const hinge = new THREE.Group(); hinge.position.set(0, EH / 2 - 0.016, ED / 2 + 0.003); bad.add(hinge); hinge.add(mesh(flapGeo, badFlap));
  const badSeal = mesh(sealGeo, new THREE.MeshStandardMaterial({ color: 0xb5241a, roughness: 0.3, emissive: 0xff2a10, emissiveIntensity: 0 }), 0, -0.4 + 0.012, 0.02); hinge.add(badSeal);
  const letter = mesh(rbox(EW - 0.12, 0.66, 0.012, 0.005), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, map: letterMap() }), 0, 0, -0.004); bad.add(letter);
  { const p = letter.geometry.attributes.position, uv = letter.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (EW - 0.12) + 0.5, p.getY(i) / 0.66 + 0.5); }
  const badHalo = new THREE.Mesh(new THREE.PlaneGeometry(EW * 2.3, EH * 2.8), new THREE.MeshBasicMaterial({ map: glowMap(), color: RED, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); badHalo.position.z = -0.2; bad.add(badHalo);

  /* ---------- Clue labels: bevelled plates with a wire to the letter ---------- */
  const clues = [["Fake sender", -1], ["Suspicious link", 1], ["Failed check", -1]].map(([text], i) => {
    const g = new THREE.Group(), w = [1.12, 1.4, 1.2][i];
    const plate = mesh(rbox(w, 0.27, 0.05, 0.022, 4), new THREE.MeshStandardMaterial({ color: 0x2a1112, roughness: 0.32, metalness: 0.5, emissive: 0xff2a14, emissiveIntensity: 0.05 }));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, 0.25), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTexture(Math.round((w - 0.02) * 512), 128, (c, cw, ch) => {
      c.strokeStyle = "#ff5a40"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.arc(62, ch / 2, 27, 0, 7); c.moveTo(52, ch / 2 - 10); c.lineTo(72, ch / 2 + 10); c.moveTo(72, ch / 2 - 10); c.lineTo(52, ch / 2 + 10); c.stroke();
      c.fillStyle = "#fff1e6"; c.font = `600 66px ${FACE}`; c.textBaseline = "middle"; c.fillText(text, 108, ch / 2 + 6);
    }) })); face.position.z = 0.027; g.add(plate, face); g.visible = false; scene.add(g);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.42, 0.24) })); wire.visible = false; scene.add(wire);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 14, 10), wire.material); pin.visible = false; scene.add(pin);
    return { g, wire, pin, w };
  });

  /* ---------- Risk gauge ---------- */
  const gauge = new THREE.Group(); scene.add(gauge);
  const GR = 0.92, A0 = Math.PI * 1.2, SWEEP = Math.PI * 1.4;
  const arc = (r, w, d, from, len, seg) => { // bevelled arc bar
    const s = new THREE.Shape(); s.absarc(0, 0, r + w / 2, from, from - len, true); s.absarc(0, 0, r - w / 2, from - len, from, false); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: seg }); g.translate(0, 0, -d / 2); return g;
  };
  gauge.add(mesh(arc(GR, 0.27, 0.09, A0 + 0.05, SWEEP + 0.1, 60), dark));
  gauge.add(mesh(arc(GR + 0.18, 0.03, 0.13, A0 + 0.05, SWEEP + 0.1, 60), steel), mesh(arc(GR - 0.18, 0.03, 0.13, A0 + 0.05, SWEEP + 0.1, 60), steel));
  const N = 40, cells = new THREE.InstancedMesh(arc(GR, 0.17, 0.05, Math.PI / 2 + SWEEP / N / 2 - 0.012, SWEEP / N - 0.024, 3), new THREE.MeshBasicMaterial({ color: 0xffffff }), N);
  cells.position.z = 0.055; cells.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); gauge.add(cells); cells.frustumCulled = false;
  { const m = new THREE.Matrix4(); for (let i = 0; i < N; i++) cells.setMatrixAt(i, m.makeRotationZ(A0 - Math.PI / 2 - ((i + 0.5) / N) * SWEEP)); }
  const needle = new THREE.Group(); needle.position.z = 0.1; gauge.add(needle);
  const blade = mesh(new THREE.ConeGeometry(0.036, 0.3, 4), new THREE.MeshStandardMaterial({ color: 0xffe2a8, roughness: 0.25, metalness: 0.9, emissive: 0xf7b32b, emissiveIntensity: 0.5 }), 0, GR - 0.31, 0); blade.scale.z = 0.4; needle.add(blade);
  const face = canvasTexture(640, 440, () => {});
  const drawScore = (n) => face.userData.draw((g, w, h) => {
    g.clearRect(0, 0, w, h); g.textAlign = "center"; g.fillStyle = n > 69 ? "#ff6a50" : n > 34 ? "#ffc04a" : "#fff1dc"; g.font = `700 300px ${FACE}`; g.textBaseline = "alphabetic"; g.fillText(String(n), w / 2, 280);
    g.fillStyle = "#e9eef6"; g.font = `600 74px ${FACE}`; g.fillText("Risk score", w / 2, 390);
  });
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.77), new THREE.MeshBasicMaterial({ map: face, transparent: true })); dial.position.set(0, -0.12, 0.09); gauge.add(dial);
  const backing = new THREE.Mesh(new THREE.CircleGeometry(GR - 0.17, 64), new THREE.MeshBasicMaterial({ color: 0x05090f, transparent: true, opacity: 0.82 })); backing.position.z = -0.02; gauge.add(backing);
  const plinth = mesh(rbox(0.12, 2, 0.1, 0.02), dark, 0, -1.66, -0.02); gauge.add(plinth, mesh(rbox(1.66, 0.09, 0.12, 0.02), dark, 0, -0.66, 0), mesh(rbox(1.5, 0.018, 0.13, 0.006), steel, 0, -0.606, 0));
  let shown = -1;

  /* ---------- Specks in the air ---------- */
  const specks = lite ? 160 : 420, sp = new Float32Array(specks * 3); for (let i = 0; i < specks; i++) sp.set([(rnd() - 0.5) * 9, FLOOR + rnd() * 6, 0.4 - rnd() * 20], i * 3);
  const speckGeo = new THREE.BufferGeometry(); speckGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const speck = new THREE.Points(speckGeo, new THREE.PointsMaterial({ size: 0.022, map: glowMap(), color: 0xffd9a0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(speck);

  /* ---------- Beats ---------- */
  const m = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p3 = V(), s3 = V(1, 1, 1), c = new THREE.Color(), a3 = V(), b3 = V();
  let portrait = false, passPulse = 0;
  function update(p, time, dt, cam) {
    const far = Math.max(0, cam.position.z); scene.fog.near = 6 + far; scene.fog.far = 27 + far;
    speck.position.y = Math.sin(time * 0.2) * 0.15; speck.rotation.y = Math.sin(time * 0.05) * 0.04;
    veil.uTime.value = time; clampMesh.rotation.z = time * 0.05 + p * 5; tickMesh.rotation.z = -time * 0.03 - p * 3;

    // Safe emails: a steady stream, moved by both time and scroll, that parts while the bad one is being shown
    const calm = smooth(T.redIn - 0.03, T.redRing, p) * (1 - smooth(0.625, 0.67, p));
    const clear = smooth(T.redOut - 0.012, T.open, p) * (1 - smooth(0.632, 0.668, p));
    let pulse = 0;
    for (let i = 0; i < flow; i++) {
      const L = lane[i], u = (((i / flow + time * 0.022 + p * 1.7) % 1) + 1) % 1;
      const z = mix(1.5, -22, u), d = z - RING.z; // travels away from the camera, through the ring
      const gather = smooth(5.5, 0.6, d); // squeezed into the ring before it, spread out again after it
      const after = smooth(-0.4, -7, d);
      p3.set(mix(L.side * L.wide + L.x * 0.4, L.x * 0.62, Math.max(gather, 0)) * (1 + after * 0.8), mix(L.y * 1.6 + 0.8, RING.y + L.y * 0.75, gather) + Math.sin(time * 0.8 + L.r) * 0.07, z);
      if (calm > 0 && d > -0.3) { p3.x += L.side * calm * 1.5 * smooth(-0.3, 2.5, d) * (portrait ? 0.6 : 1); p3.y += calm * 0.5; }
      e.set(Math.sin(time * L.spin + L.r) * 0.16 * (1 - gather * 0.6), Math.sin(time * L.spin * 0.7 + L.r * 2) * 0.34 * (1 - gather * 0.7), Math.sin(time * 0.5 + L.r) * 0.12);
      const fade = smooth(1.4, -0.4, z) * smooth(-22, -19, z) * (1 - calm * smooth(-4.4, -3, z)) * (1 - clear * smooth(-9, -8.1, z)); s3.setScalar(Math.max(0.0001, fade) * 0.82);
      m.compose(p3, q.setFromEuler(e), s3);
      const ok = smooth(0.1, -0.5, d); if (Math.abs(d) < 0.5) pulse = Math.max(pulse, 1 - Math.abs(d) / 0.5);
      bodies.setMatrixAt(i, m); flaps.setMatrixAt(i, m2.multiplyMatrices(m, flapAt)); seals.setMatrixAt(i, m2.multiplyMatrices(m, sealAt)); halos.setMatrixAt(i, m2.multiplyMatrices(m, haloAt));
      bodies.setColorAt(i, c.set(0xffffff).lerp(GREEN, ok * 0.86).multiplyScalar(1 + ok * 0.25)); flaps.setColorAt(i, c); seals.setColorAt(i, c.copy(BLUE).lerp(GREEN, ok).multiplyScalar(1 + ok * 1.2)); halos.setColorAt(i, c.copy(GREEN).multiplyScalar(ok * 0.2 * fade));
    }
    for (const x of [bodies, flaps, seals, halos]) { x.instanceMatrix.needsUpdate = true; x.instanceColor.needsUpdate = true; }

    // The dangerous one: into the ring, caught, brought forward, opened
    const inn = smooth(T.redIn - 0.03, T.redRing, p), out = smooth(T.redOut, T.open + 0.015, p), open = smooth(T.open, T.open + 0.03, p), leave = smooth(0.632, 0.668, p);
    const alarm = smooth(T.redRing - 0.006, T.redRing + 0.012, p) * (1 - leave * 0.6);
    const show = portrait ? V(0, 0.78, -7.6) : V(-0.42, 0.72, -7.0);
    a3.set(portrait ? 0.9 : 1.9, 1.5, -3.2); b3.copy(RING); p3.copy(a3).lerp(b3, inn); p3.y += Math.sin(inn * Math.PI) * 0.25;
    p3.lerp(show, out); p3.y += Math.sin(time * 0.9) * 0.03 * (1 - 0.5 * out);
    bad.position.copy(p3); bad.visible = p > T.redIn - 0.03 && p < 0.7; bad.scale.setScalar(Math.max(0.001, smooth(T.redIn - 0.03, T.redIn, p)) * mix(0.82, portrait ? 0.86 : 1.16, out));
    const shake = alarm * (1 - out) * Math.sin(time * 38) * 0.03;
    bad.rotation.set(Math.sin(time * 0.7) * 0.05 - out * 0.05, mix(-0.5, 0, inn) + shake + out * 0.16 + Math.sin(time * 0.6) * 0.03, shake + mix(0.14, 0, inn));
    c.set(0xffffff).lerp(DEEP, alarm * 0.93); badBody.color.copy(c); badFlap.color.copy(c).multiplyScalar(0.92); badBody.emissiveIntensity = alarm * 0.1; badFlap.emissiveIntensity = alarm * 0.06; badSeal.material.emissiveIntensity = alarm * 1.6;
    badHalo.material.opacity = alarm * 0.42 * (0.85 + 0.15 * Math.sin(time * 3)); badBox.position.z = 0;
    hinge.rotation.x = -open * 3.34; hinge.position.z = mix(ED / 2 + 0.003, -ED / 2 - 0.004, smooth(0.1, 0.7, open)); letter.position.set(0, open * 0.5, 0);
    letter.visible = open > 0.01;
    redLight.position.copy(p3).add(a3.set(0.2, 0.5, 1.1)); redLight.intensity = alarm * 5;

    // Ring colour follows what is inside it
    passPulse += ((alarm > 0.5 && out < 0.9 ? 1 : pulse * 0.7) - passPulse) * Math.min(1, dt * 7);
    veil.uPulse.value = passPulse; c.copy(GOLD); if (alarm > 0) c.lerp(RED, alarm * (1 - out)); else if (pulse > 0) c.lerp(GREEN, pulse * 0.9);
    veil.uColor.value.lerp(c, Math.min(1, dt * 8)); lightMat.color.copy(veil.uColor.value).multiplyScalar(2.6); ringLight.color.copy(veil.uColor.value);

    // Clues
    bad.updateMatrixWorld();
    clues.forEach((k, i) => {
      const on = smooth(T.labels[i], T.labels[i] + 0.016, p) * (1 - leave), g = k.g;
      g.visible = k.wire.visible = k.pin.visible = on > 0.002; if (!g.visible) return;
      const spots = portrait ? [[-0.64, 1.0, 0.25], [0.4, 1.0, 0.25], [-0.6, -0.56, 0.4]] : [[-1.52, 0.72, 0.28], [-1.62, 0.24, 0.45], [-1.5, -0.24, 0.3]];
      const [x, y, z] = spots[i]; g.position.set(show.x + x, show.y + y + Math.sin(time * 0.8 + i * 2) * 0.02, show.z + z).lerp(p3, (1 - on) * 0.7);
      g.scale.setScalar(Math.max(0.001, on) * (portrait ? 0.78 : 1)); g.rotation.set(0, portrait ? 0 : 0.2, 0);
      a3.set([-0.2, -0.22, -0.34][i], [0.255, 0.03, -0.12][i], i === 2 ? ED / 2 + 0.01 : 0.014); if (i < 2) a3.y += letter.position.y; bad.localToWorld(a3);
      b3.copy(g.position); if (!portrait) b3.x += (k.w / 2) * on; else b3.y += (i === 2 ? 0.1 : -0.1);
      k.pin.position.copy(a3); k.wire.position.copy(a3).lerp(b3, 0.5); const len = a3.distanceTo(b3); k.wire.scale.set(1, Math.max(0.001, len), 1); k.wire.quaternion.setFromUnitVectors(UP, b3.sub(a3).normalize());
    });

    // Gauge: rises out of the floor, then counts to 100
    const rise = smooth(T.gauge[0] - 0.022, T.gauge[0] + 0.012, p) * (1 - leave), value = Math.round(clamp01((p - T.gauge[0]) / (T.gauge[1] - T.gauge[0])) ** 0.8 * 100);
    gauge.visible = rise > 0.002; gauge.position.set(portrait ? -0.06 : 1.5, mix(-3.6, portrait ? -0.68 : 0.5, rise), portrait ? -7.4 : -6.8); gauge.rotation.y = portrait ? 0 : -0.24 + Math.sin(time * 0.5) * 0.02; gauge.scale.setScalar(portrait ? 0.7 : 1);
    if (value !== shown) {
      shown = value; drawScore(value); needle.rotation.z = A0 - Math.PI / 2 - (value / 100) * SWEEP;
      for (let i = 0; i < N; i++) { const f = (i + 0.5) / N; if (f * 100 < value) c.set(0xf2a01a).lerp(RED, smooth(0.2, 0.75, f)).multiplyScalar(1.12); else c.setRGB(0.05, 0.065, 0.09); cells.setColorAt(i, c); }
      cells.instanceColor.needsUpdate = true;
    }
  }
  things.push({ object: bad, label: "Dangerous email", set: (a) => { badBox.scale.setScalar(1 + a * 0.05); } }, { object: gauge, label: "Risk score 100 of 100", when: (p) => p > T.gauge[1], set: (a) => { cells.position.z = 0.055 + a * 0.05; } }, { object: ring, label: "Scanner", set: (a) => { tubeRing.scale.setScalar(1 - a * 0.02); } });

  return {
    scene, things, update,
    setEnvironment(pmrem) {
      // A few soft light panels, so metal has something to reflect
      const env = new THREE.Scene(); env.background = new THREE.Color(0x0a121f);
      const lamp = (x, y, z, w, h, col, k) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); b.position.set(x, y, z); b.lookAt(0, 0, 0); env.add(b); };
      lamp(-6, 6, 4, 5, 3, 0xffd6a0, 7); lamp(7, 3, -4, 3, 7, 0x7fa8e8, 3.4); lamp(0, 3, 8, 8, 1.2, 0xffc26a, 3); lamp(0, -6, 0, 14, 14, 0x101a28, 1);
      scene.environment = pmrem.fromScene(env, 0.03).texture; scene.environmentIntensity = 0.75;
    },
    setSize(w, h) { portrait = w / h < 0.8; mirror?.setSize(w, h); },
    mirror(renderer, cam) { if (!mirror) return; renderer.shadowMap.needsUpdate = true; mirror.render(renderer, scene, cam, floor); },
    path(tall) {
      return tall
        ? [[0.33, [0.1, 0.45, -2.2], [0, 0.35, -9], 58], [0.43, [0, 0.4, -2.3], [0, 0.2, -9], 56], [0.49, [0, 0.35, -2.1], [0, -0.22, -9], 56], [0.6, [0, 0.35, -2.2], [0, -0.22, -9], 56]]
        : [[0.33, [-0.5, 0.55, -1.7], [-0.1, 0.35, -9], 52], [0.43, [-0.55, 0.5, -2.1], [-0.35, 0.3, -9], 48], [0.49, [-0.2, 0.42, -1.9], [-0.3, -0.05, -9], 48], [0.6, [-0.1, 0.42, -1.9], [-0.22, -0.05, -9], 47]];
    },
  };
}
const UP = new THREE.Vector3(0, 1, 0);

let glow;
function glowMap() {
  return (glow ??= canvasTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 2, 64, 64, 64); r.addColorStop(0, "#fff"); r.addColorStop(0.35, "#777"); r.addColorStop(0.7, "#1c1c1c"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
}
function letterMap() {
  return canvasTexture(720, 506, (g, w, h) => {
    g.fillStyle = "#fbf4e6"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#4a4038"; const bar = (x, y, bw, bh = 15, f = "#8d8172") => pill(g, x, y, bw, bh, 7, f);
    g.font = `600 34px ${FACE}`; g.fillText("From", 40, 64); pill(g, 128, 30, 330, 48, 10, "#ffd2c8"); bar(146, 47, 288, 15, "#c23a26");
    bar(40, 108, 560); bar(40, 140, 610); bar(40, 172, 420);
    pill(g, 40, 216, 372, 58, 10, "#ffd2c8"); g.fillStyle = "#b3301e"; bar(60, 238, 320, 14, "#c23a26"); g.fillRect(60, 257, 320, 4);
    bar(40, 304, 590); bar(40, 336, 480);
  });
}
