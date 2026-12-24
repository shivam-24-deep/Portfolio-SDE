# Shivam Deep: portfolio

Live: https://shivamdeep.netlify.app

One 3D room at night. Scrolling moves the camera through it: U-NAT, UPSC Saathi, NetraX, Mogha Security, smaller projects, skills, awards and contact. A [simple page](https://shivamdeep.netlify.app/simple.html) has the same content without 3D.

![The room: a desk by a rainy window at night](public/share.jpg)

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev      # development server
npm run build    # production files in dist/
npm run preview  # serve dist/
```

A push to `main` updates the live site through Netlify.

## Where things are

| File | What it does |
|---|---|
| `index.html` | Text of every stop, styles, search dialog |
| `simple.html` | The page without 3D |
| `src/content.js` | Project facts for the search, skills, awards |
| `src/boot.js` | Loading order: the still, then the 3D code and its files |
| `src/main.js` | Renderer, camera path, scroll, hover |
| `src/room.js`, `src/window.js`, `src/door.js` | The room, the rain and city, Mogha Security |
| `src/space.js` | The hall behind the laptop screen (NetraX) |
| `src/stations.js` | U-NAT, UPSC Saathi, smaller projects, skills, awards, contact |
| `src/search.js` | BM25 search over the project facts |

A text change can be needed in three places: `index.html`, `simple.html` and `src/content.js`.

## Good to know

- With "reduce motion" on, the camera cuts between stops and does not move.
- Without WebGL or JavaScript, the text of every stop shows as a normal page.
- Phones get a lighter version (`lite` in `src/kit.js`): baked room light, smaller images, no floor mirror, at most 60 frames a second.
- `public/resume` holds the resumes without a phone number.
- A still of the room (`public/images/room*.webp`, with a tiny copy inside `index.html`) shows until the 3D is ready. Take new stills if the first view changes.
- Rendering pauses when the tab is hidden, and the resolution drops when frames take too long.

3D models and textures are CC0 from Poly Haven. The full list is in [CREDITS.md](CREDITS.md).
