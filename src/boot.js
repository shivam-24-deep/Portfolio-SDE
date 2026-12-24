// First the sharp still of the room, then the 3D code together with its files.
// (Started all at once, they share the connection and the still arrives last.)
const MODELS = ["Camera_01", "alarm_clock_01", "book_encyclopedia_set_01", "desk_lamp_arm_01", "hanging_picture_frame_01", "mid_century_lounge_chair", "potted_plant_02", "potted_plant_04", "steel_frame_shelves_03"];
const TEXTURES = ["floor_diff", "floor_nor", "floor_rough", "wall_diff", "wall_nor", "wall_rough", "walnut_diff", "walnut_nor", "walnut_rough", "wool_diff", "wool_nor", "wool_rough"];
const body = document.body;
body.classList.add("loading");

const src = matchMedia("(min-aspect-ratio: 4/5)").matches ? "/images/room.webp" : "/images/room-tall.webp";
const still = new Image();
still.src = src;
const shown = still.decode().then(() => document.querySelector("#still").style.setProperty("--sharp", `url("${src}")`)).catch(() => {});

function preload(href, as) {
  const link = document.createElement("link");
  Object.assign(link, { rel: "preload", href, as, crossOrigin: "anonymous" });
  document.head.append(link);
}
Promise.race([shown, new Promise((done) => setTimeout(done, 2500))]).then(() => {
  const code = import("./main.js");
  MODELS.forEach((name) => preload(`/models/${name}.glb`, "fetch"));
  TEXTURES.forEach((name) => preload(`/textures/${name}.webp`, "image"));
  return code;
}).catch((e) => { console.error(e); body.classList.replace("loading", "no3d"); });
