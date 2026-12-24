// The night window: a drawn city seen through rain on glass.
import * as THREE from "three";
import { canvasTexture, rng } from "./kit.js";

function cityTexture(day) {
  const rnd = rng(24);
  return canvasTexture(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    (day ? ["#3d5f8c", "#9a93a8", "#f2b27c", "#ffd9a0"] : ["#060b16", "#10203a", "#2b3a50", "#3a3a40"]).forEach((c, i) => sky.addColorStop([0, 0.42, 0.7, 1][i], c));
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (const [shade, low, high, lights] of (day ? [["#8f869b", 190, 330, 0.03], ["#665f78", 130, 270, 0.05], ["#3f3a52", 60, 190, 0.07]] : [["#15243a", 190, 330, 0.16], ["#0e1a2c", 130, 270, 0.26], ["#080f1b", 60, 190, 0.4]])) {
      for (let x = -20; x < w;) {
        const bw = 34 + rnd() * 66, bh = low + rnd() * (high - low);
        g.fillStyle = shade; g.fillRect(x, h - bh, bw, bh);
        for (let wy = h - bh + 9; wy < h; wy += 12) for (let wx = x + 6; wx < x + bw - 7; wx += 10) {
          if (rnd() < lights * 0.6) { g.fillStyle = rnd() < 0.72 ? `rgba(255,${190 + rnd() * 40},${110 + rnd() * 50},${0.3 + rnd() * 0.6})` : `rgba(190,215,255,${0.25 + rnd() * 0.45})`; g.fillRect(wx, wy, 5, 6); }
        }
        x += bw + rnd() * 14;
      }
    }
    if (day) { const sun = g.createRadialGradient(w * 0.62, h * 0.52, 4, w * 0.62, h * 0.52, 190); sun.addColorStop(0, "rgba(255,244,214,1)"); sun.addColorStop(0.12, "rgba(255,226,160,.9)"); sun.addColorStop(1, "rgba(255,196,120,0)"); g.fillStyle = sun; g.fillRect(0, 0, w, h); return; }
    // Out-of-focus street lights
    for (let i = 0; i < 95; i++) {
      const x = rnd() * w, y = h * (0.55 + rnd() * 0.45), r = 5 + rnd() ** 2 * 24, k = rnd();
      const c = k < 0.62 ? "255,184,88" : k < 0.85 ? "255,232,200" : k < 0.93 ? "255,92,66" : "150,196,255";
      const b = g.createRadialGradient(x, y, r * 0.2, x, y, r);
      const a = 0.14 + rnd() * 0.42;
      b.addColorStop(0, `rgba(${c},${a * 0.8})`); b.addColorStop(0.82, `rgba(${c},${a})`); b.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  });
}

export function rainGlass(w, h, lite) {
  const uniforms = { uTime: { value: 0 }, uCity: { value: cityTexture(false) }, uDay: { value: cityTexture(true) }, uDawn: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) }, uFlash: { value: 0 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    defines: lite ? { LITE: 1 } : {},
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vLocal; varying vec3 vCam;
      void main() {
        vUv = uv; vLocal = position;
        vCam = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uFlash; uniform float uDawn; uniform sampler2D uCity, uDay; uniform vec2 uSize;
      varying vec2 vUv; varying vec3 vLocal; varying vec3 vCam;
      float h1(float n) { return fract(sin(n * 91.345) * 47453.5453); }
      vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
      // Beads that sit on the glass and slowly come and go
      float beads(vec2 p, float cells, float t) {
        p *= cells; vec2 id = floor(p), f = fract(p) - .5, r = h2(id);
        float life = smoothstep(0., .25, fract(r.x * 7. + t * .05)) * smoothstep(1., .55, fract(r.x * 7. + t * .05));
        float size = mix(.08, .3, r.y * r.y) * life;
        float d = length(f - (r - .5) * .55);
        return sqrt(max(0., 1. - d * d / max(size * size, 1e-4))) * size;
      }
      // Drops that stick, then slide, leaving a wet trail
      float runs(vec2 p, float cols, float t) {
        float c = floor(p.x * cols), r = h1(c + cols);
        float fx = fract(p.x * cols) - .5;
        float clock = t * mix(.05, .13, r) + r * 9.;
        float fall = fract(clock) + .07 * sin(fract(clock) * 18.85) ;
        float y = 1.25 - fall * 1.6;
        float sway = (h1(c * 3.1) - .5) * .5 + .12 * sin(p.y * 21. + c) + .05 * sin(p.y * 47.);
        vec2 q = vec2((fx - sway) / cols, (p.y - y) * .62);
        float head = max(0., 1. - dot(q, q) / .00016);
        float above = smoothstep(0., .02, p.y - y) * smoothstep(.55, 0., p.y - y);
        float trail = max(0., 1. - pow((fx - sway) / .09, 2.)) * above * (.35 + .65 * step(.45, fract(p.y * 34. + r * 5.)));
        return sqrt(head) * .35 + trail * .07;
      }
      float height(vec2 p) {
        float k = beads(p, 26., uTime) + .7 * beads(p + 3.7, 47., uTime * 1.3);
        k += runs(p, 9., uTime);
        #ifndef LITE
        k += .5 * beads(p + 9.1, 80., uTime) + .8 * runs(p + .37, 15., uTime * .8);
        #endif
        return k;
      }
      void main() {
        vec2 p = vUv * uSize;
        vec2 e = vec2(.0016, 0.);
        float k = height(p) * (1. - uDawn * .75);
        vec2 n = (vec2(height(p + e.xy), height(p + e.yx)) * (1. - uDawn * .75) - k) / e.x;
        // Look through the glass at a city 7 m behind it
        vec3 ray = normalize(vLocal - vCam);
        vec2 hit = vLocal.xy + ray.xy / max(-ray.z, .2) * 7.;
        vec2 uv = hit / vec2(8.6, 4.3) + vec2(.5, .43);
        float wet = smoothstep(.02, .12, k);
        vec3 blur = mix(textureLod(uCity, uv, 1.5).rgb, textureLod(uDay, uv, 1.2).rgb * .5, uDawn);
        vec3 lens = mix(textureLod(uCity, uv - n * .05, 1.2).rgb, textureLod(uDay, uv - n * .05, 1.2).rgb * .5, uDawn);
        vec3 col = mix(blur * .92, lens * 1.2 + .004, wet);
        col += pow(max(0., dot(normalize(vec3(-n * .5, 1.)), normalize(vec3(-.35, .7, .55)))), 22.) * wet * vec3(.045, .06, .085);
        col += vec3(.5, .6, .8) * uFlash * (.25 + .6 * vUv.y);
        gl_FragColor = vec4(col * 2.3, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  glass.userData.uniforms = uniforms;
  return glass;
}
