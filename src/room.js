// Stop 1: the room at night.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { V, MARIGOLD, FACE, rng, tex, pbr, model, mat, mesh, rbox, worldUV, tube, canvasTexture, pill, contact, clamp01 } from "./kit.js";
import { rainGlass } from "./window.js";

export const ROOM = { left: -3.25, right: 2.75, back: -2.2, front: 4.2, height: 2.75 };
const DESK = { x: -0.15, z: -1.72, w: 1.95, d: 0.8, top: 0.76 };
export const DOOR = { x: 1.88, w: 0.92, h: 2.08 };
const WIN = { x: -0.15, y: 1.68, w: 2.0, h: 1.2 };
export const LAPTOP = { x: -0.34, z: -1.52, tilt: -0.24, w: 0.33, d: 0.225, screenW: 0.306, screenH: 0.191 };

export async function buildRoom({ lite, portal }) {
  const room = new THREE.Group();
  const tick = [];                 // functions called every frame with (time, dt)
  const hover = {};                // name -> { hit, set(amount) }
  const add = (...o) => { room.add(...o); return o[0]; };
  const rnd = rng(7);

  const [lampM, chairM, shelfM, booksM, plantS, plantL, clockM, cameraM, frameM] = await Promise.all(
    ["desk_lamp_arm_01", "mid_century_lounge_chair", "steel_frame_shelves_03", "book_encyclopedia_set_01", "potted_plant_04", "potted_plant_02", "alarm_clock_01", "Camera_01", "hanging_picture_frame_01"].map(model));

  /* ---------- Shell ---------- */
  const wallMat = pbr("wall", 0.55, { color: 0x5b7ea6, normalScale: new THREE.Vector2(1.1, 1.1) });
  wallMat.roughness = 0.95;
  const back = new THREE.Shape([[ROOM.left, 0], [ROOM.right, 0], [ROOM.right, ROOM.height], [ROOM.left, ROOM.height]].map((p) => new THREE.Vector2(...p)));
  const hole = (x0, y0, x1, y1) => back.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map((p) => new THREE.Vector2(...p))));
  hole(WIN.x - WIN.w / 2, WIN.y - WIN.h / 2, WIN.x + WIN.w / 2, WIN.y + WIN.h / 2);
  hole(DOOR.x - DOOR.w / 2, 0.001, DOOR.x + DOOR.w / 2, DOOR.h);
  add(mesh(new THREE.ExtrudeGeometry(back, { depth: 0.2, bevelEnabled: false }), wallMat, 0, 0, ROOM.back - 0.2));
  const side = (x, turn) => { const m = mesh(worldUV(new THREE.PlaneGeometry(ROOM.front - ROOM.back, ROOM.height)), wallMat, x, ROOM.height / 2, (ROOM.front + ROOM.back) / 2); m.rotation.y = turn; m.castShadow = false; return add(m); };
  side(ROOM.left, Math.PI / 2); side(ROOM.right, -Math.PI / 2);
  const ceiling = add(mesh(new THREE.PlaneGeometry(6.6, 7), mat(0x39434f, 0.95), 0, ROOM.height, 1)); ceiling.rotation.x = Math.PI / 2; ceiling.castShadow = false;

  const floorMat = pbr("floor", 0.62, { color: 0x9c8f86, normalScale: new THREE.Vector2(0.9, 0.9) });
  floorMat.roughness = 0.72;
  const floor = add(mesh(worldUV(new THREE.PlaneGeometry(6.4, 6.6).rotateX(-Math.PI / 2)), floorMat, -0.1, 0, 1));
  floor.castShadow = false;

  const trim = mat(0x222a35, 0.45);
  const skirt = (w, x, z, turn = 0) => { const m = mesh(rbox(w, 0.12, 0.022, 0.006), trim, x, 0.06, z); m.rotation.y = turn; add(m); };
  skirt(DOOR.x - DOOR.w / 2 - 0.07 - ROOM.left, (ROOM.left + DOOR.x - DOOR.w / 2 - 0.07) / 2, ROOM.back + 0.011);
  skirt(6.4, ROOM.left + 0.011, 1, Math.PI / 2); skirt(6.4, ROOM.right - 0.011, 1, Math.PI / 2);

  /* ---------- Window ---------- */
  const frameMat = mat(0x1a212b, 0.38, 0.1);
  const win = new THREE.Group(); win.position.set(WIN.x, WIN.y, ROOM.back); add(win);
  const glass = rainGlass(WIN.w, WIN.h, lite); glass.position.z = -0.09; win.add(glass);
  tick.push((t) => { glass.userData.uniforms.uTime.value = t; });
  for (const [w, h, x, y] of [[WIN.w + 0.02, 0.055, 0, WIN.h / 2 - 0.02], [WIN.w + 0.02, 0.055, 0, -WIN.h / 2 + 0.02], [0.055, WIN.h, -WIN.w / 2 + 0.02, 0], [0.055, WIN.h, WIN.w / 2 - 0.02, 0], [0.042, WIN.h, WIN.w * 0.17, 0]]) win.add(mesh(rbox(w, h, 0.06, 0.008), frameMat, x, y, -0.075));
  win.add(mesh(rbox(0.03, WIN.h, 0.04, 0.006), frameMat, WIN.w * 0.17, 0, -0.055));
  win.add(mesh(rbox(WIN.w + 0.02, 0.035, 0.16, 0.01), trim, 0, -WIN.h / 2 - 0.012, -0.02));
  win.add(mesh(rbox(0.018, 0.1, 0.02, 0.005), mat(0xb9b2a5, 0.3, 1), WIN.w * 0.17, -0.06, -0.025));

  // Curtains: a sine-folded cloth on each side, on a brass rail
  const cloth = pbr("wool", [2.2, 3], { color: 0x8496ab, side: THREE.DoubleSide });
  const curtain = (cx, w, seed) => {
    const g = new THREE.PlaneGeometry(w, 1.92, 90, 14), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w + 0.5, v = p.getY(i) / 1.92 + 0.5;
      const fold = Math.sin(u * 31 + seed) * 0.032 + Math.sin(u * 17 + seed * 2 + v * 0.8) * 0.018;
      p.setZ(i, fold * (0.65 + 0.5 * (1 - v)));
      p.setX(i, p.getX(i) * (1 + 0.1 * (1 - v)));
    }
    g.computeVertexNormals();
    const m = mesh(g, cloth, cx, 1.5, ROOM.back + 0.13); add(m); return m;
  };
  const curtainL = curtain(WIN.x - WIN.w / 2 - 0.1, 0.42, 1), curtainR = curtain(WIN.x + WIN.w / 2 - 0.02, 0.3, 4);
  const brass = mat(0xb98a3c, 0.32, 1);
  const rail = mesh(new THREE.CylinderGeometry(0.012, 0.012, WIN.w + 0.85, 16), brass, WIN.x, 2.47, ROOM.back + 0.13); rail.rotation.z = Math.PI / 2; add(rail);
  for (const s of [-1, 1]) add(mesh(new THREE.SphereGeometry(0.024, 20, 14), brass, WIN.x + s * (WIN.w + 0.86) / 2, 2.47, ROOM.back + 0.13));

  /* ---------- Desk ---------- */
  const walnut = pbr("walnut", 1, { color: 0xb07c50 });
  walnut.roughness = 0.62;
  const black = mat(0x14171c, 0.42, 0.85);
  const desk = new THREE.Group(); desk.position.set(DESK.x, 0, DESK.z); add(desk);
  desk.add(mesh(worldUV(rbox(DESK.w, 0.038, DESK.d, 0.009, 4), 1.15, true), walnut, 0, DESK.top - 0.019, 0));
  for (const s of [-1, 1]) {
    const leg = (x0, z0, x1, z1) => { const a = V(x0, DESK.top - 0.05, z0), b = V(x1, 0.012, z1), l = a.distanceTo(b), m = mesh(rbox(0.042, l, 0.024, 0.004), black); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), a.clone().sub(b).normalize()); desk.add(m); };
    leg(s * 0.8, -0.26, s * 0.87, -0.34); leg(s * 0.8, 0.26, s * 0.87, 0.34);
    desk.add(mesh(rbox(0.05, 0.03, 0.62, 0.006), black, s * 0.8, DESK.top - 0.055, 0));
  }
  const drawer = mesh(worldUV(rbox(0.52, 0.12, 0.5, 0.006), 1.15, true), walnut, 0.52, DESK.top - 0.1, 0.1); desk.add(drawer);
  const pull = mesh(rbox(0.14, 0.012, 0.018, 0.005), brass, 0.52, DESK.top - 0.1, 0.36); desk.add(pull);
  const pad = mesh(rbox(0.86, 0.004, 0.36, 0.002), pbr("wool", 3, { color: 0x2c333d }), -0.08, DESK.top + 0.002, 0.17); desk.add(pad);

  /* ---------- Laptop ---------- */
  const alu = new THREE.MeshPhysicalMaterial({ color: 0x4a5059, roughness: 0.5, metalness: 0.95 });
  const laptop = new THREE.Group(); laptop.position.set(LAPTOP.x, DESK.top + 0.0045, LAPTOP.z); add(laptop);
  laptop.add(contact(0.44, 0.33, 0.75)); laptop.children[0].position.y = 0.0006;
  laptop.add(mesh(rbox(LAPTOP.w, 0.011, LAPTOP.d, 0.0052, 4), alu, 0, 0.0065, 0));
  const deck = mesh(rbox(0.286, 0.0012, 0.108, 0.0005), mat(0x0a0b0d, 0.6), 0, 0.0122, -0.034); laptop.add(deck);
  const legends = canvasTexture(1024, 384, (g, w, h) => {
    g.fillStyle = "#101216"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffe9c4"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 26px ${FACE}`;
    const rows = ["`1234567890-=⌫", "⇥QWERTYUIOP[]\\", "⇪ASDFGHJKL;'⏎⏎", "⇧ZXCVBNM,./⇧↑ "];
    rows.forEach((r, y) => [...r].forEach((c, x) => g.fillText(c, ((x + 0.5) * w) / 14, ((y + 0.5) * h) / 5)));
  });
  const keyMat = mat(0x15171b, 0.55); keyMat.map = legends; keyMat.color.set(0xffffff); keyMat.emissive.set(0xffd79a); keyMat.emissiveMap = legends; keyMat.emissiveIntensity = 0.55;
  const keyGeos = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) {
    if (r === 4 && c > 3 && c < 9) { if (c === 4) { const g = rbox(0.0925, 0.0022, 0.0172, 0.0016, 2); g.translate(-0.143 + 6.5 * 0.0204, 0.0136, -0.0786 + r * 0.0212); g.attributes.uv.array.fill(0.02); keyGeos.push(g); } continue; }
    const g = rbox(0.0172, 0.0022, 0.0178, 0.0016, 2), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (c + 0.5 + p.getX(i) / 0.0204) / 14, 1 - (r + 0.5 + p.getZ(i) / 0.0212) / 5);
    g.translate(-0.143 + (c + 0.5) * 0.0204, 0.0136, -0.0786 + r * 0.0212); keyGeos.push(g);
  }
  const keys = mesh(mergeGeometries(keyGeos), keyMat); keys.castShadow = false; laptop.add(keys);
  laptop.add(mesh(rbox(0.108, 0.0008, 0.062, 0.0004), new THREE.MeshPhysicalMaterial({ color: 0x4d535b, roughness: 0.22, metalness: 0.9 }), 0, 0.0122, 0.068));
  const lid = new THREE.Group(); lid.position.set(0, 0.012, -LAPTOP.d / 2 + 0.003); lid.rotation.x = LAPTOP.tilt; laptop.add(lid);
  lid.add(mesh(rbox(LAPTOP.w, 0.216, 0.006, 0.0029, 4), alu, 0, 0.112, -0.0032));
  const bezel = mesh(rbox(LAPTOP.w - 0.006, 0.21, 0.001, 0.0005), new THREE.MeshPhysicalMaterial({ color: 0x030405, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 }), 0, 0.112, 0.0002); lid.add(bezel);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(LAPTOP.screenW, LAPTOP.screenH), portal); screen.position.set(0, 0.1135, 0.0011); lid.add(screen);
  const hinge = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.25, 16), black, 0, 0.012, -LAPTOP.d / 2 + 0.003); hinge.rotation.z = Math.PI / 2; laptop.add(hinge);

  /* ---------- Monitor ---------- */
  const monitor = new THREE.Group(); monitor.position.set(0.36, DESK.top, -1.86); monitor.rotation.y = -0.2; add(monitor);
  const code = canvasTexture(1280, 740, drawCode);
  const panel = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.9, emissive: 0xffffff, emissiveMap: code, emissiveIntensity: 0.95, envMapIntensity: 0.15 });
  monitor.add(mesh(rbox(0.635, 0.372, 0.018, 0.007, 4), mat(0x0c0e11, 0.4, 0.3), 0, 0.36, 0));
  monitor.add(mesh(rbox(0.36, 0.22, 0.03, 0.012, 4), mat(0x101318, 0.5, 0.3), 0, 0.35, -0.018));
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.618, 0.352), panel); display.position.set(0, 0.363, 0.0093); monitor.add(display);
  monitor.add(mesh(rbox(0.05, 0.26, 0.018, 0.006), alu, 0, 0.14, -0.035));
  monitor.add(mesh(rbox(0.25, 0.009, 0.19, 0.004, 4), alu, 0, 0.0046, -0.02));
  const mc = contact(0.36, 0.3, 0.7); mc.position.y = 0.001; monitor.add(mc);
  const note = (x, y, r, lines) => { const m = mesh(new THREE.PlaneGeometry(0.052, 0.052, 1, 6), mat(0xffffff, 0.9, 0, { side: THREE.DoubleSide, map: canvasTexture(128, 128, (g) => { g.fillStyle = "#f7c24f"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#5b430f"; g.lineWidth = 5; for (let i = 0; i < lines; i++) { g.beginPath(); g.moveTo(20, 40 + i * 24); g.lineTo(104 - ((i * 37) % 45), 38 + i * 24); g.stroke(); } }) }), x, y, 0.0125); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (0.026 - p.getY(i)) ** 2 * 3.2); m.geometry.computeVertexNormals(); m.rotation.z = r; monitor.add(m); };
  note(0.275, 0.205, 0.06, 3); note(0.215, 0.198, -0.05, 2);

  /* ---------- Lamp ---------- */
  const lamp = new THREE.Group(); lamp.position.set(-0.8, DESK.top + 0.05, -1.99); lamp.rotation.y = -1.9; lamp.add(lampM); add(lamp);

  /* ---------- Things on the desk ---------- */
  const ceramic = new THREE.MeshPhysicalMaterial({ color: 0x24384a, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  const mug = new THREE.Group(); mug.position.set(-0.66, DESK.top + 0.004, -1.4); mug.rotation.y = -0.7; add(mug);
  mug.add(mesh(new THREE.LatheGeometry([[0, 0], [0.031, 0], [0.036, 0.004], [0.0395, 0.03], [0.041, 0.09], [0.0398, 0.0925], [0.038, 0.09], [0.036, 0.03], [0.03, 0.01], [0, 0.009]].map((p) => new THREE.Vector2(...p)), 48), ceramic));
  const handle = mesh(new THREE.TorusGeometry(0.024, 0.0055, 12, 30, Math.PI * 1.15), ceramic, 0.039, 0.048, 0); handle.rotation.z = -Math.PI * 0.57; mug.add(handle);
  const coffee = mesh(new THREE.CircleGeometry(0.0375, 40), mat(0x1a0d06, 0.08), 0, 0.078, 0); coffee.rotation.x = -Math.PI / 2; mug.add(coffee);
  const mugC = contact(0.13, 0.13, 0.7); mugC.position.y = 0.0004; mug.add(mugC);
  const steam = steamPlane(); steam.position.set(-0.66, DESK.top + 0.19, -1.4); add(steam); tick.push((t) => { steam.material.uniforms.uTime.value = t; });
  const book = (w, h, d, color, x, y, z, turn) => { const g = new THREE.Group(); g.add(mesh(rbox(w, 0.003, d, 0.0014), mat(color, 0.7), 0, 0.0015, 0), mesh(rbox(w, 0.003, d, 0.0014), mat(color, 0.7), 0, h - 0.0015, 0), mesh(rbox(0.004, h, d, 0.0018), mat(color, 0.7), -w / 2 + 0.002, h / 2, 0), mesh(new THREE.BoxGeometry(w - 0.008, h - 0.006, d - 0.008), mat(0xcdbf9f, 0.95), 0, h / 2, 0)); g.position.set(x, y, z); g.rotation.y = turn; return g; };
  const redBook = book(0.15, 0.024, 0.21, 0x8d2f1f, 0.62, DESK.top, -1.5, 0.35); room.userData.redBook = redBook;
  add(redBook, book(0.14, 0.018, 0.2, 0x1e4a45, 0.622, DESK.top + 0.024, -1.505, 0.2));
  const clock = clockM; clock.position.set(0.71, DESK.top + 0.001, -1.86); clock.rotation.y = -0.35; add(clock);
  plantS.position.set(-1.0, DESK.top, -1.5); plantS.scale.setScalar(0.78); add(plantS);
  const pen = mesh(new THREE.CylinderGeometry(0.0038, 0.0032, 0.14, 12), brass, 0.6, DESK.top + 0.0462, -1.5); pen.rotation.set(Math.PI / 2, 0, 0.7); add(pen);
  add(tube([V(0.36, 0.86, -1.93), V(0.42, 0.7, -2.12), V(0.3, 0.3, -2.14), V(-0.2, 0.08, -2.12), V(-0.8, 0.02, -2.1)], 0.004, black), tube([V(-0.8, 0.78, -2.02), V(-0.86, 0.66, -2.13), V(-0.93, 0.2, -2.13), V(-0.8, 0.02, -2.1)], 0.004, black));

  /* ---------- Shelf, books and picture ---------- */
  const shelf = new THREE.Group(); shelf.position.set(-2.42, 0, -1.93); shelf.scale.setScalar(0.76); shelf.add(shelfM); add(shelf);
  room.userData.shelf = shelfM;
  const spines = canvasTexture(1024, 256, (g, w, h) => {
    const tones = ["#7b2d20", "#1f4742", "#c08a2c", "#2c3a55", "#8b7a5c", "#40201c", "#5c6a50", "#a8a294", "#23272f", "#9a5a2b"];
    for (let i = 0; i < 16; i++) { const x = i * 64; g.fillStyle = tones[(i * 7) % 10]; g.fillRect(x, 0, 64, h); g.fillStyle = "rgba(255,226,170,.72)"; if (i % 3 === 0) { g.fillRect(x + 6, 30, 52, 5); g.fillRect(x + 6, 212, 52, 5); } g.save(); g.translate(x + 32, 128); g.rotate(-Math.PI / 2); for (let k = 0; k < 2 + (i % 3); k++) g.fillRect(-60 + k * 36, -6, 26, 11); g.restore(); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, 0, 5, h); g.fillRect(x + 59, 0, 5, h); }
  });
  const spineMat = mat(0xffffff, 0.68); spineMat.map = spines; const pages = mat(0xbfb08e, 0.95);
  const rows = [];
  const bookRow = (x, y, z, length, tallest) => {
    const geos = [], ends = [];
    for (let u = 0; u < length;) {
      const w = 0.018 + rnd() * 0.026, h = tallest * (0.74 + rnd() * 0.26), d = 0.15 + rnd() * 0.04, k = Math.floor(rnd() * 16);
      if (u + w > length) break;
      const g = rbox(w - 0.0015, h, d, 0.003, 2), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (k + 0.5 + (p.getX(i) / w) * 0.96) / 16, p.getY(i) / h + 0.5);
      const lean = rnd() < 0.08 ? -0.1 : 0; g.rotateZ(lean); g.translate(u + w / 2, h / 2, (0.18 - d) / 2 + rnd() * 0.012); geos.push(g);
      const q = new THREE.BoxGeometry(w - 0.008, 0.002, d - 0.012); q.translate(u + w / 2, h + 0.0002, (0.18 - d) / 2); ends.push(q);
      u += w + (lean ? 0.018 : 0);
    }
    const a = mesh(mergeGeometries(geos), spineMat, x, y, z), b = mesh(mergeGeometries(ends), pages, x, y, z, false); rows.push(a); add(a, b);
  };
  bookRow(-3.15, 0.975, -1.86, 0.44, 0.25); bookRow(-2.38, 0.832, -1.86, 0.52, 0.3); bookRow(-2.02, 1.34, -1.86, 0.5, 0.27); bookRow(-3.1, 1.735, -1.86, 0.34, 0.24);
  booksM.position.set(-3.1, 0.485, -1.86); add(booksM);
  cameraM.position.set(-2.24, 1.337, -1.84); cameraM.rotation.y = 0.35; cameraM.scale.setScalar(1.15); add(cameraM);
  const vase = mesh(new THREE.LatheGeometry([[0, 0], [0.045, 0], [0.066, 0.05], [0.07, 0.1], [0.05, 0.165], [0.027, 0.2], [0.03, 0.225], [0.024, 0.224], [0.02, 0.2], [0, 0.19]].map((p) => new THREE.Vector2(...p)), 48), new THREE.MeshPhysicalMaterial({ color: 0xc98e2c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2 }), -2.56, 0.975, -1.86); add(vase);
  const box = mesh(worldUV(rbox(0.36, 0.26, 0.32, 0.02, 4), 3), pbr("wool", 1, { color: 0x8a7350 }), -1.94, 0.605, -1.9); add(box);
  add(mesh(rbox(0.09, 0.03, 0.006, 0.003), mat(0x2a2016, 0.6), -1.94, 0.645, -1.737));
  const fern = plantS.clone(); fern.scale.setScalar(0.95); fern.position.set(-1.64, 0.832, -1.86); fern.rotation.y = 1.7; add(fern);
  add(book(0.16, 0.026, 0.22, 0x2c3a55, -2.56 + 0.0, 1.735, -1.86, 1.4), book(0.15, 0.02, 0.21, 0xa8742a, -2.56, 1.761, -1.86, 1.2));
  // Warm strips under the shelves
  const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.3, 1.02, 0.28) });
  for (const [x, y, w] of [[-1.935, 1.302, 0.86], [-2.81, 1.682, 0.66], [-1.935, 1.682, 0.86], [-2.81, 0.94, 0.66]]) add(mesh(rbox(w, 0.006, 0.012, 0.002), strip, x, y, -2.05, false));
  const picture = frameM; picture.position.set(-1.92, 2.16, ROOM.back + 0.004); picture.scale.setScalar(0.72); add(picture);
  const art = canvasTexture(420, 600, (g, w, h) => {
    g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, w, h); g.fillStyle = "#15304a"; g.fillRect(34, 34, w - 68, h - 68);
    g.fillStyle = "#f7b32b"; g.beginPath(); g.arc(w * 0.6, 220, 84, 0, 7); g.fill();
    [["#2f5a72", 330, 40], ["#1f4258", 390, 56], ["#c56a35", 455, 34], ["#0c1c2c", 500, 26]].forEach(([c, y, a], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(34, h - 34); for (let x = 34; x <= w - 34; x += 6) g.lineTo(x, y + Math.sin(x * 0.014 + i * 1.9) * a); g.lineTo(w - 34, h - 34); g.fill(); });
  });
  const print = mesh(new THREE.PlaneGeometry(0.385, 0.56), mat(0xffffff, 0.75), -1.92, 2.16, ROOM.back + 0.034, false); print.material.map = art; print.receiveShadow = true; add(print);
  // A second print on the wall beside the door
  const frame2 = frameM.clone(); frame2.position.set(ROOM.right - 0.004, 1.62, -1.42); frame2.rotation.y = -Math.PI / 2; frame2.scale.setScalar(0.72); add(frame2);
  const art2 = canvasTexture(420, 600, (g, w, h) => {
    g.fillStyle = "#e9dcc0"; g.fillRect(0, 0, w, h); g.fillStyle = "#10202f"; g.fillRect(34, 34, w - 68, h - 68); g.save(); g.beginPath(); g.rect(34, 34, w - 68, h - 68); g.clip();
    g.lineWidth = 13; for (let i = 1; i < 9; i++) { g.strokeStyle = i % 3 === 0 ? "#c56a35" : i % 2 ? "#f7b32b" : "#2f5a72"; g.beginPath(); g.arc(w / 2, 470, i * 48, Math.PI, 0); g.stroke(); }
    g.fillStyle = "#f7b32b"; g.beginPath(); g.arc(w / 2, 470, 17, 0, 7); g.fill(); g.restore();
  });
  const print2 = mesh(new THREE.PlaneGeometry(0.385, 0.56), mat(0xffffff, 0.75), ROOM.right - 0.034, 1.62, -1.42, false); print2.rotation.y = -Math.PI / 2; print2.material.map = art2; print2.receiveShadow = true; add(print2);
  lampM.traverse((o) => { if (o.material?.name === "desk_lamp_arm_01") o.material.color.setRGB(1, 1.4, 0.75); });

  /* ---------- Chair, rug, big plant ---------- */
  const rug = add(mesh(worldUV(rbox(2.3, 0.014, 1.55, 0.007, 3), 2.6), pbr("wool", 1, { color: 0xb58a4a, normalScale: new THREE.Vector2(1.6, 1.6) }), 0.25, 0.007, -0.15)); rug.rotation.y = -0.07;
  const band = pbr("wool", 1, { color: 0x243142 });
  for (const z of [-0.68, 0.68]) { const s = mesh(worldUV(rbox(2.24, 0.004, 0.06, 0.002), 2.6), band, 0, 0.0085, z); rug.add(s); }
  const chair = new THREE.Group(); chair.position.set(1.12, 0.013, -0.5); chair.rotation.y = -0.95; chair.scale.setScalar(0.87); chair.add(chairM); chairM.traverse((o) => { if (o.isMesh) { o.material.envMapIntensity = 0.55; o.material.normalScale?.setScalar(0.75); } }); add(chair);
  const cc = contact(1.05, 1.05, 0.7); cc.position.set(1.12, 0.0165, -0.5); add(cc);
  plantL.position.set(1.16, 0, -1.86); plantL.rotation.y = 0.8; plantL.scale.setScalar(1.0); add(plantL);
  const pc = contact(0.62, 0.62, 0.8); pc.position.set(1.16, 0.002, -1.86); add(pc);

  /* ---------- Door ---------- */
  const door = buildDoor(); door.group.position.set(DOOR.x, 0, ROOM.back); add(door.group);

  /* ---------- Light ---------- */
  const warm = 0xffb064;
  lamp.updateMatrixWorld(true);
  const head = V(0, 0.665, -0.2).applyMatrix4(lamp.matrixWorld), aimAt = V(-0.3, DESK.top, -1.45);
  lampM.traverse((o) => { if (o.material?.name === "desk_lamp_arm_01_light") { o.castShadow = false; o.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); room.userData.bulbGlass = o; } });
  const bulb = new THREE.SpotLight(warm, 13, 7, 1.12, 0.75, 1.6);
  bulb.position.copy(head); bulb.target.position.copy(aimAt);
  bulb.castShadow = true; bulb.shadow.mapSize.setScalar(lite ? 1024 : 2048); bulb.shadow.camera.near = 0.05; bulb.shadow.camera.far = 6; bulb.shadow.bias = -0.0006; bulb.shadow.normalBias = 0.006; bulb.shadow.radius = 5;
  add(bulb, bulb.target);
  const bounce = new THREE.PointLight(0xff9d50, 2.5, 6, 1.7); bounce.position.set(-0.42, 1.02, -1.3); add(bounce);
  const moon = new THREE.SpotLight(0x86aaf0, 72, 13, 0.5, 0.85, 1.4);
  moon.position.set(-1.6, 3.5, -5.2); moon.target.position.set(0.6, 0, 0.4); moon.castShadow = true; moon.shadow.mapSize.setScalar(lite ? 512 : 1024); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.01; moon.shadow.radius = 6; moon.shadow.camera.near = 1; moon.shadow.camera.far = 12;
  add(moon, moon.target);
  const shelfGlow = new THREE.PointLight(0xffa04a, 1.7, 2.6, 1.6); shelfGlow.position.set(-2.2, 1.5, -1.55); add(shelfGlow);
  const hall = new THREE.PointLight(0xffb878, 1.7, 3.4, 1.6); hall.position.set(DOOR.x, 1.5, -1.75); add(hall);
  const fill = new THREE.HemisphereLight(0x5b86c4, 0x1c1a20, 1.5); add(fill);

  /* ---------- Lamp beam and dust ---------- */
  const axis = aimAt.clone().sub(head).normalize(), reach = 0.72;
  const coneGeo = new THREE.CylinderGeometry(0.075, 0.62, reach, 64, 1, true); coneGeo.translate(0, -reach / 2, 0);
  const cone = new THREE.Mesh(coneGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uPower: { value: 1 } },
    vertexShader: "varying float vY; varying vec3 vN, vV; void main(){ vY = -position.y / 0.72; vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform float uPower; varying float vY; varying vec3 vN, vV; void main(){ float f = clamp(abs(dot(vN, vV)) / max(length(vN) * length(vV), 1e-5), 1e-4, 1.); gl_FragColor = vec4(vec3(1., .62, .27) * pow(f, 2.2) * pow(clamp(1. - vY, 0., 1.), 1.6) * .22 * uPower, 1.); }",
  }));
  cone.position.copy(head); cone.quaternion.setFromUnitVectors(V(0, -1, 0), axis); add(cone);
  const count = lite ? 220 : 620, dustPos = new Float32Array(count * 3), seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const wide = i % 4 === 0;
    dustPos.set(wide ? [-2.6 + rnd() * 5, 0.2 + rnd() * 2.2, -2 + rnd() * 3.6] : [-1.15 + rnd() * 1.7, 0.78 + rnd() * 0.75, -2 + rnd() * 1.2], i * 3); seeds[i] = rnd();
  }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3)); dustGeo.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 1 }, uHead: { value: head }, uAxis: { value: axis }, uScale: { value: 900 } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float uTime, uPower, uScale; uniform vec3 uHead, uAxis; varying float vA;
      void main() {
        vec3 p = position; float t = uTime * .16 + seed * 40.;
        p += vec3(sin(t) + .5 * sin(t * 2.3 + seed * 9.), sin(t * .7 + 2.) + .4 * sin(t * 1.9), cos(t * .8 + seed)) * .055;
        vec3 d = p - uHead; float along = dot(d, uAxis), off = length(d - uAxis * along);
        float inside = smoothstep(.12 + along * .75, along * .35, off) * smoothstep(-.02, .1, along);
        vec4 m = modelViewMatrix * vec4(p, 1.);
        vA = (inside * 2.4 * uPower * exp(-along * 1.2) + .05) * (.35 + .65 * fract(seed * 77.)) * smoothstep(.1, .5, -m.z) * (.7 + .3 * sin(uTime * 1.3 + seed * 60.));
        gl_PointSize = clamp(uScale * mix(.0016, .0052, fract(seed * 13.) * fract(seed * 13.)) / -m.z, 1.2, 9.);
        gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: "varying float vA; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .74, .42) * smoothstep(.5, .08, d) * vA, 1.); }",
  }));
  dust.frustumCulled = false; add(dust);
  tick.push((t) => { dust.material.uniforms.uTime.value = t; });
  Object.assign(room.userData, { cone, dust });

  const lights = { bulb, bounce, moon, shelfGlow, hall, fill };
  const NIGHT = new THREE.Color(0x86aaf0), SUN = new THREE.Color(0xffb46a), SKY = new THREE.Color(0x5b86c4), MORNING = new THREE.Color(0xe8b48c);
  let lampPower = 1, lampGoal = 1;
  tick.push((t, dt) => {
    lampPower += (lampGoal - lampPower) * Math.min(1, dt * 8);
    const day = parts.dawn, k = lampPower * (1 - day * 0.92); bulb.intensity = 13 * k; bounce.intensity = 2.5 * k;
    if (room.userData.cone) room.userData.cone.material.uniforms.uPower.value = k;
    if (room.userData.dust) room.userData.dust.material.uniforms.uPower.value = k;
    if (room.userData.bulbGlass) room.userData.bulbGlass.material.color.setRGB(7 * k + 0.2, 4.1 * k + 0.12, 1.7 * k + 0.06);
    // Morning: the moonlight turns into sun, the sky light warms up
    glass.userData.uniforms.uDawn.value = day; moon.color.copy(NIGHT).lerp(SUN, day); moon.intensity = 72 + day * 210; fill.intensity = 1.5 + day * 1.5; fill.color.copy(SKY).lerp(MORNING, day);
  });
  const toggleLamp = () => { lampGoal = lampGoal ? 0 : 1; };

  const parts = { desk, drawer, pull, dawn: 0, laptop, lid, screen, monitor, panel, lamp, mug, chair, shelf, glass, curtainL, curtainR, plantL, plantS, clock, picture, floor, floorMat, door, keyMat, rug };
  room.updateMatrixWorld(true);
  parts.screenCentre = new THREE.Vector3().setFromMatrixPosition(screen.matrixWorld);
  /* ---------- Hover ---------- */
  const atRoom = () => true;
  // Invisible box, so that the books on the shelf count as the shelf
  const shelfArea = add(new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.95, 0.45), new THREE.MeshBasicMaterial({ visible: false }))); shelfArea.position.set(-2.32, 1, -1.9);
  const bookX = redBook.position.x, bookZ = redBook.position.z;
  const things = [
    { object: laptop, label: "NetraX", go: 3, when: atRoom, set: (a) => { parts.laptopGlow = a; keyMat.emissiveIntensity = 0.55 + a * 1.4; } },
    { object: monitor, label: "U-NAT", go: 1, when: atRoom, set: (a) => {  monitor.rotation.y = -0.2 - a * 0.05; } },
    { object: lamp, label: "Lamp on or off", click: toggleLamp, when: atRoom, set: (a) => { lampM.rotation.y = a * 0.05; } },
    { object: shelfArea, label: "UPSC Saathi", go: 2, when: (g) => g < 21 },
    { object: drawer, label: "Smaller projects", go: 5, set: () => {} },
    { object: chair, when: atRoom, set: (a) => { chair.rotation.y = -0.95 + a * 0.16; } },
    { object: redBook, when: atRoom, set: (a) => { redBook.position.set(bookX + a * 0.02, DESK.top + a * 0.0, bookZ + a * 0.05); redBook.rotation.y = 0.35 + a * 0.25; } },
    { object: clock, when: atRoom, set: (a) => { clock.rotation.z = Math.sin(a * 12) * 0.07 * (1 - a * 0.6); } },
    { object: plantL, when: atRoom, set: (a) => { plantL.rotation.z = Math.sin(a * Math.PI) * 0.03; plantL.rotation.y = 0.8 + a * 0.12; } },
    { object: cameraM, when: atRoom, set: (a) => { cameraM.rotation.y = 0.35 - a * 0.3; cameraM.position.z = -1.84 + a * 0.05; } },
    { object: door.group, label: "Mogha Security", go: 4, when: (g) => g < 64 || g > 79, set: (a) => { door.knob.rotation.z = -a * 0.4; door.uniforms.uGlow.value = 1 + a * 0.35; } },
  ];
  return { room, tick, things, lights, parts };
}

