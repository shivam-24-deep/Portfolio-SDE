// Night Lab: one 3D room, one camera, moved by the scroll position.
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { V, clamp01, smooth, mix, manager, lite } from "./kit.js";
import { track } from "./track.js";
import { bakedRoom } from "./env.js";
import { buildRoom, LAPTOP } from "./room.js";
import { buildSpace, SCALE } from "./space.js";
import { buildAlert } from "./door.js";
import { mirrorFloor } from "./mirror.js";
import { rainSound } from "./sound.js";
import { buildStations } from "./stations.js";
import { setupSearch } from "./search.js";

gsap.registerPlugin(ScrollTrigger);
const $ = (q) => document.querySelector(q);
const canvas = $("#lab"), body = document.body;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// The journey is measured in steps. Each stop: where its text shows [from, to], and the step where it looks best.
const END = 124;
const STOPS = [{ at: 0, from: -1, to: 4.2 }, { at: 17, from: 9.5, to: 19.6 }, { at: 32, from: 24.2, to: 34.5 }, { at: 53.6, from: 41.6, to: 56.8 }, { at: 77, from: 67, to: 79.4 }, { at: 87.5, from: 82, to: 90 }, { at: 98, from: 93.5, to: 100.5 }, { at: 109, from: 105, to: 112 }, { at: 124, from: 117, to: 125 }];
// NetraX and the door have their own clocks (0 to 1), which run while the camera is there
const CLOCK = [[0, 0], [34, 0.1], [40, 0.275], [56, 0.64], [60, 0.7], [62, 0.72], [66, 0.8], [77, 0.985], [81, 1]];
const clock = (g) => { for (let i = 1; i < CLOCK.length; i++) { const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; if (g <= b) return x + ((g - a) / (b - a)) * (y - x); } return 1; };
const stepOf = (p) => { for (let i = 1; i < CLOCK.length; i++) { const [a, x] = CLOCK[i - 1], [b, y] = CLOCK[i]; if (p <= y) return a + ((p - x) / (y - x)) * (b - a); } return END; };
const state = { p: 0 };

