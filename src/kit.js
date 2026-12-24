// Shared helpers: loaders, bevelled shapes, canvas textures.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const MARIGOLD = 0xf7b32b;
export const FACE = '"Anek Latin", system-ui, sans-serif';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

// Small seeded random, so the room looks the same on every visit
export function rng(seed) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Phones and tablets get a lighter version of the same scene
export const lite = matchMedia("(max-width: 760px), (pointer: coarse)").matches;

export const manager = new THREE.LoadingManager();
const textures = new THREE.TextureLoader(manager);
const models = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
const base = import.meta.env.BASE_URL;

const files = new Map();
export function tex(name, repeat = 1, { srgb = false, aniso = 8 } = {}) {
  // Every use of a file shares one image, so it is on the graphics card only once
  let first = files.get(name);
  if (!first) { first = { copies: [] }; first.t = textures.load(`${base}textures/${name}.webp`, () => first.copies.forEach((c) => { c.needsUpdate = true; })); files.set(name, first); }
  const t = first.t.clone(); first.copies.push(t); if (!first.t.image?.complete) t.version = 0;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (Array.isArray(repeat)) t.repeat.set(...repeat); else t.repeat.setScalar(repeat);
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function pbr(name, repeat, props = {}) {
  return new THREE.MeshStandardMaterial({
    map: tex(`${name}_diff`, repeat, { srgb: true }), normalMap: tex(`${name}_nor`, repeat), roughnessMap: tex(`${name}_rough`, repeat), ...props,
  });
}
export async function model(name) {
  const { scene } = await models.loadAsync(`${base}models/${name}.glb`);
  scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
    // Real see-through glass makes three.js draw the whole room twice in every frame, only for a small lens
    if (o.material.transmission > 0) { const m = o.material; o.material = new THREE.MeshStandardMaterial({ name: m.name, color: m.color, roughness: m.roughness, metalness: m.metalness, normalMap: m.normalMap, transparent: true, opacity: 0.3 }); } });
  return scene;
}

export const mat = (color, roughness = 0.6, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export function mesh(geometry, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = shadow;
  return m;
}
export const rbox = (w, h, d, r = 0.006, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

// Map textures by size in metres instead of stretching one image over each face
export function worldUV(geometry, scale = 1, swap = false) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = geometry.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax > az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    if (swap) [u, v] = [v, u];
    uv.setXY(i, u * scale, v * scale);
  }
  return geometry;
}
export function tube(points, radius, material, segments = 48) {
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 8), material);
}

export function canvasTexture(w, h, draw, { srgb = true, mip = true } = {}) {
  const c = document.createElement("canvas");
  const s = lite && w * h > 60000 ? 0.66 : 1;
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const g = c.getContext("2d"); g.scale(c.width / w, c.height / h);
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = mip;
  if (!mip) t.minFilter = THREE.LinearFilter;
  t.userData = { g, draw: (fn) => { fn(g, w, h); t.needsUpdate = true; } };
  return t;
}
export const pill = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

// Soft dark patch that grounds an object where it touches a surface
let blob;
export function contact(w, d, opacity = 0.6) {
  blob ??= canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(0.55, "rgba(0,0,0,.55)"); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, color: 0x000000, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}