function drawCode(g, w, h) {
  g.fillStyle = "#0b1119"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#0f1722"; g.fillRect(0, 0, 210, h); g.fillRect(0, 0, w, 44);
  g.font = `600 19px ${FACE}`; g.fillStyle = "#7f92aa"; g.fillText("search.js", 236, 29);
  g.fillStyle = "#f7b32b"; g.fillRect(222, 41, 110, 3);
  ["src", "  search.js", "  rank.js", "  index.js", "tests", "  search.test.js", "README.md"].forEach((s, i) => { g.fillStyle = i === 1 ? "#f3e3c0" : "#5f7189"; g.fillText(s.trim(), 22 + (s.startsWith(" ") ? 18 : 0), 84 + i * 32); });
  const src = `// BM25: rank documents for a query
const K1 = 1.5, B = 0.75;

export function score(terms, doc, stats) {
  let total = 0;
  for (const term of terms) {
    const tf = doc.count(term);
    if (!tf) continue;
    const df = stats.docsWith(term);
    const idf = Math.log(1 + (stats.n - df + 0.5)
      / (df + 0.5));
    const length = 1 - B + B * doc.length
      / stats.average;
    total += idf * tf * (K1 + 1)
      / (tf + K1 * length);
  }
  return total;
}`.split("\n");
  g.font = "500 21px ui-monospace, Menlo, Consolas, monospace";
  src.forEach((line, i) => {
    const y = 84 + i * 35; g.fillStyle = "#34445a"; g.fillText(String(i + 1).padStart(2), 226, y);
    let x = 272;
    for (const part of line.split(/(\/\/.*|\b(?:const|let|for|of|if|continue|return|export|function)\b|\b\d[\d.]*\b)/)) {
      if (!part) continue;
      g.fillStyle = part.startsWith("//") ? "#5f7a6b" : /^(const|let|for|of|if|continue|return|export|function)$/.test(part) ? "#f7b32b" : /^\d/.test(part) ? "#e98a5b" : "#c9d6e6";
      g.fillText(part, x, y); x += g.measureText(part).width;
    }
  });
}

