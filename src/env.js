// The light of the room as seen from its middle, baked once (32 px a side, 4 bytes a pixel: RGB and a shared exponent).
// Phones load this file instead of drawing the room six times with a second set of shaders.
import * as THREE from "three";
const SIDE = 32;

export async function bakedRoom(renderer) {
  const answer = await fetch(`${import.meta.env.BASE_URL}textures/room-light.bin`);
  const data = new Uint8Array(await answer.arrayBuffer());
  if (!answer.ok || data.length !== SIDE * SIDE * 24) throw new Error("room-light.bin is missing or damaged");
  const faces = Array.from({ length: 6 }, (_, f) => {
    const out = new Uint16Array(SIDE * SIDE * 4);
    for (let i = 0; i < SIDE * SIDE; i++) {
      const at = (f * SIDE * SIDE + i) * 4, k = 2 ** (data[at + 3] - 128) / 255;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = THREE.DataUtils.toHalfFloat(data[at + c] * k);
      out[i * 4 + 3] = 15360; // 1 as a half float
    }
    return new THREE.DataTexture(out, SIDE, SIDE, THREE.RGBAFormat, THREE.HalfFloatType);
  });
  const cube = new THREE.CubeTexture(faces);
  cube.format = THREE.RGBAFormat; cube.type = THREE.HalfFloatType; cube.colorSpace = THREE.LinearSRGBColorSpace;
  cube.minFilter = cube.magFilter = THREE.LinearFilter; cube.generateMipmaps = false; cube.needsUpdate = true;
  renderer.initTexture(cube);
  cube.isRenderTargetTexture = true; // the faces come from a CubeCamera, so they are already turned the right way
  return cube;
}
