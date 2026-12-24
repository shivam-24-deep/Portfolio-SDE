// A polished floor: the scene is rendered mirrored at low size, then blurred into the wood by its roughness.
import * as THREE from "three";

export function mirrorFloor(material, y, strength, tint = 1) {
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  const matrix = new THREE.Matrix4();
  const cam = new THREE.PerspectiveCamera();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
  const uniforms = { tMirror: { value: target.texture }, uMirror: { value: matrix }, uPower: { value: strength } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uMirror; varying vec4 vMirror;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvMirror = uMirror * modelMatrix * vec4(transformed, 1.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tMirror; uniform float uPower; varying vec4 vMirror;")
      .replace("#include <opaque_fragment>", /* glsl */ `
        vec2 mUv = vMirror.xy / vMirror.w + normal.xy * .015;
        float spread = mix(.002, .016, roughnessFactor);
        vec3 seen = vec3(0.);
        float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
        for (int i = 0; i < 8; i++) { float r = sqrt((float(i) + .5) / 8.); a += 2.39996; seen += min(texture2D(tMirror, mUv + vec2(cos(a), sin(a) * 2.2) * r * spread).rgb, vec3(3.)); }
        float facing = 1. - saturate(dot(normalize(vViewPosition), normal));
        outgoingLight += seen / 8. * uPower * mix(.12, 1., facing * facing * facing) * ${tint.toFixed(2)};
        #include <opaque_fragment>`);
  };
  const dir = new THREE.Vector3(), look = new THREE.Vector3(), up = new THREE.Vector3();
  const clip = new THREE.Vector4(), q = new THREE.Vector4(), viewPlane = new THREE.Plane();
  return {
    setSize(w, h) { target.setSize(Math.max(4, w | 0), Math.max(4, h | 0)); },
    render(renderer, scene, camera, floorMesh) {
      if (camera.matrixWorld.elements[13] <= y) return;
      camera.getWorldDirection(dir);
      cam.position.setFromMatrixPosition(camera.matrixWorld);
      look.copy(cam.position).add(dir);
      up.set(0, 1, 0).transformDirection(camera.matrixWorld);
      cam.position.y = 2 * y - cam.position.y; look.y = 2 * y - look.y; up.y = -up.y;
      cam.up.copy(up); cam.lookAt(look); cam.updateMatrixWorld();
      cam.projectionMatrix.copy(camera.projectionMatrix);
      matrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      // The mirrored view flips handedness, so mirror it back when sampling is done in world space (up is negated above).
      viewPlane.copy(plane).applyMatrix4(cam.matrixWorldInverse);
      clip.set(viewPlane.normal.x, viewPlane.normal.y, viewPlane.normal.z, viewPlane.constant);
      const e = cam.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q));
      e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      floorMesh.visible = false;
      const old = renderer.getRenderTarget(), auto = renderer.shadowMap.needsUpdate;
      renderer.shadowMap.needsUpdate = false;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam);
      renderer.setRenderTarget(old);
      renderer.shadowMap.needsUpdate = auto;
      floorMesh.visible = true;
    },
  };
}
