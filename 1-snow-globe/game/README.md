# Northlight

Three penguins live on a frozen pond below a striped lighthouse. Shake the globe and watch where their hats land. There are six different scenes in the cycle.

## Play

Open `index.html` in a browser with WebGL 2 and hardware acceleration enabled. Keep `assets` beside the HTML file. All runtime files are local, so you can play offline without installing anything or running a server.

- Grab the glass or base and shake it back and forth with the mouse or a finger. Release it to watch the snow settle.
- For a single shake, click or tap the globe, press the gold snowflake, or use Space or Enter with the globe focused.
- The speaker in the lower right toggles sound. The bells and squeaks start on interaction.

## How it works

The globe follows a spring. Pointer motion stirs the snow, rocks the trees and tosses the gifts. The penguins run laps, one slides on its belly, and their hats follow separate arcs to new owners. A different centerpiece rises as the lamps and candy canes bounce upright. The current arrangement lasts until another shake or a reload.

The glass, brass, sky and ice use custom shaders. The modeling code builds the village from curves, surfaces of revolution and individually posed parts. The little globe inside the last scene shares geometry with the big one.

## Sources and licenses

- [Three.js 0.160.1](https://github.com/mrdoob/three.js/tree/r160) by the Three.js Authors is distributed under the MIT license. The [browser build](https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.min.js) is included as `assets/three.min.js` with the [license text](assets/three.LICENSE.txt).
- All models, animation, painted patterns, textures, scenery, lighting effects and the speaker icon were made for this project in code. The score and effects are original Web Audio synthesis. No third-party models, textures, fonts, music or sound samples are used.