start().catch((e) => { console.error(e); body.classList.remove("loading"); body.classList.add("no3d"); });

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: lite, powerPreference: "high-performance", stencil: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = lite ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.info.autoReset = false;

  manager.onProgress = (url, done, total) => { $("#load i").style.scale = `${done / Math.max(total, 36)} 1`; };
  await document.fonts.load('600 40px "Anek Latin"').catch(() => {});

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05080d);
  scene.fog = new THREE.FogExp2(0x0b1420, 0.035);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 40);
  const spaceCam = new THREE.PerspectiveCamera(40, 1, 0.05, 120);

  // The laptop screen is a window: it shows the space scene from the matching camera angle
  const portalTarget = new THREE.WebGLRenderTarget(4, 4, lite ? { colorSpace: THREE.SRGBColorSpace } : { type: THREE.HalfFloatType, samples: 4 });
  // On phones this target takes finished screen colours, so the space needs one set of shaders instead of two
  if (lite) portalTarget.isXRRenderTarget = true;
  const portal = new THREE.ShaderMaterial({
    uniforms: { tSpace: { value: portalTarget.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uHover: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D tSpace; uniform vec2 uRes; uniform float uHover; varying vec2 vUv;
      void main() {
        gl_FragColor = vec4(texture2D(tSpace, gl_FragCoord.xy / uRes).rgb * (1. + uHover * .5), 1.);
${lite ? "" : "#include <tonemapping_fragment>\n#include <colorspace_fragment>"}
      }`,
  });

  const loaded = new Promise((done) => { manager.onLoad = done; });
  const made = await buildRoom({ lite, portal });
  const { room, tick, lights, parts } = made;
  scene.add(room);
  const space = await buildSpace({ lite });
  const alert = buildAlert({ parts, room, lights });
  const openSearch = setupSearch((i) => go(i));
  const stations = buildStations({ parts, room, openSearch });
  room.updateMatrixWorld(true);

  /* ---------- Reflections ---------- */
  const pmrem = new THREE.PMREMGenerator(renderer);
  // Wait for the textures too, so nothing changes look after the still is replaced (but never for long)
  await Promise.race([loaded, new Promise((r) => setTimeout(r, 4000))]);
  renderer.shadowMap.needsUpdate = true;
  let probe = null;
  const baked = lite ? await bakedRoom(renderer).catch(() => null) : null;
  if (!baked) {
    probe = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cube = new THREE.CubeCamera(0.05, 30, probe);
    cube.position.set(-0.1, 1.35, -0.4);
    cube.update(renderer, scene);
  }
  scene.environment = pmrem.fromCubemap(baked ?? probe.texture).texture;
  scene.environmentIntensity = 0.9;
  space.setEnvironment(pmrem);
  pmrem.dispose(); probe?.dispose(); baked?.dispose();
  const mirror = lite ? null : mirrorFloor(parts.floorMat, 0, 0.5);

  /* ---------- Post ---------- */
  let composer, pass, bloom;
  if (!lite) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    pass = new RenderPass(scene, camera);
    bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.62, 0.92);
    composer.addPass(pass); composer.addPass(bloom); composer.addPass(new OutputPass());
  }

  /* ---------- Camera path ---------- */
  const M = parts.screen.matrixWorld.clone(), Mi = M.clone().invert();
  const Mq = new THREE.Quaternion().setFromRotationMatrix(M), Mqi = Mq.clone().invert();
  const inSpace = (x, y, z) => V(x, y, z).divideScalar(SCALE).applyMatrix4(M);
  const screenUp = V(0, 1, 0).applyQuaternion(Mq);
  let path;
  const tan = Math.tan;
  // Camera place from which a stop's box fits in the part of the picture that the text leaves free
  function framing(i, portrait, above) {
    const [group, size] = stations.frame[i], b = size(portrait), fov = portrait ? 54 : 44, tv = tan((fov * Math.PI) / 360), th = (tv * W) / H;
    const area = portrait ? { x0: -0.95, x1: 0.8, y0: 1 - 2 * above + 0.05, y1: H < 700 ? 0.74 : 0.82 } : { x0: W < 1240 || H < 600 ? -1 + (2 * (caps[i].offsetLeft + caps[i].offsetWidth + 12)) / W : -0.42, x1: i === 1 ? (W < 1240 || H < 600 ? 0.76 : 0.82) : 0.88, y0: i === 2 ? -0.88 : -0.8, y1: 0.8 };
    // Wide things on the walls sit above the text instead of beside it
    if (!portrait && (i === 6 || i === 7)) Object.assign(area, { x0: -0.86, x1: 0.86, y0: Math.max(-0.35, 1 - 2 * above + 0.08), y1: 0.8 });
    const d = Math.max(b.w / ((area.x1 - area.x0) * th), b.h / ((area.y1 - area.y0) * tv)), x = b.x - ((area.x0 + area.x1) / 2) * th * d, y = b.y - ((area.y0 + area.y1) / 2) * tv * d;
    group.updateMatrixWorld(); const at = (px, py, pz) => V(px, py, pz).applyMatrix4(group.matrixWorld); const z = b.z ?? 0; return { pos: at(x, y, d + z), look: at(x, y, 0), near: at(x + 0.02, y, d * 0.97 + z), fov };
  }
  function setPath(portrait) {
    const k = (g, pos, look, fov, up = 0) => [g, [pos.x, pos.y, pos.z, look.x, look.y, look.z, fov, up]];
    const wide = portrait ? 1 : 0;
    const hero = portrait ? [V(0.12, 1.42, 3.2), V(-0.22, 1.02, -1.8), 52] : [V(0.72, 1.4, 2.72), V(-0.1, 1.06, -1.8), 40];
    const doorPos = portrait ? V(0.95, 1.42, 0.45) : V(0.3, 1.42, -0.02), doorEnd = doorPos.clone().add(V(0.05, 0, -0.12));
    const doorLook = portrait ? V(1.62, 0.98, -2.2) : V(1.72, 1.24, -2.2);
    const f = {}; for (const i in stations.frame) f[i] = framing(+i, portrait, clear[i]);
    const hold = (i, a, b) => [k(a, f[i].pos, f[i].look, f[i].fov), k(b, f[i].near, f[i].look, f[i].fov)];
    path = track([
      k(0, hero[0], hero[1], hero[2]), k(2.5, hero[0].clone().add(V(0, 0, -0.04)), hero[1], hero[2]),
      ...hold(1, 9.5, 19),
      ...hold(2, 23.5, 34),
      k(36.3, V(-0.62, 1.27, 0.05), V(-0.35, 1, -1.65), 48, 0.3),
      k(38.4, inSpace(0, 0.1, 5.2), inSpace(0, 0, 0), 48, 0.85),
      k(39.4, inSpace(0, 0.02, 0.9), inSpace(0, 0.1, -6), 54, 1),
      k(40, inSpace(0, 0.05, -0.4), inSpace(0, 0.2, -9), 56, 1),
      ...space.path(portrait).map(([p, pos, look, fov]) => k(stepOf(p), inSpace(...pos), inSpace(...look), fov, 1)),
      k(58.1, inSpace(0, 0.05, -0.4), inSpace(0, 0.2, -9), 56, 1),
      k(59.3, inSpace(0, 0.02, 0.9), inSpace(0, 0.1, -6), 54, 1),
      k(61, inSpace(0, 0.1, 5.2), inSpace(0, 0, 0), 48, 0.85),
      k(66.5, doorPos, doorLook, mix(48, 58, wide)), k(79.5, doorEnd, doorLook, mix(47, 57, wide)),
      ...hold(5, 83.5, 90),
      k(92, V(-0.5, 1.4, 0.1), V(-1.9, 1.35, -0.7), 48),
      ...hold(6, 94.5, 100.5),
      k(102.7, V(-0.35, 1.45, 1.15), V(0.1, 1.25, -2.2), 48),
      ...hold(7, 106, 112),
      k(114.4, V(0.75, 1.5, 0.95), V(0.9, 1.45, -2.2), 46),
      ...hold(8, 120, END),
    ]);
  }

  /* ---------- Pointer: small sway, drag to look around, hover ---------- */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, on: false }, drag = { on: false, yaw: 0, pitch: 0, sy: 0, sp: 0, moved: 0, x: 0, y: 0 };
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
  const things = [...made.things, ...alert.things, ...stations.things];
  const label = $("#label");
  let hot = null;
  addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = (e.clientY / H) * 2 - 1; mouse.on = e.pointerType !== "touch";
    if (drag.on) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.yaw = THREE.MathUtils.clamp(drag.yaw + dx * 0.0016, -0.42, 0.42); drag.pitch = THREE.MathUtils.clamp(drag.pitch + dy * 0.0013, -0.2, 0.2);
    }
  });
  canvas.addEventListener("pointerdown", (e) => { drag.on = true; drag.moved = 0; drag.x = e.clientX; drag.y = e.clientY; if (e.pointerType === "mouse") { e.preventDefault(); getSelection()?.removeAllRanges(); } body.classList.add("dragging"); });
  const release = () => { drag.on = false; body.classList.remove("dragging"); };
  addEventListener("pointerup", release); addEventListener("pointercancel", release); addEventListener("blur", release);
  document.documentElement.addEventListener("pointerleave", () => { mouse.on = false; });
  canvas.addEventListener("click", (e) => {
    if (drag.moved > 6) return;
    pick((e.clientX / innerWidth) * 2 - 1, (e.clientY / H) * 2 - 1);
    if (hot?.go != null) go(hot.go); else if (hot?.click) hot.click();
  });
  const seen = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  function pick(x, y) {
    hot = null;
    ndc.set(x, -y); ray.setFromCamera(ndc, view.inside ? spaceCam : camera);
    const list = view.inside ? space.things : things;
    let best = Infinity;
    for (const t of list) {
      if (t.when && !t.when(view.inside ? clock(state.p * END) : state.p * END)) continue;
      if (!seen(t.object)) continue;
      const hit = ray.intersectObject(t.object, true)[0];
      if (hit && hit.distance < best) { best = hit.distance; hot = t; }
    }
  }

  /* ---------- Frame ---------- */
  const view = { inside: false };
  const vals = [], pos = V(), look = V(), up = V(), right = V(), local = V(), corner = V(), q = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, "YXZ");
  let time = 0, last = 0, dpr = 1, W = 1, H = 1, lastShadow = "";
  const fit = { scale: 1, shift: 0 }, clear = [], caps = [...document.querySelectorAll(".cap")];
  const maxDpr = Math.min(devicePixelRatio || 1, lite ? 1.5 : 1.6);

  function resize() {
    W = innerWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = spaceCam.aspect = W / H;
    // On phones the scene is fitted into the space above each text
    const tall = W / H < 0.8;
    caps.forEach((c, i) => { clear[i] = tall ? THREE.MathUtils.clamp((c.getBoundingClientRect().top - (c.classList.contains("on") ? 0 : 14)) / H, 0.36, 0.72)   : THREE.MathUtils.clamp(c.getBoundingClientRect().top / H, 0.4, 0.75); });
    setPath(tall);
    const above = Math.min(0.7, clear[3]);
    fit.scale = (above - 0.1) / 0.6; fit.shift = 0.5 - 0.1 * fit.scale - (0.1 + above) / 2;
    const w = Math.floor(W * dpr), h = Math.floor(H * dpr);
    portalTarget.setSize(w, h); portal.uniforms.uRes.value.set(w, h);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); bloom.setSize(w / 2, h / 2); }
    mirror?.setSize(w / 2.5, h / 2.5); space.setSize(w / 2.5, h / 2.5);
  }

  function aim(g) {
    path(g, vals);
    pos.set(vals[0], vals[1], vals[2]); look.set(vals[3], vals[4], vals[5]);
    camera.fov = vals[6];
    const squeeze = fit.scale < 0.995 ? smooth(41, 44, g) * (1 - smooth(55, 56.8, g)) : 0;
    if (squeeze > 0) {
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(vals[6]) / 2) / mix(1, fit.scale, squeeze)));
      for (const c of [camera, spaceCam]) c.setViewOffset(W, H, 0, fit.shift * squeeze * H, W, H);
    } else if (camera.view?.enabled) { camera.clearViewOffset(); spaceCam.clearViewOffset(); }
    up.set(0, 1, 0).lerp(screenUp, clamp01(vals[7])).normalize();
    // Sway is smaller close to the laptop, and scaled to match the space behind the screen
    const near = Math.min(1, pos.distanceTo(parts.screenCentre) / 1.6), sway = mix(0.032, 0.13, near * near);
    camera.up.copy(up); camera.position.copy(pos); camera.lookAt(look);
    local.copy(pos).applyMatrix4(Mi); const beside = Math.hypot(local.x, local.y) < 0.4 ? 0 : 1;
    const still = (1 - smooth(0.02, 0.14, Math.abs(local.z))) * (1 - beside);
    const k = 1 - still;
    right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    camera.position.addScaledVector(right, mouse.sx * sway * k).addScaledVector(up, -mouse.sy * sway * 0.45 * k);
    camera.lookAt(look);
    eul.set(drag.sp * k, drag.sy * k, 0); camera.quaternion.multiply(q.setFromEuler(eul));
    // Camera in the space behind the screen
    local.copy(camera.position).applyMatrix4(Mi);
    spaceCam.position.copy(local).multiplyScalar(SCALE);
    spaceCam.quaternion.copy(Mqi).multiply(camera.quaternion);
    spaceCam.fov = camera.fov;
    view.inside = g > 38.5 && g < 61 && local.z < 0.0035;
    camera.near = g > 36 && g < 62 ? THREE.MathUtils.clamp(Math.abs(local.z) * 0.35, 0.001, 0.05) : 0.05;
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    spaceCam.near = view.inside ? 0.05 : 0.03; spaceCam.updateProjectionMatrix(); spaceCam.updateMatrixWorld();
  }

  // One warm light travels with the visitor: door, skills wall, awards wall
  const lantern = track([[0, [1.88, 1.5, -1.75]], [80, [1.88, 1.5, -1.75]], [92, [-1.25, 1.85, 0.3]], [100.5, [-1.25, 1.85, 0.3]], [105.5, [1.1, 1.95, 0.5]], [112, [1.1, 1.95, 0.5]], [118, [1.88, 1.5, -1.75]], [END, [1.88, 1.5, -1.75]]]);

  const box = { x0: 0, y0: 0, x1: 0, y1: 0 };
  function screenBox() {
    box.x0 = box.y0 = 1; box.x1 = box.y1 = -1;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      corner.set((sx * LAPTOP.screenW) / 2, (sy * LAPTOP.screenH) / 2, 0).applyMatrix4(M).applyMatrix4(camera.matrixWorldInverse);
      if (corner.z > -camera.near) { box.x0 = box.y0 = -1; box.x1 = box.y1 = 1; return true; }
      corner.applyMatrix4(camera.projectionMatrix);
      box.x0 = Math.min(box.x0, corner.x); box.x1 = Math.max(box.x1, corner.x); box.y0 = Math.min(box.y0, corner.y); box.y1 = Math.max(box.y1, corner.y);
    }
    box.x0 = Math.max(-1, box.x0); box.y0 = Math.max(-1, box.y0); box.x1 = Math.min(1, box.x1); box.y1 = Math.min(1, box.y1);
    return box.x1 > box.x0 && box.y1 > box.y0;
  }

  function draw(dt) {
    const g = state.p * END, p = clock(g), tall = W / H < 0.8;
    const ease = 1 - Math.exp(-dt * 4);
    mouse.sx += (mouse.x - mouse.sx) * ease; mouse.sy += (mouse.y - mouse.sy) * ease;
    if (!drag.on) { const back = Math.exp(-dt * 1.4); drag.yaw *= back; drag.pitch *= back; }
    const e2 = 1 - Math.exp(-dt * 9); drag.sy += (drag.yaw - drag.sy) * e2; drag.sp += (drag.pitch - drag.sp) * e2;
    aim(g);

    if (mouse.on && !drag.on && !overText()) pick(mouse.x, mouse.y); else if (!drag.on) hot = null;
    for (const t of [...things, ...space.things]) { const g = t === hot ? 1 : 0; t.a ??= 0; if (Math.abs(g - t.a) > 0.001) { t.a += (g - t.a) * (1 - Math.exp(-dt * 9)); t.set?.(t.a); } }
    canvas.style.cursor = drag.on ? "grabbing" : hot && (hot.go != null || hot.click) ? "pointer" : "grab";
    const text = hot?.label ?? ""; if (label.textContent !== text) label.textContent = text;
    label.classList.toggle("on", !!text && !drag.on); if (text) label.style.translate = `${Math.min(W - 190, ((mouse.x + 1) / 2) * W + 16)}px ${((mouse.y + 1) / 2) * H + 18}px`;

    renderer.info.reset();
    const portalSeen = !view.inside && screenBox();
    if (view.inside || portalSeen) space.update(p, time, dt, spaceCam);
    if (!view.inside) {
      for (const f of tick) f(time, dt);
      // The door sleeps again once it is out of view, so the shelf light is back for the rest of the room
      const key = alert.update(g > 82.5 ? 0.74 : p, time, dt, camera, tall, reduced.matches);
      parts.dawn = smooth(112.5, 119.5, g); stations.update(g, time, reduced.matches, tall); lantern(g, vals); lights.hall.position.set(...vals); lights.hall.intensity = 1.7 + 6 * smooth(88, 92, g) * (1 - smooth(112, 116, g));
      portal.uniforms.uHover.value = parts.laptopGlow ?? 0;
      if (key !== lastShadow) { lastShadow = key; renderer.shadowMap.needsUpdate = true; }
      if (portalSeen) {
        const w = portalTarget.width, h = portalTarget.height;
        const x = Math.floor(((box.x0 + 1) / 2) * w) - 2, y = Math.floor(((box.y0 + 1) / 2) * h) - 2;
        portalTarget.scissor.set(Math.max(0, x), Math.max(0, y), Math.ceil(((box.x1 - box.x0) / 2) * w) + 5, Math.ceil(((box.y1 - box.y0) / 2) * h) + 5);
        portalTarget.scissorTest = true;
        if (box.x1 - box.x0 > 0.5) space.mirror(renderer, spaceCam);
        renderer.setRenderTarget(portalTarget); renderer.clear(); renderer.render(space.scene, spaceCam); renderer.setRenderTarget(null);
      }
      mirror?.render(renderer, scene, camera, parts.floor);
      show(scene, camera);
    } else { space.mirror(renderer, spaceCam); show(space.scene, spaceCam); }
  }
  function show(s, c) {
    if (composer) { pass.scene = s; pass.camera = c; bloom.strength = s === scene ? 0.34 : 0.42; composer.render(); } else renderer.render(s, c);
  }
  let textHover = false;
  document.addEventListener("pointerover", (e) => { textHover = e.target !== canvas && e.target !== document.documentElement && e.target !== body; });
  const overText = () => textHover;

  // Lower the pixel count when frames take too long; never while the tab is hidden
  let slow = 0, frames = -40, still = 0, wasAt = 0, was = true;
  function govern(dt, moving) {
    if (window.__lab?.hold) return;
    // Resting and moving have different frame rates, so they are never measured together
    if (moving !== was) { was = moving; frames = Math.min(frames, 0); slow = 0; return; }
    frames++; slow += Math.min(dt, 0.3);
    if (frames < 1) { slow = 0; return; }
    if (frames < 24) return;
    const ms = (slow / frames) * 1000, goal = moving || !lite ? 21 : 40; frames = slow = 0;
    const floor = lite ? 0.75 : 0.9;
    if (ms > goal && dpr > floor) { dpr = Math.max(floor, dpr * THREE.MathUtils.clamp(Math.sqrt(goal / ms), 0.65, 0.85)); resize(); }
  }

  function loop(now) {
    if (document.hidden) return;
    if (lite) {
      // Phones: at most 60 frames a second, and 30 while nothing but the rain moves
      still = Math.abs(state.p - wasAt) > 1e-6 || drag.on ? 0 : still + 1;
      if (now - last < (still > 20 ? 30 : 13)) return;
    }
    const moving = still < 20; if (!still) wasAt = state.p;
    const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); const raw = (now - last) / 1000; last = now;
    if (!reduced.matches) time += dt;
    draw(dt); govern(raw, moving);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { renderer.setAnimationLoop(null); sound.pause(true); } else { last = performance.now(); renderer.setAnimationLoop(loop); sound.pause(false); } });

  /* ---------- Scroll, dots and captions ---------- */
  const dots = [...document.querySelectorAll("#dots a")];
  const trackLength = () => document.documentElement.scrollHeight - innerHeight;
  let current = -1;
  function captions(p) {
    const g = p * END, shown = STOPS.findIndex((s) => g >= s.from && g <= s.to), near = stopOf(p);
    if (shown !== current) { current = shown; caps.forEach((c, i) => c.classList.toggle("on", i === shown)); }
    dots.forEach((d, i) => (i === near ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
  }
  const stopOf = (p) => { const g = p * END; let i = 0; while (i < STOPS.length - 1 && g > (STOPS[i].to + STOPS[i + 1].from) / 2) i++; return i; };
  let cutTo = 0, cutting;
  gsap.to({ x: 0 }, { x: 1, ease: "none", scrollTrigger: {
    trigger: "#track", start: "top top", end: "bottom bottom", scrub: reduced.matches ? true : 1.1,
  }, onUpdate() {
    const raw = this.progress();
    if (!reduced.matches) { state.p = raw; captions(raw); return; }
    const next = stopOf(raw);
    if (next === cutTo) return;
    cutTo = next; body.classList.add("cut"); clearTimeout(cutting);
    cutting = setTimeout(() => { state.p = STOPS[cutTo].at / END; captions(state.p); body.classList.remove("cut"); }, 260);
  } });
  let jump;
  function go(i) {
    const y = (STOPS[i].at / END) * trackLength();
    jump?.kill();
    if (reduced.matches) return scrollTo({ top: y, behavior: "instant" });
    const from = { y: scrollY }, far = Math.abs(y - scrollY) / trackLength();
    jump = gsap.to(from, { y, duration: 1.8 + Math.min(far * 9, 5.2), ease: "power1.inOut", onUpdate: () => scrollTo({ top: from.y, behavior: "instant" }) });
  }
  for (const ev of ["wheel", "touchstart", "keydown"]) addEventListener(ev, (e) => { if (ev !== "keydown" || /Arrow|Page|Home|End| /.test(e.key) && e.target.tagName !== "INPUT") jump?.kill(); }, { passive: true });
  dots.forEach((d, i) => d.addEventListener("click", (e) => { e.preventDefault(); go(i); }));
  document.querySelectorAll("[data-go]").forEach((d) => d.addEventListener("click", (e) => { e.preventDefault(); go(+d.dataset.go); }));
  // Tabbing to a link brings its stop into view
  caps.forEach((c, i) => c.addEventListener("focusin", () => { if (stopOf(state.p) !== i || current !== i) go(i); }));

  const sound = rainSound($("#sound"));

  dpr = maxDpr; resize(); captions(0);
  addEventListener("resize", () => {
    // The address bar of a phone changes only the height, again and again during a scroll. The canvas already covers both sizes.
    if (lite && innerWidth === W && Math.abs(canvas.clientHeight - H) < 2) return;
    resize(); ScrollTrigger.refresh();
  });
  if (reduced.matches) time = 40;
  // Compile everything before the first visible frame, so the scroll never stutters on a new material
  aim(0); space.update(0.5, time, 0.016, spaceCam);
  await Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(space.scene, spaceCam)]);
  aim(0); draw(0.016);
  // Draw every part of the journey once, so its textures are on the graphics card before the visitor gets there.
  // Phones do this behind the still. Faster computers do it after the first view: the real view is drawn again in
  // the same frame, so none of it shows.
  const ahead = [11, 17, 27, 32, 38, 47, 53.6, 59, 64, 70, 74, 77, 84, 88, 95, 109, 121];
  const prepare = () => { const real = state.p; state.p = ahead.shift() / END; draw(0.001); state.p = real; draw(0.001); };
  const pause = () => new Promise((done) => setTimeout(done));
  if (lite) for (const until = performance.now() + 5000; ahead.length && performance.now() < until;) { prepare(); await pause(); }
  last = performance.now();
  body.classList.replace("loading", "ready");
  renderer.setAnimationLoop(loop);
  const rest = () => { if (ahead.length) { prepare(); requestAnimationFrame(rest); } };
  requestAnimationFrame(rest);
  if (import.meta.env.DEV) window.__lab = { draw, mirror, bloom, composer, state, renderer, scene, camera, spaceCam, space, parts, lights, THREE, view, room, alert, get dpr() { return dpr; }, hold: false, END, jump(g) { this.hold = true; state.p = g / END; captions(state.p); } };
}
