// The other stops: UPSC Saathi, U-NAT, smaller projects, skills, awards and contact.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, lite, FACE, rng, pbr, mat, mesh, rbox, worldUV, canvasTexture, pill, smooth, mix, clamp01 } from "./kit.js";
import { WORKSPACES, SKILLS, AWARDS } from "./content.js";
import { ROOM } from "./room.js";
import { search } from "./search.js";

const CREAM = "#fff1dc", GOLDC = "#f7b32b", UP = V(0, 1, 0);
const bump = (x) => Math.sin(clamp01(x) * Math.PI);

export function buildStations({ parts, room, openSearch }) {
  const brass = mat(0xc39a4e, 0.28, 1), dark = mat(0x1a2a3f, 0.38, 0.3, { emissive: 0x0b1420, emissiveIntensity: 0.9 }), tin = mat(0xaeb6c0, 0.3, 1);
  const walnut = pbr("walnut", 1, { color: 0xb07c50 }); walnut.roughness = 0.6;
  const place = (x, y, z, yaw = 0, pitch = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = "YXZ"; g.rotation.set(-pitch, yaw, 0); room.add(g); return g; };
  // A bevelled plate with drawn text on its face
  const plate = (w, h, draw, { depth = 0.014, body = dark, px = 1500, r = 0.007 } = {}) => {
    const g = new THREE.Group(); g.add(mesh(rbox(w, h, depth, r, 4), body, 0, 0, 0, false));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.004, h - 0.004), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTexture(Math.round(w * px), Math.round(h * px), draw) })); f.position.z = depth / 2 + 0.0008; g.add(f); g.userData.face = f; return g;
  };
  const words = (g, text, x, y, size, color = CREAM, weight = 600, align = "left") => { g.fillStyle = color; g.font = `${weight} ${size}px ${FACE}`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(text, x, y); };
  const wire = (color) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 1, 6), new THREE.MeshBasicMaterial({ color })); m.userData.span = (a, b) => { const l = a.distanceTo(b); m.position.copy(a).lerp(b, 0.5); m.scale.set(1, Math.max(l, 1e-4), 1); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); }; return m; };
  const show = (o, k) => { o.visible = k > 0.003; if (o.visible) o.scale.setScalar(k * (o.userData.size ?? 1)); };
  const glowTex = canvasTexture(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 1, 64, 64, 64); r.addColorStop(0, "#fff"); r.addColorStop(0.25, "#8c8c8c"); r.addColorStop(0.65, "#181818"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const spark = (size, color = 0xffb53a) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color })); s.scale.setScalar(size); return s; };
  const things = [], a = V(), b = V();

  /* ================= 1. UPSC Saathi: a book opens, its pages are searched, the answer names the page ================= */
  const saathi = place(-1.72, 1.32, -1.2, 0.1);
  const paper = mat(0xe9dfc9, 0.85, 0, { side: THREE.DoubleSide, emissive: 0xe9dfc9, emissiveIntensity: 0.22 });
  const pageArt = canvasTexture(300, 400, (g, w, h) => { g.fillStyle = "#efe6d2"; g.fillRect(0, 0, w, h); const r = rng(4); pill(g, 30, 34, 130, 16, 8, "#6c5f4a"); for (let i = 0; i < 11; i++) pill(g, 30, 78 + i * 26, 150 + r() * 90, 9, 4, "#b3a68e"); words(g, "p.", 258, 376, 20, "#6c5f4a"); });
  const sheetMat = mat(0xffffff, 0.8, 0, { map: pageArt, side: THREE.DoubleSide });
  const sheetGeo = new THREE.PlaneGeometry(0.15, 0.2, 8, 1); { const p = sheetGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 0.15 + 0.5) * Math.PI) * 0.009); sheetGeo.computeVertexNormals(); }
  const sheets = Array.from({ length: 9 }, (_, i) => { const m = mesh(sheetGeo, sheetMat, 0, 0, 0, false); saathi.add(m); m.userData = { i, r: rng(i + 2)() }; return m; });
  const book = new THREE.Group(); saathi.add(book); const cover = mat(0x7b2d20, 0.6);
  const halves = [-1, 1].map((s) => { const h = new THREE.Group(); const c = mesh(rbox(0.19, 0.007, 0.26, 0.003), cover, s * 0.095, 0, 0, false), p = mesh(rbox(0.178, 0.02, 0.244, 0.006, 3), paper, s * 0.09, 0.013, 0, false); const t = new THREE.Mesh(new THREE.PlaneGeometry(0.165, 0.225).rotateX(-Math.PI / 2), sheetMat); t.position.set(s * 0.09, 0.0235, 0); h.add(c, p, t); book.add(h); return h; });
  const found = plate(0.25, 0.335, (g, w, h) => {
    g.fillStyle = "#f3ead7"; g.fillRect(0, 0, w, h); words(g, "Fundamental Rights", 26, 46, 33, "#2a2115", 700);
    ["Part III, Articles 12-35", "Right to Equality, Art. 14-18", "Right to Freedom, Art. 19-22"].forEach((t, i) => words(g, t, 26, 112 + i * 48, 22, "#5b4f3c", 500));
    pill(g, 16, 238, w - 32, 96, 10, "#ffcf62"); words(g, "Art. 21: Right to life and", 26, 266, 24, "#241a06", 700); words(g, "personal liberty", 26, 306, 24, "#241a06", 700);
    words(g, "Constitutional Remedies, Art. 32", 26, 372, 21, "#5b4f3c", 500); for (let i = 0; i < 2; i++) pill(g, 26, 408 + i * 26, 230 - i * 70, 9, 4, "#c0b39b"); words(g, "p. 5", w - 74, h - 28, 24, "#2a2115", 700);
  }, { depth: 0.005, body: paper, r: 0.002 }); saathi.add(found);
  const ask = plate(0.46, 0.085, (g, w, h) => { words(g, "?", 34, h / 2 + 3, 62, GOLDC, 700); words(g, "What does Article 21 say?", 86, h / 2 + 4, 43); }); saathi.add(ask);
  const answer = plate(0.46, 0.225, (g, w, h) => {
    words(g, "Article 21 protects the right to life", 34, 54, 37); words(g, "and personal liberty.", 34, 104, 37);
    pill(g, 34, 164, 430, 62, 14, GOLDC); words(g, "Polity_Notes.pdf, page 5", 58, 198, 34, "#1c1304", 700); words(g, "Cited source", 34, 278, 30, "#c5cfdc", 500);
  }); saathi.add(answer);
  const link = wire(new THREE.Color(2.4, 1.3, 0.25)); saathi.add(link);
  const lens = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.004, 12, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.5, 0.35) })); saathi.add(lens);
  // 26 test questions as 26 small books per row; a lit book means a relevant passage was in the top 5
  const rows = [["Hybrid search", 24, 0], ["BM25 alone", 19, 1]].map(([name, hit, k]) => {
    const g = new THREE.Group(); saathi.add(g); const geo = rbox(0.021, 0.078, 0.05, 0.003, 2);
    const m = new THREE.InstancedMesh(geo, mat(0xffffff, 0.5), 26); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(78), 3); const c = new THREE.Color();
    for (let i = 0; i < 26; i++) m.setColorAt(i, c.set(i < hit ? (k ? 0x8fa6c4 : 0xff8c14) : 0x1b2430).multiplyScalar(i < hit ? 3.2 : 1.4)); m.frustumCulled = false; m.position.y = 0.04; g.add(m);
    g.add(mesh(worldUV(rbox(0.7, 0.012, 0.075, 0.004), 3), walnut, 0.325, -0.006, 0, false));
    const t = plate(0.7, 0.052, (x, w, h) => { words(x, name, 18, h / 2 + 2, 40); words(x, `${hit} of 26`, w - 18, h / 2, 44, k ? "#c3d2e6" : GOLDC, 700, "right"); }); t.position.set(0.325, 0.11, 0.015); g.add(t);
    return { g, m, k };
  });
  const im = new THREE.Matrix4();
  function saathiAt(step, time) {
    const g = step - 14; // this scene was timed for an earlier place in the journey
    saathi.visible = g > 6 && g < 24.5; if (!saathi.visible) return;
    const out = 1 - smooth(20.5, 23.5, g), open = smooth(7.5, 10.5, g), fly = smooth(9.6, 12, g), pickd = smooth(12.6, 14, g), ans = smooth(13.8, 15, g), res = smooth(15.2, 16.8, g);
    show(book, smooth(6.2, 8.5, g) * (1 - res) * 1.05); book.position.set(mix(-0.3, 0.1, smooth(6.2, 9, g)), mix(0.02, -0.34, smooth(6.2, 9, g)) - res * 0.2, mix(-0.55, 0.06, smooth(6.2, 9, g))); book.rotation.set(0.62, 0.1, 0);
    halves.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * -mix(1.5, -0.1, open); });
    for (const s of sheets) {
      const { i, r } = s.userData, k = smooth(i * 0.045, 0.6 + i * 0.045, fly), th = mix(2.75, 0.4, i / 8), away = i === 4 ? pickd : pickd * 0.85;
      a.set(0.1 + Math.cos(th) * 0.42, -0.1 + Math.sin(th) * 0.4, -0.05 + r * 0.1); s.position.copy(book.position).lerp(a, k); s.position.y += bump(k) * 0.09 + Math.sin(time * 0.9 + i) * 0.006; s.position.z -= away * 0.35;
      s.rotation.set(mix(-0.95, 0.06, k), mix(0, (0.5 - i / 8) * 0.7, k) + (1 - k) * i * 0.2, Math.sin(time * 0.7 + i * 2) * 0.03 + (0.5 - i / 8) * -0.3 * k); show(s, k * (1 - (i === 4 ? pickd : away * 0.4)) * out);
      if (i === 4) b.copy(s.position);
    }
    const seek = smooth(11.4, 12.7, g), sweep = Math.sin(seek * Math.PI * 2.5) * (1 - seek); lens.position.set(0.1 + sweep * 0.42, mix(0.22, 0.3, seek), 0.12); show(lens, smooth(11.2, 11.7, g) * (1 - pickd));
    show(found, pickd * out); found.position.copy(b).lerp(a.set(-0.21, 0.13, 0.05), pickd); found.rotation.set(0, 0.16 + Math.sin(time * 0.6) * 0.02, 0);
    show(ask, smooth(10.6, 11.6, g) * out); ask.position.set(0.2, 0.445 + Math.sin(time * 0.7) * 0.004, 0.04); show(answer, ans * out); answer.position.set(0.2, 0.23, 0.08 - (1 - ans) * 0.2);
    link.visible = ans > 0.3 && out > 0.6; if (link.visible) link.userData.span(a.set(-0.1, 0.105, 0.075), b.set(-0.012, 0.203, 0.09));
    for (const { g: gr, m, k } of rows) { const u = smooth(15.2 + k * 0.5, 16.6 + k * 0.5, g); show(gr, u * out); gr.position.set(-0.22, -0.2 - k * 0.19 - (1 - u) * 0.2, 0.06); for (let i = 0; i < 26; i++) { const j = smooth(i * 0.02, 0.45 + i * 0.02, u); im.makeScale(1, Math.max(0.01, j), 1); im.setPosition(i * 0.026, (j - 1) * 0.04, 0); m.setMatrixAt(i, im); } m.instanceMatrix.needsUpdate = true; }
  }

  /* ================= 3. U-NAT: twelve workspaces leave the monitor; a question finds a model that answers ================= */
  const unat = place(0.36, parts.monitor.position.y + 0.363, -1.86, -0.2);
  const site = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, color: new THREE.Color(0.95, 0.95, 0.95), map: new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}images/${lite ? "u-nat-small" : "u-nat"}.webp`) }); site.map.colorSpace = THREE.SRGBColorSpace; site.map.anisotropy = 8;
  const sitePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.618, 0.352), site); sitePlane.position.z = 0.0102; unat.add(sitePlane);
  const tiles = WORKSPACES.map((name, i) => { const t = plate(0.136, 0.062, (g, w, h) => { words(g, name, w / 2, h / 2 + 2, name.length > 8 ? 30 : 35, CREAM, 600, "center"); g.fillStyle = GOLDC; g.fillRect(w / 2 - 14, h - 14, 28, 4); }); unat.add(t); things.push({ object: t, label: `U-NAT workspace: ${name}`, set: (k) => { t.userData.lift = k; } }); return t; });
  const chip = (text, w = 0.17) => { const t = plate(w, 0.058, (g, cw, h) => words(g, text, cw / 2, h / 2 + 2, 35, CREAM, 600, "center"), { body: mat(0x121b28, 0.36, 0.45, { emissive: 0x000000 }) }); unat.add(t); t.userData.body = t.children[0].material; return t; };
  const nodes = { q: chip("Question", 0.15), m1: chip("Model 1"), m2: chip("Model 2"), ans: chip("Answer", 0.15) }, at = { q: V(-0.29, -0.268, 0.15), m1: V(0, -0.23, 0.15), m2: V(0, -0.306, 0.15), ans: V(0.29, -0.268, 0.15) };
  const wires = [["q", "m1"], ["q", "m2"], ["m2", "ans"]].map(([x, y]) => { const w = wire(0x51647e); unat.add(w); w.userData.ends = [x, y]; return w; });
  const orb = spark(0.12); unat.add(orb); const RED = new THREE.Color(0xc4240f), GLOW = new THREE.Color(0xf7a21b), NONE = new THREE.Color(0);
  function unatAt(step, time, still) {
    const g = step + 42.5; // the same: now it is the first project
    const on = smooth(49.5, 52, g) * (1 - smooth(62.5, 65, g)); site.opacity = on; sitePlane.visible = on > 0.003; unat.visible = g > 48 && g < 66;
    if (!unat.visible) return;
    const back = 1 - smooth(61.5, 64, g);
    tiles.forEach((t, i) => { const k = smooth(51.2 + i * 0.13, 53.2 + i * 0.13, g) * back, c = (i % 6) - 2.5, r = Math.floor(i / 6); show(t, k); t.position.set(mix(0, c * 0.15, k), mix(0, 0.335 - r * 0.082 - c * c * 0.004, k) + Math.sin(time * 0.8 + i * 1.3) * 0.004, mix(0.02, 0.1 + c * c * 0.009, k) + bump(k) * 0.16 + (t.userData.lift ?? 0) * 0.04); t.rotation.y = -c * 0.07 * k; });
    const net = smooth(54.2, 55.4, g) * back; for (const k in nodes) { show(nodes[k], net); nodes[k].position.copy(at[k]); }
    for (const w of wires) { w.visible = net > 0.5; if (w.visible) { const [x, y] = w.userData.ends; w.userData.span(a.copy(at[x]).add(b.set(0.075, 0, 0)), V(at[y].x - (y === "ans" ? 0.075 : 0.085), at[y].y, at[y].z)); } }
    // One trip: question, first model (no reply), back, second model, answer
    const trip = still ? 0.9 : g < 58.6 ? clamp01((g - 55.4) / 3.2) : (0.999 + (g > 58.8 ? Math.max(0, (time * 0.16) % 1.35 - 0.35) : 0)) % 1 || 0.999;
    const legs = [[0, "q", "m1"], [0.28, "m1", "m1"], [0.42, "m1", "q"], [0.54, "q", "m2"], [0.74, "m2", "ans"], [0.93, "ans", "ans"], [1.01]]; let n = 0; while (n < 5 && trip >= legs[n + 1][0]) n++;
    const [from, x, y] = legs[n], u = smooth(0, 1, (trip - from) / (legs[n + 1][0] - from)); orb.visible = net > 0.9; orb.position.copy(at[x]).lerp(at[y], u); orb.position.z += 0.02;
    const fail = smooth(0.26, 0.3, trip) * (1 - smooth(0.9, 0.99, trip) * 0.4); orb.material.color.set(n === 1 ? 0xff4a2a : 0xffb53a);
    nodes.m1.userData.body.emissive.copy(NONE).lerp(RED, fail * 0.6); nodes.m2.userData.body.emissive.copy(NONE).lerp(GLOW, smooth(0.7, 0.76, trip) * 0.5); nodes.ans.userData.body.emissive.copy(NONE).lerp(GLOW, smooth(0.9, 0.95, trip) * 0.75);
  }

  /* ================= 5. Smaller projects rise from the desk drawer ================= */
  const small = place(0.26, 1.02, -1.16, -0.04, 0.2);
  const cnn = new THREE.Group(), s1 = new THREE.Group(); small.add(cnn, s1);
  const photo = canvasTexture(32, 32, (g) => { g.fillStyle = "#7fa8c9"; g.fillRect(0, 0, 32, 32); g.fillStyle = "#a9c6da"; for (const [x, y, w] of [[3, 5, 8], [18, 8, 10], [9, 3, 6]]) g.fillRect(x, y, w, 2); g.fillStyle = "#2d5f7e"; g.fillRect(0, 21, 32, 11); g.fillStyle = "#3f7898"; for (let i = 0; i < 14; i++) g.fillRect((i * 7) % 32, 23 + (i % 4) * 2, 4, 1); g.fillStyle = "#8e2f22"; g.fillRect(5, 17, 22, 4); g.fillRect(7, 21, 18, 2); g.fillStyle = "#efe6d4"; g.fillRect(10, 12, 12, 5); g.fillStyle = "#22303c"; for (const x of [11, 14, 17, 20]) g.fillRect(x, 14, 1, 1); g.fillStyle = "#f7b32b"; g.fillRect(16, 7, 3, 5); }, { mip: false }); photo.magFilter = THREE.NearestFilter;
  const input = mesh(rbox(0.13, 0.13, 0.012, 0.004), dark, -0.5, 0.06, 0, false); const inFace = new THREE.Mesh(new THREE.PlaneGeometry(0.118, 0.118), new THREE.MeshBasicMaterial({ map: photo })); inFace.position.z = 0.007; input.add(inFace); input.rotation.y = 0.55; cnn.add(input);
  const layers = []; for (const [size, count, x, tone] of [[0.12, 4, -0.375, 0x3f6f9a], [0.092, 5, -0.285, 0x5f86a4], [0.066, 6, -0.2, 0xc58a2e], [0.042, 7, -0.125, 0xf7b32b]]) for (let i = 0; i < count; i++) { const m = mesh(rbox(0.005, size, size, 0.002, 2), new THREE.MeshStandardMaterial({ color: tone, roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0.82, emissive: tone, emissiveIntensity: 0.1 }), x + i * 0.0115, 0.06, 0, false); m.rotation.y = 0.16; layers.push(m); cnn.add(m); }
  const classes = Array.from({ length: 10 }, (_, i) => { const m = mesh(rbox(0.016, 0.011, 0.016, 0.002, 2), new THREE.MeshStandardMaterial({ color: 0x33455c, roughness: 0.4, emissive: 0xf7a21b, emissiveIntensity: 0 }), -0.028, 0.06 + (4.5 - i) * 0.0145, 0, false); cnn.add(m); return m; });
  const shipTag = plate(0.062, 0.034, (g, w, h) => words(g, "ship", w / 2, h / 2 + 1, 30, "#1c1304", 700, "center"), { body: mat(0xf7b32b, 0.45) }); shipTag.position.set(0.026, 0.06 - 3.5 * 0.0145, 0.004); cnn.add(shipTag);
  const cnnTag = plate(0.5, 0.098, (g, w, h) => { words(g, "CNN Image Classification", 22, 46, 45, CREAM, 700); words(g, "79% test accuracy on CIFAR-10", 22, 104, 37, GOLDC); }); cnnTag.position.set(-0.27, -0.085, 0.03); cnn.add(cnnTag);
  const s1Tag = plate(0.5, 0.098, (g, w) => { words(g, "U-NAT S1", 22, 46, 45, CREAM, 700); words(g, "experimental", w - 22, 48, 32, "#c5cfdc", 500, "right"); words(g, "Validation loss, first pilot", 22, 104, 37, GOLDC); }); s1Tag.position.set(0.29, -0.085, 0.03); s1.add(s1Tag);
  const bars = [[4.45, 0x7f93ad, 0.38], [3.8, 0xf7b32b, 0.49]].map(([v, color, x]) => { const h = v * 0.043, m = mesh(rbox(0.066, h, 0.066, 0.006, 3), mat(color, 0.35, 0.15), x, 0, 0, false); s1.add(m); const t = plate(0.09, 0.045, (g, w, ch) => words(g, v.toFixed(2), w / 2, ch / 2 + 2, 46, CREAM, 700, "center")); t.children[0].visible = false; s1.add(t); return { m, t, h, x }; });
  const slips = ["English", "Hindi", "Hinglish"].map((text, i) => { const t = plate(0.12, 0.044, (g, w, h) => words(g, text, w / 2, h / 2 + 1, 33, "#2a2115", 600, "center"), { body: paper, depth: 0.004, r: 0.0015 }); s1.add(t); t.userData.i = i; return t; });
  const board = new THREE.MeshStandardMaterial({ color: 0x0d1622, roughness: 0.3, metalness: 0.3, transparent: true, opacity: 0.93 }); cnn.add(mesh(rbox(0.56, 0.37, 0.012, 0.005, 4), board, -0.27, 0.035, -0.1, false)); s1.add(mesh(rbox(0.54, 0.37, 0.012, 0.005, 4), board, 0.3, 0.035, -0.1, false));
  const drawer = parts.drawer, drawerZ = drawer.position.z;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0xffa53a })); glow.position.set(drawer.position.x, drawer.position.y + 0.063, drawerZ + 0.13); parts.desk.add(glow);
  function smallAt(g, time, still, tall) {
    const open = smooth(79.5, 82, g) * (1 - smooth(90, 92, g)); drawer.position.z = drawerZ + open * 0.24; parts.pull.position.z = 0.36 + open * 0.24; glow.position.z = drawerZ + 0.02 + open * 0.24; glow.material.opacity = open * 0.9; glow.visible = open > 0.01;
    small.visible = g > 80 && g < 92; if (!small.visible) return;
    const up = smooth(81.2, 83.6, g) * (1 - smooth(89.6, 91.6, g)), up2 = smooth(82, 84.4, g) * (1 - smooth(89.6, 91.6, g));
    show(cnn, up); cnn.position.set(tall ? 0.27 : 0, (tall ? 0.36 : 0) - 0.42 * (1 - up) + Math.sin(time * 0.8) * 0.004, 0); show(s1, up2); s1.position.set(tall ? -0.3 : 0, (tall ? -0.04 : 0) - 0.42 * (1 - up2) + Math.sin(time * 0.8 + 1.4) * 0.004, 0);
    const pulse = still ? 0.95 : (time * 0.32) % 1.5; layers.forEach((m, i) => { m.material.emissiveIntensity = 0.08 + 0.9 * Math.max(0, 1 - Math.abs(pulse - i / layers.length) * 9); });
    const hit = still ? 1 : smooth(0.95, 1.05, pulse) * (1 - smooth(1.4, 1.5, pulse)); classes[8].material.emissiveIntensity = hit * 1.4; shipTag.visible = hit > 0.02; shipTag.scale.setScalar(Math.max(0.01, hit));
    const grow = smooth(83.6, 85.6, g); bars.forEach(({ m, t, h, x }, i) => { const k = Math.max(0.02, smooth(i * 0.3, 0.7 + i * 0.3, grow)); m.scale.y = k; m.position.set(x, -0.028 + (h * k) / 2, 0); t.position.set(x, -0.028 + h * k + 0.024, 0.02); });
    for (const t of slips) { const k = smooth(83.4 + t.userData.i * 0.4, 84.6 + t.userData.i * 0.4, g); show(t, k); t.position.set(0.165 + t.userData.i * 0.008, mix(0.3, 0.115 - t.userData.i * 0.056, k), 0.01); t.rotation.z = (t.userData.i - 1) * -0.05; }
  }

  /* ================= 6. Skills: a cabinet of small drawers ================= */
  const cabinet = place(ROOM.left + 0.005, 1.42, 0.45, Math.PI / 2);
  const names = SKILLS.flatMap(([, list]) => list);
  const atlas = canvasTexture(1536, 1024, (g) => { names.forEach((n, i) => { const x = (i % 4) * 384, y = Math.floor(i / 4) * 128; g.fillStyle = "#efe4cd"; g.fillRect(x, y, 384, 128); g.strokeStyle = "#a08d6a"; g.lineWidth = 4; g.strokeRect(x + 10, y + 10, 364, 108); let s = 62; g.font = `700 ${s}px ${FACE}`; while (g.measureText(n).width > 340) g.font = `700 ${--s}px ${FACE}`; g.fillStyle = "#231a0c"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, x + 192, y + 70); }); });
  const labelMat = mat(0xffffff, 0.7, 0, { map: atlas, emissive: 0xffffff, emissiveMap: atlas, emissiveIntensity: 0.22 });
  const DW = 0.2, DH = 0.13, bodyGeo = worldUV(rbox(DW - 0.012, DH - 0.012, 0.13, 0.006, 3), 2.4, true), pullGeo = (() => { const g = new THREE.TorusGeometry(0.017, 0.0032, 8, 20, Math.PI); g.rotateZ(Math.PI); return g; })(), frameGeo = rbox(0.156, 0.062, 0.004, 0.0018);
  const cabinets = [false, true].map((tall) => {
    const root = new THREE.Group(); cabinet.add(root); const cells = []; let w, h, n = 0;
    if (!tall) { w = 0.27 + 6 * DW; h = 5 * DH; SKILLS.forEach(([, list], r) => list.forEach((_, c) => cells.push([-w / 2 + 0.27 + (c + 0.5) * DW, h / 2 - (r + 0.5) * DH, n++]))); } else { w = 3 * DW; const strip = 0.055; let y = 0; h = SKILLS.reduce((s, [, l]) => s + strip + Math.ceil(l.length / 3) * DH, 0); SKILLS.forEach(([, list]) => { y += strip; list.forEach((_, c) => cells.push([-w / 2 + ((c % 3) + 0.5) * DW, h / 2 - y - (Math.floor(c / 3) + 0.5) * DH, n++])); y += Math.ceil(list.length / 3) * DH; }); }
    const caseGeos = [[w + 0.05, 0.022, 0.17, 0, h / 2 + 0.013], [w + 0.05, 0.022, 0.17, 0, -h / 2 - 0.013], [0.022, h + 0.048, 0.17, -w / 2 - 0.013, 0], [0.022, h + 0.048, 0.17, w / 2 + 0.013, 0]].map(([bw, bh, bd, x, y]) => { const g = worldUV(rbox(bw, bh, bd, 0.006), 2.4, bw < bh); g.translate(x, y, 0.085); return g; });
    root.add(mesh(mergeGeometries(caseGeos), walnut), mesh(new THREE.BoxGeometry(w, h, 0.02), mat(0x120c08, 0.9), 0, 0, 0.03, false));
    let y = 0; SKILLS.forEach(([title, list], r) => { const t = plate(tall ? w - 0.02 : 0.25, 0.05, (g, cw, ch) => words(g, title, tall ? 8 : cw - 16, ch / 2 + 2, 42, GOLDC, 700, tall ? "left" : "right")); t.children[0].visible = false; t.position.set(tall ? 0 : -w / 2 + 0.128, tall ? h / 2 - y - 0.028 : h / 2 - (r + 0.5) * DH, 0.1); root.add(t); y += 0.055 + Math.ceil(list.length / 3) * DH; });
    const drawers = cells.map(([x, cy, i]) => {
      const d = new THREE.Group(); d.position.set(x, cy, 0.09); d.add(mesh(bodyGeo, walnut), mesh(frameGeo, brass, 0, 0.012, 0.066, false), mesh(pullGeo, brass, 0, -0.026, 0.068, false));
      const lg = new THREE.PlaneGeometry(0.148, 0.054), uv = lg.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 4) + uv.getX(k)) / 4, 1 - (Math.floor(i / 4) + 1 - uv.getY(k)) / 8); const l = mesh(lg, labelMat, 0, 0.012, 0.0688, false); d.add(l); root.add(d); d.userData = { i, pull: 0 };
      const used = search(names[i]).found.length > 0; // only drawers with a match open the search
      things.push({ object: d, label: used ? `Find ${names[i]} in my projects` : names[i], when: (g) => root.visible && g > 90 && g < 101, set: (k) => { d.userData.pull = k; }, click: used ? () => openSearch(names[i]) : undefined }); return d;
    });
    return { root, drawers, box: { w: w + 0.06, h: h + 0.06, x: 0, y: 0, z: 0.17 } };
  });
  function skillsAt(g, time, still, tall) {
    cabinet.visible = g > 86 && g < 104; if (!cabinet.visible) return;
    cabinets.forEach(({ root, drawers }, k) => { root.visible = !!k === tall; if (!root.visible) return; for (const d of drawers) { const { i, pull } = d.userData, wave = still ? 0 : bump((g - 92 - i * 0.12) / 2.2); d.position.z = 0.09 + wave * 0.085 + pull * 0.06; } });
  }

  /* ================= 7. Awards on the wall ================= */
  const awards = place(ROOM.right - 0.005, 1.5, 0.75, -Math.PI / 2);
  const cardArt = ([title, who, note], i) => (g, w, h) => {
    g.fillStyle = "#f2e8d3"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c79a45"; g.lineWidth = 5; g.strokeRect(22, 22, w - 44, h - 44); g.lineWidth = 1.5; g.strokeRect(32, 32, w - 64, h - 64);
    g.save(); g.translate(w / 2, 104); g.fillStyle = i === 0 ? "#f7b32b" : "#1d3550"; for (let k = 0; k < 16; k++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, -48); g.lineTo(9, 0); g.fill(); } g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); g.fillStyle = i === 0 ? "#1d3550" : "#f7b32b"; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); g.restore();
    words(g, i === 0 ? "2" : "\u2605", w / 2, 108, i === 0 ? 44 : 30, i === 0 ? "#f7b32b" : "#1d3550", 700, "center");
    let s = 48; g.font = `700 ${s}px ${FACE}`; while (g.measureText(title).width > w - 90) g.font = `700 ${--s}px ${FACE}`; words(g, title, w / 2, 206, s, "#1b140a", 700, "center"); words(g, who, w / 2, 258, 33, "#3f3422", 600, "center"); if (note) words(g, note, w / 2, 304, 27, "#6a5b42", 500, "center");
  };
  const FW = 0.4, FH = 0.275;
  const frames = AWARDS.map((item, i) => {
    const g = new THREE.Group(); awards.add(g); const e = 0.02;
    const geos = [[FW + e * 2, e, 0, FH / 2 + e / 2], [FW + e * 2, e, 0, -FH / 2 - e / 2], [e, FH, -FW / 2 - e / 2, 0], [e, FH, FW / 2 + e / 2, 0]].map(([w, h, x, y]) => { const b = worldUV(rbox(w, h, 0.026, 0.005), 3, w < h); b.translate(x, y, 0.014); return b; });
    g.add(mesh(mergeGeometries(geos), i % 2 ? dark : walnut)); const art = canvasTexture(520, 358, cardArt(item, i)); g.add(mesh(new THREE.PlaneGeometry(FW, FH), mat(0xffffff, 0.75, 0, { map: art, emissive: 0xffffff, emissiveMap: art, emissiveIntensity: 0.16 }), 0, 0, 0.012, false));
    things.push({ object: g, label: item[3] ? `Open: ${item[0]}` : item[0], when: (x) => x > 101 && x < 113, set: (k) => { g.position.z = k * 0.03; g.rotation.x = -k * 0.05; }, click: item[3] ? () => window.open(item[3], "_blank", "noopener") : undefined }); return g;
  });
  const cup = new THREE.Group(); awards.add(cup); const silver = new THREE.MeshPhysicalMaterial({ color: 0xe8edf4, roughness: 0.34, metalness: 0.72, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  cup.add(mesh(new THREE.LatheGeometry([[0, 0.055], [0.012, 0.056], [0.01, 0.09], [0.018, 0.1], [0.011, 0.112], [0.03, 0.13], [0.056, 0.17], [0.062, 0.225], [0.066, 0.25], [0.062, 0.25], [0.056, 0.2], [0, 0.14]].map((p) => new THREE.Vector2(...p)), 56), silver), mesh(rbox(0.1, 0.05, 0.1, 0.006, 4), mat(0x17120e, 0.3), 0, 0.027, 0));
  for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(0.031, 0.0045, 10, 28, Math.PI * 1.2), silver, s * 0.062, 0.2, 0); h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.4; cup.add(h); }
  const two = plate(0.05, 0.034, (g, w, h) => words(g, "2nd", w / 2, h / 2 + 1, 38, "#1c1304", 700, "center"), { body: brass, depth: 0.004, r: 0.0015 }); two.position.set(0, 0.027, 0.052); cup.add(two);
  const ledge = mesh(worldUV(rbox(0.24, 0.022, 0.15, 0.006, 4), 3.4), walnut); awards.add(ledge); cup.userData.size = 1.15;
  let awardTall;
  const layoutAwards = (tall) => { if (tall === awardTall) return; awardTall = tall; frames.forEach((f, i) => { if (tall) f.position.set(((i % 2) - 0.5) * 0.47, 0.2 - Math.floor(i / 2) * 0.345, 0); else f.position.set((i % 3) * 0.47 - 0.6, 0.18 - Math.floor(i / 3) * 0.35, 0); f.position.z = 0; }); const x = tall ? 0 : 0.79, y = tall ? 0.42 : -0.16; cup.position.set(x, y, 0.08); ledge.position.set(x, y - 0.012, 0.078); };

  /* ================= 8. Contact: morning, and a paper plane ================= */
  const morning = place(-0.15, 1.68, ROOM.back + 0.25);
  const planeGeo = new THREE.BufferGeometry(); planeGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.13, -0.075, 0.012, 0.08, -0.008, 0, 0.08, 0, 0, -0.13, 0.008, 0, 0.08, 0.075, 0.012, 0.08, 0, 0, -0.13, -0.008, 0, 0.08, 0, -0.036, 0.075, 0, 0, -0.13, 0, -0.036, 0.075, 0.008, 0, 0.08], 3)); planeGeo.computeVertexNormals();
  const glider = mesh(planeGeo, mat(0xfff4e0, 0.7, 0, { side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0.12 })); morning.add(glider); const fut = V();
  const flight = (t, o) => o.set(0.3 + Math.sin(t) * 0.52, 0.12 + Math.sin(t * 2 + 0.6) * 0.13, 0.32 + Math.cos(t) * 0.22);
  function contactAt(g, time, still) { const k = smooth(114, 117, g); morning.visible = k > 0.01; if (!morning.visible) return; const t = still ? 0.9 : time * 0.55; show(glider, k); flight(t, glider.position); morning.localToWorld(flight(t + 0.06, fut)); glider.lookAt(fut); glider.rotateY(Math.PI); glider.rotateZ(Math.cos(t) * 0.35); }

  /* ---------- Shared ---------- */
  // Each stop: its group, and the box (metres, in the group's own space) that the camera must fit beside or above the text
  const frame = { 2: [saathi, () => ({ w: 0.92, h: 0.94, x: 0.09, y: 0.02, z: 0.06 })], 1: [unat, () => ({ w: 0.96, h: 0.82, x: -0.02, y: 0.015 })], 5: [small, (tall) => (tall ? { w: 0.6, h: 0.82, x: 0, y: 0.195 } : { w: 1.16, h: 0.42, x: 0.01, y: 0.035 })], 6: [cabinet, (tall) => cabinets[+tall].box], 7: [awards, (tall) => (tall ? { w: 0.95, h: 1.42, x: 0, y: 0.02 } : { w: 1.74, h: 0.72, x: 0.06, y: 0.005, z: 0.05 })], 8: [morning, (tall) => ({ w: tall ? 1.5 : 1.75, h: 1.1, x: tall ? 0 : 0.1, y: 0 })] };
  return {
    things, frame,
    update(g, time, still, tall) { layoutAwards(tall); saathiAt(g, time); unatAt(g, time, still); smallAt(g, time, still, tall); skillsAt(g, time, still, tall); contactAt(g, time, still); parts.panel.emissiveIntensity = 0.95 * (1 - 0.8 * smooth(80, 83, g) * (1 - smooth(90, 92, g))); },
  };
}