function steamPlane() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0.,0.,0.,1.); c.xy += position.xy; gl_Position = projectionMatrix * c; }",
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 p = vUv; p.x += (n(vec2(p.y * 3. - uTime * .35, 2.)) - .5) * .5 * p.y;
        float a = smoothstep(.32, 0., abs(p.x - .5)) * n(vec2(p.x * 7., p.y * 4. - uTime * .55)) * n(vec2(p.x * 3. + 5., p.y * 2.5 - uTime * .3));
        gl_FragColor = vec4(vec3(1., .82, .62) * a * smoothstep(0., .15, p.y) * smoothstep(1., .35, p.y) * .32, 1.); }`,
  }));
  return m;
}

// Panelled door with a frosted pane. The hall behind it is lit; a figure can walk past (uWalk from 0 to 1).
function buildDoor() {
  const group = new THREE.Group();
  const paint = mat(0x2b3644, 0.42); paint.normalMap = tex("walnut_nor", [1, 2.2]); paint.normalScale = new THREE.Vector2(0.5, 0.5);
  const leaf = new THREE.Group(); leaf.position.z = -0.07; group.add(leaf);
  const w = DOOR.w - 0.02, h = DOOR.h - 0.015, pw = 0.5, py = 1.36, ph = 1.02;
  const box = (bw, bh, x, y, d = 0.045, z = 0) => { const m = mesh(rbox(bw, bh, d, 0.004), paint, x, y, z); leaf.add(m); return m; };
  const sideW = (w - pw) / 2;
  box(sideW, h, -(pw + sideW) / 2, h / 2); box(sideW, h, (pw + sideW) / 2, h / 2);
  box(pw + 0.01, h - (py + ph / 2), 0, (h + py + ph / 2) / 2); box(pw + 0.01, py - ph / 2, 0, (py - ph / 2) / 2);
  for (const [bw, bh, x, y] of [[pw + 0.05, 0.028, 0, py + ph / 2], [pw + 0.05, 0.028, 0, py - ph / 2], [0.028, ph, -pw / 2, py], [0.028, ph, pw / 2, py]]) box(bw, bh, x, y, 0.062);
  for (const [bw, bh, x, y] of [[pw, 0.02, 0, 0.7], [pw, 0.02, 0, 0.18], [0.02, 0.52, -pw / 2, 0.44], [0.02, 0.52, pw / 2, 0.44]]) box(bw, bh, x, y, 0.056);
  box(pw - 0.08, 0.42, 0, 0.44, 0.054);
  const uniforms = { uWalk: { value: -0.2 }, uTime: { value: 0 }, uGlow: { value: 1 } };
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `
      uniform float uWalk, uGlow; varying vec2 vUv;
      vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      float body(vec2 p, float s) {
        float head = smoothstep(.085 + s, .085 - s, length((p - vec2(0., .70)) * vec2(1., .82)));
        float w = mix(.17, .12, smoothstep(.5, 0., p.y)) * smoothstep(.62, .5, p.y) + .045;
        float torso = smoothstep(w + s, w - s, abs(p.x)) * smoothstep(.62 + s, .6 - s, p.y);
        return max(head, torso);
      }
      void main() {
        // Pebbled glass: every small cell bends the view a little
        vec2 g = vUv * vec2(34., 68.), id = floor(g), best = vec2(0.); float d = 9.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = vec2(x, y); vec2 o = c + h2(id + c) - fract(g); float l = dot(o, o); if (l < d) { d = l; best = o; } }
        vec2 uv = vUv + best * vec2(.012, .006);
        float hall = .30 + .75 * smoothstep(.9, 0., length((uv - vec2(.55, .95)) * vec2(.9, .7)));
        vec3 col = mix(vec3(.20, .30, .44), vec3(1., .70, .38), smoothstep(.3, .95, hall)) * hall;
        float s = body(vec2((uv.x - mix(-.45, 1.45, uWalk)) * .5, uv.y), .035);
        col *= 1. - .93 * s;
        col *= .82 + .3 * smoothstep(.0, .35, d) + .25 * best.y;
        gl_FragColor = vec4(col * uGlow * .95, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  pane.position.set(0, py, 0.006); leaf.add(pane);
  const brass = mat(0xc39a4e, 0.26, 1);
  const knob = new THREE.Group(); knob.position.set(-w / 2 + 0.075, 1.02, 0.024); leaf.add(knob);
  leaf.add(mesh(rbox(0.04, 0.2, 0.008, 0.004), brass, -w / 2 + 0.075, 0.99, 0.026));
  const stem = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 20), brass, 0, 0, 0.026); stem.rotation.x = Math.PI / 2;
  const lever = mesh(rbox(0.12, 0.018, 0.016, 0.0075, 4), brass, 0.05, 0, 0.05); knob.add(stem, lever);
  for (const y of [0.25, 1.05, 1.82]) leaf.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 14), brass, w / 2 + 0.002, y, 0.028));
  const casing = mat(0x222a35, 0.45);
  for (const [bw, bh, x, y] of [[0.085, DOOR.h + 0.085, -DOOR.w / 2 - 0.035, (DOOR.h + 0.085) / 2], [0.085, DOOR.h + 0.085, DOOR.w / 2 + 0.035, (DOOR.h + 0.085) / 2], [DOOR.w + 0.155, 0.085, 0, DOOR.h + 0.0425]]) group.add(mesh(rbox(bw, bh, 0.03, 0.006), casing, x, y, 0.014));
  // Light from the pane, falling on the floor, with the figure's shadow moving through it
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.9), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `
      uniform float uWalk, uGlow; varying vec2 vUv;
      void main() {
        float spread = mix(.24, .4, 1. - vUv.y), x = (vUv.x - .5) / spread;
        float a = smoothstep(1.15, .6, abs(x)) * smoothstep(0., .5, vUv.y) * smoothstep(1., .86, vUv.y);
        float who = smoothstep(.62, .2, abs(x * .5 + .5 - mix(-.45, 1.45, uWalk)) * 2.);
        gl_FragColor = vec4(vec3(1., .66, .34) * a * (1. - .92 * who) * .085 * uGlow, 1.);
      }`,
  }));
  patch.rotation.x = -Math.PI / 2; patch.position.set(0, 0.004, 0.98); group.add(patch);
  return { group, leaf, knob, uniforms, pane };
}
export { clamp01, MARIGOLD, pill };
