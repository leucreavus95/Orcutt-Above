# Champion 3D recipe (learned on Ren, the fire fox)

Use this for every new champion. Ask Albert before spending credits; show the redrawn
paintings before the 3D step, and close-ups of the weapon in the fist before publishing.

## 1. Fix the art first (Meshy image-to-image, 12 credits per stage)
Redraw each evolution-stage painting in exactly the same style, with:
- **Short, snug cloth**: scarves and capes tied close to the body. Long trailing tails come
  out stiff and floating in 3D.
- **Both hands empty, clenched into closed fists**. The weapon is removed from the painting.
  Meshy rigs have no finger bones, so open hands can never hold anything.
- Pass the stage 2 redraw as a second reference when redrawing stage 1, so the stages match.

## 2. The weapon is its own Meshy model (about 27 credits)
- image-to-image: "extract only the weapon... upright, tip up, handle down, white background".
- image-to-3d: smart-topology, 3000 polys, 2k texture. Pack to webp 512 (`/tmp/gt/dag.mjs`).
- In code (`ren3d.js` `makeBlade` + `fistShape`): the handle runs through the fist along the
  knuckle line; it gets bigger and glows hotter at each stage, and flares during the strike.
- Never a code-drawn blade (doesn't match the art), never fused into the body (Meshy melts
  thin blades).

## 3. 3D build per stage (about 40 credits)
- image-to-3d: `--model-type smart-topology --target-polycount 10000 --should-texture true
  --texture-resolution 2k --pose-mode a-pose` (about 15)
- rigging: `--height-meters` per stage (Ren: 1.2 / 1.25 / 1.35) (5)
- animate (3 each): idle 89, slash 219, cast 125, ward 101, hit 178, knockdown 187
- Pack: `node packmulti.mjs out.glb walking_glb.glb run=running_armature_glb.glb idle=... slash=...`

## 4. Code extras that worked
Head look-at toward the enemy, foot-centred status ring, run-in slash (no foot sliding),
painted-style burn / freeze / poison, ally ward buff. Cloth flutter (`FLUTTER`) is off unless
the champion really has loose cloth.

Total for Ren: about 140 credits for 3 stages plus the dagger.
