# Champion 3D recipe (learned on Ren, the fire fox)

Use this for every new champion. Ask Albert before spending credits; show the redrawn
paintings before the 3D step, and close-ups of the weapon in the fist before publishing.

## 1. Fix the art first (Meshy image-to-image, 12 credits per stage)
Redraw each evolution-stage painting in exactly the same style, with:
- **Short, snug cloth**: scarves and capes tied close to the body. Long trailing tails come
  out stiff and floating in 3D.
- **Facing straight forward**: symmetrical front view, chest, hips, feet and head square to the viewer.
  The 2D concept art faces right; that angle distorts the 3D model.
- **A relaxed A-pose drawn in the picture** (arms angled down and away from the body, legs apart).
- **The weapon built into the drawing, gripped in a closed fist**: fingers wrapped around the
  handle; short, chunky and thick (no thin or wispy parts, no flames); straight in line with the
  handle; pointing outward with a clear gap from the body, legs, tail and other arm. The other
  hand is open and relaxed as in the paintings (fingers together), not a second fist: Albert
  found a second fist took away from the art. (Prompt used for Ren: `meshy_work/ren2/t2_task.json`.)
- Pass the previous redraw / the weapon picture as extra references so the stages match.

## 2. 3D build per stage (about 40 credits)
- image-to-3d: `--model-type smart-topology --target-polycount 10000 --should-texture true
  --texture-resolution 2k` and a `--texture-prompt` naming the weapon (about 15).
  **Do not use `--pose-mode a-pose` when the champion holds a weapon: it drops the weapon.**
- rigging: `--height-meters` per stage (Ren: 1.2 / 1.25 / 1.35) (5)
- animate (3 each): idle 89, slash 219, cast **126** (Charged Spell Cast 1: arms sweep out wide),
  ward 101, hit 178, knockdown **189** (Dying Backwards). Avoid cast 125 and knockdown 187:
  they bring the weapon / hands through the head.
- Pack: `node packmulti.mjs out.glb walking_glb.glb run=running_armature_glb.glb idle=... slash=...`
- Check every move for the weapon entering the head (`/tmp/pen2.py`: blade points vs a head
  ellipsoid). `ren3d.js` also turns the wrist automatically when the blade would enter the head
  (`clearBlade`), which fixes brief grazes; if the hand itself passes through the head, swap the move.
  To find a replacement, test candidates on an existing rig (3 credits each) and measure.

## 3. What didn't work (don't repeat)
- A code-drawn blade: didn't match the art.
- A separate Meshy weapon model fitted into the hand by code: missed the grip twice
  (the rig has no finger bones; open hands can't hold anything).

## 4. Code extras that worked
Head look-at toward the enemy, foot-centred status ring, run-in slash (no foot sliding),
painted-style burn / freeze / poison, ally ward buff. Cloth flutter (`FLUTTER`) is off unless
the champion really has loose cloth.

About 50 credits per stage including the redraw; about 150 for three stages.
