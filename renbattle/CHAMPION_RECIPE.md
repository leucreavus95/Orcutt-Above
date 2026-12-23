# Champion 3D recipe (learned on Ren, the fire fox)

Note: `ren3d.js`, `tools/lcbuild.py` and the `.lc.json` files named below drove the first, Meshy-made champions. Every champion now has a Tripo
model with its own file (`rebuilt3d.js`, `renfire3d.js` and so on), so they were removed. They are in git at commit 0a748c1.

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
- The engine ties the whole weapon to the hand alone, so it never bends (Meshy blends it with the
  forearm). The weapon is fused to the fist, so it is traced through the mesh from its tip up to the fist.
  The wrist correction reacts fast only while the weapon is actually cutting into the body and eases
  back slowly (260°/s); it never handles the floor: big wrist flips there looked like the weapon bending. The floor is handled last each frame by raising the arm (`floorFix`).
  Judge weapon fixes in motion (film frames from the demo), not only in still pictures.
  Meshy rigs name chest bones Spine01/Spine02 (sometimes Spine1/Spine2): the engine accepts both. It also (`ren3d.js` `clearBlade`) keeps the weapon out of the champion's head, chest, hips and
  legs and out of the floor (big weapons like Crag's hammer otherwise sink into the ground on slams and
  while walking). Check with `/tmp/wclip2.py <id> [before]` (frames where the weapon cuts in, with and
  without the fix). Keep ground effects (like walls) clear of the champion's body and weapon.
- Check every move for the weapon entering the head (`/tmp/pen2.py`: blade points vs a head
  ellipsoid). `ren3d.js` also turns the wrist automatically when the blade would enter the head
  (`clearBlade`), which fixes brief grazes; if the hand itself passes through the head, swap the move.
  To find a replacement, test candidates on an existing rig (3 credits each) and measure.

## 3. What didn't work (don't repeat)
- A code-drawn blade: didn't match the art.
- A separate Meshy weapon model fitted into the hand by code: missed the grip twice
  (the rig has no finger bones; open hands can't hold anything).

## 4. Battle effects
- Effect art is painted by Meshy in the champion's style (image-to-image with a stage painting as the
  style reference, 12 credits each): "... game visual-effect sprite, nothing else in the picture,
  centred, on a pure flat black background, no text, no character". Prompts used for Ren:
  `meshy_work/ren2/vfx_ball_task.json`, `vfx_slash_task.json`.
- Turn the black into transparency (alpha from brightness), crop, 512 px webp → `art/fx-<champ>-*.webp`.
- Code (`fx.js`) animates them. Sizes that look right:
  - projectile about head-sized: height [30, 38, 48] px for stages 1–3, pointed along its flight
  - slash arc: height = arc radius × 1.35, centred on the enemy's body (not the weapon tip),
    raised by radius × 0.32, tilted up 0.5 rad, mirrored so the hollow side faces the enemy,
    wiped on top-to-bottom with the swing, then faded
- Ally ward/buff: the same see-through bubble on every warded ally, 3D models and painted cards alike.

## 4a. Every champion gets their own idle (Albert's rule)
No two champions share an idle. Test ~5 Meshy idles on the stage 1 rig (3 credits each), show them side by
side, then make the pick for the other stages. Ren: 89 Combat Idle. Crag: 335 Axe Breathe and Look Around
(11.3 s). Avoid 0 "Idle" (turns all the way around). After picking, measure the gaze toward the enemy
(`/tmp/gaze.py <weight> <id>`): the champion must face the enemy, not look down or away. If the idle turns
the body or head away, set `CLIPS[<id>].yaw` (turns the body back while that clip plays) and `look`
(how far the head may turn, default 40°). Crag: yaw idle 45°, look 75° → within 9° of the enemy.

## 4b. Every champion's skills are their own (Albert's rule)
Never reuse another champion's skill move or effect in new colors. Pick each skill's Meshy move to fit
the weapon and idea, test candidates on the stage 1 rig (3 credits each) and measure head clearance.
Effects that happen on the ground belong in the 3D scene (decals on the floor, things that rise out of
it), not on the flat overlay. Example, Crag (`crag.html`, `crag-fx3d.js`):
- Seismic Strike: run-in + 237 Charged Axe Chop (window 3.3–5.0 s: skip the kneel before 3.3; lands at .71); floor crack under the
  target, rocks and dust burst, an aftershock crack runs to every other enemy.
- Crystal Burst: 127 Charged Ground Slam at home (lands at .73); a crack races to the target, geode
  crystals erupt one after another, then shatter (armor broken).
- Earthen Bulwark: 255 Angry Ground Stomp (stomp at .21); stone walls rise in front of each ally.
- Moves that clipped his head: 86 Jump Attack, 382 Jump and Slam. 88 Chest Pound swings the hammer
  across the face.
- Opaque effect art (rocks, walls, crystals, dust): ask Meshy for a solid #00FF00 background and key it
  out; glowing art: pure black background. Rock and shard sheets: ask for a 2x2 grid and cut it up.
- Clip windows and impact beats live in `ren3d.js` `CLIPS[<id>]`; models are `models/<id>-<stage>.glb`.

## 5. Code extras that worked
Head look-at toward the enemy, foot-centred status ring, run-in slash (no foot sliding),
burn / freeze / poison on enemies (freeze slows the animation), ally ward buff. Cloth flutter
(`FLUTTER`) is off unless the champion really has loose cloth.

## Costs
Crag: 240 credits for the build, plus 21 for his own idle (5 tests + 2 stages) (36 redraws, 45 models, 15 rigs, 27 move tests, 45 animations, 72 for six effect paintings).

## Ren's final cost
About 150 credits for the three stages plus 24 for the two effect paintings. The full set of
effects (detonation, ward runes and shimmer, burn flames, embers) would be about 5 more paintings.

## Kai (sea turtle, trident) — notes
- Skills: Tidal Thrust (water lance from trident tip, Slowed; stage 3 pierces to a 2nd target), Riptide (ring waves + crests to every enemy: wash buffs off main target, Turn ▼ on all), Ocean Current (currents coil Kai + each ally: Shield + Guard). Fights from home, no run-in.
- Meshy moves: idle 599, slash 239 (window 3.1–4.5; earlier frames scrape floor), bolt 238, ward 129, hit 178, down 190 (189 drove the trident into his body).
- Avoid: 102 and 105 (wrist goes through head), 91 (travels away from the spot).
- Multi-piece weapons (trident shaft separate from head): lock by tube seeds (fist→tip, hand/forearm-dominant verts) spreading only inside the tube; verify with cyan-dot render on every stage.
- Cost: about 267 credits for the full build (redraws, 3 models, rigs, animations, swaps, effect paintings).
- Known residual: stage 3 slash 3 frames light body graze (spin-throw), stage 1 bolt 3 frames minor graze.
- Shell fix (Dec 14): Meshy's auto-rig tied Kai's shell to the arm, shoulder, thigh and head bones, so the shell squished and "melted" in every skill. Fixed by re-tying every shell vertex 100% to Spine01 (one solid piece), moving belly thigh/shoulder weight to Hips/Spine02, and blending a one-vertex seam. Shell found by texture islands: dark-teal islands or islands sitting behind the body, not inside the head, not limb-owned (per-stage settings). Baked into models/kai-N.glb by renbattle/tools/shell_rigid.py (originals kept by the script in /tmp only).
- RULE for any champion with a hard part (shell, armor plate, helmet, big backpack): check its bone ties after rigging (render coloured by owning bone) and make the hard part rigid to one bone before judging animations.
- Second pass (Dec 14): user saw Tidal Thrust arm "stretch like mozzarella" and the head distort in all 3 skills. Fixes baked by renbattle/tools/shell_rigid.py:
  - HEAD solid: every vertex inside the head box (from Head-owned vertices) tied 100% to Head, short blend at the neck. The rig had tied face pieces to the shoulder bones.
  - HANDLE: Meshy tied the lower trident handle and butt cap to the right LEG, so it smeared into a big brown triangle. Pieces along the trident line that are brown/gold (or not skin-coloured) are tied to the hand only.
  - TRANSITION pieces (non-skin pieces touching the shell, not hand/forearm/leg owned) get weights diffused smoothly (harmonic) between the shell and the limbs, so stretch spreads out instead of tearing into strands.
  - Locked pieces keep their tie exactly where they share a point with unlocked ones (averaging there leaked the lock).
  - Arm-owned pieces are never shell unless shell-coloured.
- RULE for every champion after rigging: paint stretched triangles red on a posed frame of each skill (tool: stretch test) and check head, weapon handle and hard parts before judging. Bone lengths in Meshy clips are constant; stretching is always the skin ties.

## Rule: skill 3 fits the champion (Albert, Dec 14)
The third skill is not automatically defensive: it must fit the character. A turtle gets a defensive
skill; an assassin or an archer gets a third attack.

## Rule: the body stays above the floor (every champion, Dec 14)
Meshy falls and kneels push shells, wings, backs and knees under the floor (defeats sank 16–44 cm on
every champion). `ren3d.js` `bodyFloor()` runs right after the animation each frame: it finds the lowest
point of the skin (weapon excluded, it has its own floor fix) and lifts the hips just enough. The
standing baseline is measured in the rest pose and through the idle, so standing is never lifted.
Check: `/tmp/bodyfloor.py <id> [nofix]` (cm below floor / cm lifted per move, all stages).

## Nyx (moth assassin, dagger) — notes
- Skills, all attacks: Dusk Dash (blinks through moth dust behind the target, crescent cut; stage 3 cuts
  twice), Wingblade Volley (3/4/5 spinning wing blades curve in from different sides, mark), Nightfall
  Burst (arena goes dark, giant crescent moon sweeps the enemy line, moon seal silences each).
- Meshy moves: idle 250 (dagger low and forward), slash 242 Charged Slash, bolt 133 Mage Spell Cast 4
  (twirl, arms fling out), ward slot 221 Charged Upward Slash, hit 179, down 185 (188 drove the dagger
  into her). Tested 19 candidates on stage 1 (57 credits).
- Stage 2's first rig put the right-hand bone behind her back (dagger tied to the forearm, flew over
  her head): ALWAYS check hand bone positions after rigging (`/tmp/bonepos.py`), re-rig if wrong.
- Wings: tied to the arm bones by the rig, flapped like shields. Made solid on Spine02 by
  `renbattle/tools/nyx_rigid.py` (wing = pieces behind the body, not near the arm bones below the
  shoulders, not the head; dark pieces far behind the head count as wing). Plus: whole-piece solid head,
  limb cleanup (arm pieces lose leg ties and back, mixed pieces decided by their neighbours), grip pieces
  at the weapon hand tied to the hand (the pommel was tied to the thigh and smeared into a rod).
  Kai's handle rule and belly remap are OFF for Nyx (they grabbed her forearm/upper arm).
- Cost: about 300 credits (36 redraws, 45 models, 20 rigs incl. stage 2 re-rig, 57 move tests,
  36+18+6 animations, 60 effect paintings).
- Defeat check (Dec 14): a defeat must not walk or stagger toward the enemy first. Kai's 190 took two steps
  forward: window now starts at 1.0 s and `CLIPS.kai.anchor:['down']` keeps the hips on his spot (no jump,
  no drift). Nyx's 185 stood still 2 s: window starts at 1.5 s. Check with `/tmp/downpath.py <id>`
  (hips forward/height every 0.2 s as the demo plays it).
- Dusk Dash spacing: Nyx reappears ~0.9 m from the target (x+0.72, z+0.55) so the models don't overlap.

## Rule: arms and weapon never pass through solid parts (Albert, Dec 14)
Nyx's forearms and dagger swung through her wings in all three skills (Kai's arm also sat inside his shell
in his stage 2 idle). `ren3d.js` `limbClear()` (every champion, automatic): solid part = vertices tied 100%
to a spine bone behind the body (what the bake tools make of wings and shells). Each frame, if a forearm,
hand or the weapon comes within ~3 cm of it, the upper arm turns forward / up / out (up to 126°) and, if
needed, the elbow bends (up to 60°) by the smallest amount that clears it; fast in, slow out.
Check: `/tmp/limb2.py <id> [off]` (worst count and frames per move, with/without the fix),
`/tmp/limb3.py <id> <stage> <clip>` (per-frame counts). Residual on Nyx: 2–4 frames in fast spins and the
Nightfall wind-up, where the move lifts the dagger over her back.
- Body too (Dec 14, Albert: "actively avoid"): limb clearance also counts a forearm, hand or weapon point
  inside the body (torso, neck, thighs): closer to its bone segment than the body surface beside it. The
  correction now snaps in (no one-frame lag) and eases out.
- Pick moves that stay clean: score every tested move with the engine on (`/tmp/limbcand.py` pattern: all
  test clips on the stage 1 rig, worst count / frames). Nyx: 133 and 221 swung her dagger arm through her
  wings (fast spin, dagger raised over the back): replaced by 97 Left Slash (Wingblade Volley, fling at .55
  of window 0–2.25 s) and 131 Mage Spell Cast 2 (Nightfall Burst, beat .54 of 0–2.3 s). 12 credits.
  Result: single-digit counts in almost every move; a couple of one-frame touches left on stage 3.
- Frame rate (Dec 14): the live limb search cost up to ~100 ms per champion per frame (the arena dropped to
  a crawl). Moves never change, so the corrections are precomputed: `renbattle/tools/lcbuild.py <id>` plays
  every move of every stage and writes `models/<id>-<stage>.lc.json`; the engine loads it with the model
  and only looks values up (~0.5 ms per champion per frame). REBUILD these files whenever a champion's model
  or moves change, and copy them next to the .glb.txt files in each published demo.
- Idle twitch fix (Dec 14): limb corrections are OFF in idle, walk and run (approved poses stay as they are;
  corrections in Kai's idle swung his trident arm around). The engine blends between the two stored moments
  (20 per second) and eases changes, so corrections move smoothly. Don't blur/smooth the stored values
  (blending different turn directions cancels them out). Corrections also start from the animated pose every
  frame: all bones are restored to the mixer's pose first (a finished, held move otherwise stacked them up).

## Kai rebuild (stretchy arms fix)
- The arm/side "mozzarella" stretch came from the Meshy rig itself, not from the engine. Code fixes didn't help. Rebuilding helped: redraw with the shell compact like a backpack and the arms in a 45° A-pose, so the arms start clear of the shell.
- Bake: renbattle/tools/kai_rigid.py (from the Nyx bake; Spine01 shell, handle lock on, lining solid only on stage 3, no flank rule).
- Result: worst stretched-edge counts dropped about 25–45% on stage 1, by smaller amounts on stage 3, and about the same on stage 2.
- Cost: ~150 credits (3 redraws + 1 retry, 3 models, 3 rigs, 18 moves).
- Lesson: draw any back-mounted hard part (shell, pack, wings) small and away from the arms in the redraw, before you spend on the model.
- Kai moves swapped (Dec 2026): his old Tidal Thrust (239) and Guardian Current (129) lifted the trident overhead, and the rig stretched his arm and side. They're now 240 Thrust Slash (only the first thrust, window .3–1.2) and 138 Block1, which keep the arm at chest height. Cost 36 credits: 8 stage 1 tests, then 2 moves × 2 stages.
- Lesson: on any champion, prefer skill moves that keep the weapon arm below the head. Overhead raises are where Meshy rigs stretch most. To pick between test moves, score them with /tmp/candscan.py-style checks (stretch, arm height, arm-in-body with the correction on).
- New engine option rootMove:['slash'] (with anchor): a stepping strike carries the champion forward instead of only its hips, so nothing snaps back when the move ends. The demo then turns and runs home.
- Kai RESTORED (Dec 2026) to his approved 18:00 version plus the floor and defeat fixes (models from commit 3e15c34, old moves 239/238/129). The rebuild and move swaps are kept in git history (5dc32e6, c43a696) but are not used. The user said he was near perfect before the Nyx-era changes.
- CLIPS.<id>.noLimb:true turns the arm-clearance correction off for a champion. Kai uses it. Lesson: an engine-wide correction made for one champion can change champions that were already approved. When adding one, render every approved champion before and after and compare the pixels (Kai: 0 pixels different now). Leave approved champions out unless the user asks.
- Update: the user preferred the REBUILT Kai, so the restore above was undone. Current Kai = rebuilt models + 240/138 moves. Tidal Thrust now goes through the melee sequence, so he turns and runs home after the step forward. Bake: renbattle/tools/kai_rigid.py.
  - Stage 2: shell-rim lining pieces lose their arm/shoulder ties.
  - Stage 1: the lining is locked to the shell, and the cream belly plate below the armpit is blended smoothly with the arm bones zeroed inside the blend. Stripping single points instead caused spikes.
  - These fix the "shell bends on his left side" flap when an arm reaches forward.
- Kai's Tidal Thrust now lunges on the spot (CLIPS rootPin:true with rootMove/anchor): the forward step is cancelled, so he never runs back. The user felt "thrust, then run two steps home" didn't flow. Use rootPin for ranged strikes whose move steps forward; use run-in plus rootMove only for real melee hits.
- Thrown effects launch from api.fxTip(target): about 30 cm in front of the fist toward the target, at weapon height, with the effect's tail there (the sprite is centred, so offset it half a length forward). bladeTip, the farthest weapon point, can be the prongs held beside the face or even the handle butt, so don't launch effects from it.
- Published demo copies need BOTH rewrites in every JS file: '../ → './ AND new URL('..',import.meta.url) → new URL('./',import.meta.url). Missing the second one in kai-fx3d.js made every Kai spell effect fail to load (404s on art/) in the published demo. After each publish, test the copy for failed loads (HTTP ≥400), not only for script errors, and step frames to see every skill's effects.
- Kai's Guardian Current (Block1, 138) held his fists in his snout and the trident handle in his mouth. Fixed with CLIPS.kai.nudge={ward:{out:14,fwd:52}}: during that move only, both upper arms turn forward 52° and out 14°, so the guard sits in front of his chest and chin. Then rebuild lc.json.
  - Only apply a nudge while the move is actually playing (a.isRunning()). A stopped action keeps reporting its last weight, and that leaked the nudge into his other moves.
  - Afterwards, compare the other moves' renders with the approved version (0 pixels different).
  - Treating the head as solid (headSolid) didn't help here: the fists are posed on the face on purpose, and it changed Tidal Thrust's corrections, so it's off.
- Kai's idle (599) twirls the trident by his face. On stages 1 and 2 it went up to 13 cm into his head (measured as the real gap between weapon and head vertices).
  - Fix: nudge idle:{side:'R',out:52,fwd:52,near:[.38,.56]} moves only the right arm, and only as much as the hand is close to the head (smoothstep on hand-to-head distance). The resting pose is untouched (0 px), and since hand distance changes slowly the motion stays smooth.
  - Now there's a 3 cm+ gap at every stage.
  - A wrist-tilt solver that chased the spinning trident frame by frame (headClear) doubled the jitter; the code is kept but unused.
  - Check weapon-vs-head with the real surface gap (/tmp/gap.py style), not the distance to the head centre.
- Kai stages 2 and 3: his head "morphed" in skills. The back of his skull is fused with the top of his shell, and that skin (painted light teal) was being treated as shell, so it stayed with his back and stretched into a cone when he leaned.
  - kai_rigid.py now builds the head region by shape (head-bone height and width) instead of from points already weighted mostly to Head.
  - Head points are never shell or rim; any head-skin-coloured shell points within 0.9× the head length behind the head become head. That's 70 points on stage 2 and 64 on stage 3; on stage 3 the rest of that area is his crest, which stays with the shell.
  - The "whole piece" rule can't drop head skin: it's added after that rule.
  - The stretch now sits in the dark shell rim, where it barely shows.
  - Lesson: colour renders by bone (Head blue, Spine01 yellow) to see which bone each part of the head follows.
  - The faint "ghost" spots on stage 2 and 3 heads are painted into Meshy's texture (visible at rest too), not the rig.
- Kai follow-up:
  - Locking the head/shell joining skin fully to the head moved all the stretch into the shell rim (a black wedge on the stage 2 shell top).
  - Now that skin (shell points painted with head skin, within 0.9× head length) is a smooth blend between head and shell, plus a 5-ring soft band around the head.
  - Added CLIPS.calm={k:.5,look:.5}: head and neck turn half as far relative to the body, and the enemy look-at is halved. Less head-vs-shell motion means less seam stretch.
  - Stage 3's hood is still locked to his back. In the spin his whole body bows under it, which no rig setting fixes; the real fix is a stage 3 redraw with the headdress clear of the head.
  - Moving the rigid line lower on the jaw made things worse (the stretch went into the neck); not kept.
- Kai stage 3 REBUILT (Dec 15): redrawn from the old stage 3 picture with the hood-style feather headdress replaced by a small gold crown on his head plus a short feather fan on the back of his shell (ends at chin height, clear gap around the head). Prompt in meshy_work/kai3/prompt.txt.
  - Cost: 12 redraw + ~15 model + 5 rig + 18 moves.
  - Lesson: never let a headdress, hood or collar wrap around the head. Anything near the head should either sit ON the head (moves with it) or stay clear of it.
  - Bake bug found: the trident lock took any piece near the trident's infinite line, which grabbed foot and body pieces on this model, and the mesh flew around in the engine. It's now limited to the trident's own length (1st–99th percentile of its hand points, ±3 cm).
  - Bind-pose renders can't show bad weights. Always check a moving frame, e.g. compare the mesh bottom/top with the unbaked file.

## RULES FOR EVERY FUTURE CHAMPION (learned on Kai — follow before spending credits)
Kai was approved "perfect" on Dec 15, 2026. These rules exist so the next champion doesn't need rebuilds.

### Redraw (cheapest place to fix things: 12 credits vs ~50 per rebuilt stage)
1. Nothing wraps around the head. Hoods, high collars and headdresses either sit ON the head (a crown or helmet that moves with it) or stay clearly away from it (a fan on the back). Leave a visible gap of background all around the head outline.
2. Back-mounted hard parts (shell, pack, wings, feather fans) are compact and sit on the back only. From the front, only a thin edge shows. They never wrap the sides or come under the arms. The arms stay clear of them in the A-pose.
3. Wide A-pose: arms down and out about 45°, with a big gap between arms and body.
4. Weapon: short and chunky, in the right fist, with a clear gap from the body, legs, head and other arm. Left hand open.
5. Check all three stage redraws for rules 1–4 before making any 3D model.

### Choosing moves (3 credits each; test on stage 1 first)
6. Skill moves keep the weapon arm at or below chest height. Overhead raises are where Meshy rigs stretch most ("mozzarella" arms).
7. Free hands and fists stay off the face. Guard and block poses with fists on the snout need the arm nudge, or a different move.
8. Stepping strikes for ranged skills: rootPin so the champion lunges on the spot (no "run back" afterwards). Real melee hits: run in, then run home.
9. Score test moves (stretch, arm height, arm-in-body with the correction on) before buying them for all stages.

### Bake (kai_rigid.py is the newest template)
10. The head region is found by shape (above the head bone, within the head's width), never from points "already mostly Head". Head points are never shell or rim. Head-skin-coloured points the shell grabbed go back to the head or blend.
11. Skin that joins the skull to a back part blends smoothly between them. Don't make it fully rigid either way; that just moves the tear somewhere else.
12. The trident/weapon lock only takes pieces along the weapon's own length, never the infinite line through it.
13. After every bake, check a MOVING frame (mesh top/bottom vs the unbaked file) and colour by bone. Bind-pose renders hide bad weights.

### Engine (ren3d.js options per champion)
14. calm:{k:.5,look:.5} for champions whose head is close to a shell, hood or collar.
15. nudge:{move:{out,fwd,near,side}} to move arms or fists away from the face. It only applies while that move is playing (isRunning), and the `near` option makes it ease in only when the hand is close to the head.
16. fxTip(target) is where thrown effects start (in front of the fist), never bladeTip.
17. An engine-wide correction made for one champion must not change approved champions. Pixel-compare every approved champion before and after (0 pixels different).

### Checking and publishing
18. Measure the weapon-to-head gap against the real head surface (gap.py style), not the head centre.
19. Published copies need both rewrites: '../ → './ AND new URL('..') → new URL('./'). After publishing, check for failed loads (HTTP ≥400) and step through frames to see every skill's effects.
20. Always state the current Meshy balance with each credit estimate.

### Learned on Arlo (approved Dec 15, 2026)
21. Strikes must READ as a swing: a big arc, fast. Never trim a strike down to whatever stays clear of the head if what's
    left is a short poke. Look for another clean strike inside the same move (Arlo uses 92's chop + rising slash), and keep
    the fade into a fast strike short (0.1 s). Judge it frame by frame with the moving camera close-up, not from numbers.
22. Melee run-in: slow from a run to a walk over the last ~0.9 m, then strike. Stop distance fits the weapon (sword .85,
    hammer .45, with the target at 1.9). Pin stepping strikes (rootMove + rootPin) so they don't drift into the target.
23. clampEnd:[move] when a move is cut before a dangerous follow-through: it freezes at the window end while it fades out.
24. Thrown effects: launch from the hand that actually throws or pushes, at the moment it's fully extended. Sprites are
    centred, so put the tail at the hand (start half a length ahead).
25. Buff shields cover the WHOLE body, hair and weapon included. Check every body point against the shield through the
    whole move at every stage (0 outside). Albert likes the faceted crystal look (glowing edges), not a smooth bubble.
26. Status tints (Chill etc.): blend the material colour, don't add coloured glow (red foxes turned pink).
27. After rigging, render bone colours from behind: cloth or capes in the head colour below the neck are tied to the head
    (the bake now moves them to Spine02 automatically, but check). A weapon reading "inside the head" in idle means a
    wrong tie, not a real clip.
28. Use 3–5 of Meshy's move tests on attacks first: sword/weapon combos clip chibi heads most often (Arlo: 5 of 8 failed).

## Fern (grove sprite healer, 5th champion, Dec 15 2026)
- Moves: 244 idle, 136 Root Snare (two-handed forward push, window 0–1.4), 130 Seedburst (wide sweeping cast, window .15–2.1), 134 Rejuvenation Bloom (low channel, .3–3.2), 176 hit (.3–1.35), 183 defeat (falls backward on the spot).
- Rejected moves: 137 (aims along the staff and the lantern goes into her cheek), 132/133/135 (staff up past the face), 129 (overhead).
- Chibi proportions: her big head hangs over her chest, so any level staff at chest height runs through her chin. Pick casts that sweep the staff out to the side. nudge slash fwd:52 lowers the arms so the staff passes under her chin.
- Measure with the real head-surface gap in EVERY skill, not just idle. wclip3's looser head shape said 0 while the staff was 8–15 cm inside her head.
- Wrist tilt (headClear) and head-as-solid (headSolid) didn't fix big chibi heads. Move choice and window trims did.
- Bake: renbattle/tools/champ_rigid.py (generic; CID=<id>). For non-Kai champions:
  - no shell rules and no grip rule
  - the head never takes shoulders or torso
  - mostly-arm pieces never become leg
  - always run the moving-frame check (baked vs unbaked mesh extents per move)
- Effects (fern-fx3d.js, art/fx-fern-{vine,seed,leaf,flower}.webp): opaque art on a solid magenta background, keyed out. Glowing seed art on black.
- Cost: ~234 credits (36 redraws, ~45 models, 15 rigs, 48 move tests, 42 moves, 48 effect art).

## Arlo (frost knight, sword, 6th champion, Dec 15 2026)
- Moves: 245 idle (sword held forward, ready), 92 Double Combo Attack for Frost Cleave (first downward cut only,
  window .6–.98, beat .22), 220 Shield Push Left for Ice-Lance Burst (left-palm shove, window .3–2.1, beat .44; lances
  leave the LEFT palm), 365 Kneel on One Knee and Stand for Rune Ward (the clip STARTS kneeling: the 0.15 s fade reads as
  dropping to one knee; window 0–1.6, beat .08), 177 hit, 188 defeat (pinned with rootMove+rootPin: it staggers 0.6 m forward).
- Rejected (20 tests, 60 credits): 99 Reaping Swing, 241/202/199 weapon combos, 128 Heavy Hammer Swing (sword overhead or
  through the head), 140/143 blocks (sword in his face), 147 Sword Parry (left fist on his face), 182 (backflip), 181.
- NEW engine option clampEnd:[moves]: freezes a move at its window end while it fades out. Without it, Frost Cleave played on
  into the cut-off second strike during the fade into the run home and the sword went 4 cm into his head.
- NEW bake rule (champ_rigid.py, all non-Kai champions): Meshy tied Arlo's stage 3 half-cape (behind him, neck to hips)
  to the HEAD bone, so it swung with his head (298 points). Points below the neck, behind the spine, still led by
  Head/neck now move that weight to Spine02. Spot it with the bone-colour render: head colour below the neck.
- Head-gap check on a stage reading "sword inside the head" in idle = some piece is tied to the head that isn't head.
- Sword run-in distance: stop 0.85 (AT) instead of Crag's hammer reach .45 (the target is at 1.9).
- Chill tint: lerp the foe's material colour toward ice blue (×0.4), don't add blue emissive (red foxes turned pink).
- Effects (arlo-fx3d.js, art/fx-arlo-{lance,crystal,arc,rune}.webp): crystal on magenta (keyed), the rest on black.
- Cost: ~240 credits (36 redraws, 45 models, 15 rigs, 60 move tests, 36 moves, 48 effect art).
- Albert's fixes (Dec 15): (1) the run straight into the cut felt rushed: the last 0.9 m slows from a run to a walk
  (SLOW in arlo.html), then the cut fades in over 0.28 s; window start moved to .56 for more wind-up (still 2–6 cm clear).
  (2) The ice lances looked like they came from his chest: the lance card is centred on its position, so start it half
  its length ahead of the palm (tail at the hand). The palm push also swings across his body right after its peak:
  fire at the peak (beat .45). (3) The ward shield must cover the WHOLE body incl. big chibi hair and the sword:
  a rounder dome (icosahedron detail 2) centred at 0.4 × height, sized from the real hair-top height, widened and
  shifted toward the sword side. Checked numerically: 0 body points outside the dome at every stage (/tmp/shieldchk.py).
- Albert, round 2: (1) Frost Cleave "isn't swinging, the arm just moves up gently": trimming the move to stay clear of
  the head had left only a short forward poke, and a 0.28 s fade blurred it. Now it plays 92's full combo, the chop down
  plus the rising slash (window .56–1.4, chop at .13, rising slash at .76 = beat slash2), with a 0.1 s fade, pinned
  (rootMove+rootPin). Head gap ≥1.9 cm. Effects: arc on the chop, a bigger upward arc plus the ice burst on the rising slash.
  LESSON: don't trim a strike down to the part that stays clear of the head if what's left doesn't read as a swing. Look
  for another clean strike inside the same move, and keep fades short on fast strikes.
  (2) He preferred the faceted crystal shield (icosahedron detail 1 with glowing edges) to the smooth bubble. Kept the
  faceted look, scaled 10% so its flat faces still cover the whole body (0 points outside at every stage).

## Digby (mole digger, shovel, 7th champion, Dec 15 2026)
- Moves: 246 idle, 262 Crouch and Push Forward for Shovel Jab (only the low lunging shove out of the crouch, window
  1.45–2.2, beat .33), 257 Angry Ground Stomp 2 for Dirt-Clod Toss (scoop low, fling forward; beat .6; the clod leaves
  from fxTip), 256 Angry Ground Stomp 1 for Burrow Burst (window 0–1.15, beat .37, right-arm nudge out 25), 172
  Electrocution Reaction for hit (arms out; clampEnd), 181 Electrocuted Fall for defeat (window 3.3–5.35 + clampEnd: as
  he settles face down the shovel creeps against his face; pinned).
- BODY TYPE LESSON: short arms + a big head with a LOW muzzle = hands at chest height are ON his face. 15 of 21 tests
  failed (241, 202, 199, 239, 104, 259, 214, 192 shovel through the head; 174, 171 hand on face; 184, 182...).
  For round chibi animals, test low and wide moves first: ground stomps, crouching pushes, arms-out reactions.
- BAKE BUG FIXED (champ_rigid.py): the limb-purity rule decided each mesh piece was "arm" or "leg" and moved all its
  ties to that side. Digby's fur pieces each cover arm AND thigh, so his arm skin got tied to his thighs and stretched
  into big flaps whenever an arm moved. Pieces that are genuinely part arm and part leg are now left alone (PURMIN), and
  Digby skips the rule entirely. ALWAYS compare a bone-colour render of the baked model against the unbaked one.
- Engine fixes that don't work for a face-down defeat: arm nudges, turning off the weapon floor lift (the shovel sank
  30 cm into the floor). Ending the move just before the contact and holding it (clampEnd) did.
- Effects (digby-fx3d.js, art/fx-digby-{clod,burst,mound}.webp, all on magenta, keyed): dirt burst + pebbles on the jab,
  arcing clod that splats into a sooty cloud (Blind = dusty colour tint), mounds popping up along the floor then a big
  eruption (Stun = the foe wobbles).
- Cost: 243 credits (48 redraws incl. one retry for a trowel-sized shovel, 45 models, 15 rigs, 66 move tests, 36 moves, 36 effect art).
- Albert, round 2 on Digby: (1) idle shovel slightly in his leg: nudge idle {side:'R',out:12}. (2) Dirt-Clod Toss
  "scooped air": swapped 257 for 280 Crouch Pick Throw Forward (the shovel blade really scrapes the floor, then an
  overhand throw; window .4–2.55, scoop .23, throw .88; dirt puff at the scoop). 398 put the shovel in his head. 12 credits.
  Stage 1 still touches his chin with the top of the handle for ~0.3 s while he holds the clod (stages 2–3 clear).
  (3) Defeat shovel "glitching": the floor fix searched for ANY arm turn that lifts the weapon out of the floor and
  picked very different ones on neighbouring frames (35–40 cm jumps). New options: floorTol (how far the weapon may dip
  in: .08 for a digging shovel) and floorSmooth (blend the floor lift in/out; 3) — now it moves like the fall itself.
  (4) LESSON: rebuild lc.json EVERY time a move is swapped: the old corrections are keyed by move name and get applied
  to the new move (they twisted his arm into his face).
  (5) Hit 172 Electrocution Reaction "looks like dancing": rejected; needs a real recoil move.
- Digby's hit is now built in code (CLIPS.flinch={dur,back,head,arms}): played over the idle, the upper body snaps back,
  the head jerks, the arms swing out, then it eases back with a small wobble. Tested 175 (static, then shovel in face),
  150 (shovel in face), 608 BeHit FlyUp (launches him 1 m up and lands him flat: too big for a hit). 9 credits.
  For chibi animals with big low faces, a code flinch is a good fallback when Meshy's hit reactions touch the face.
- Albert, round 3 on Digby: (1) Shovel Jab looked goofy (262 bends down before striking): now 260 Push Forward and Stop
  played 2.5x fast (new engine option CLIPS.speed={move:x}) = a quick two-handed lunge and pull-back; nudge slash fwd:50
  keeps the level shovel under his chin. 96 Kung Fu Punch flailed the shovel through his head. 12 credits.
  (2) A wedge stuck out of his right shoulder: the bake's weapon lock matched his grey-brown fur as "handle" and took
  226 forearm/upper-arm points on stage 1. Now (all non-Kai champions) arm-led points are never part of the weapon lock.
  (3) Stomp: his shovel fist rose to his cheek; nudge ward {side:'R',out:-25} (lower) clears it (5–6 cm).
  MISTAKE TO AVOID: a regex edit of "nudge:{ward:{" matched KAI's line first (Kai comes earlier in CLIPS) and changed his
  approved setting. Caught by the pixel check before publishing. Always anchor CLIPS edits to the champion's own entry
  ("  digby:{use:") and pixel-check approved champions before every publish.
- Albert, round 4 on Digby: the jab still looked like bending down (260 pitches his chest ~35-50° toward the floor).
  New engine option CLIPS.upright={move:k}: while the move plays, the HIPS turn back toward their standing angle by k
  (the thighs are counter-turned so the feet stay put), then the chest toward vertical; arms keep their motion.
  First version straightened only the chest and he still looked bent: in 260 the hips themselves tip ~65°. Digby: upright
  {slash:.75} -> head over hips 7° (idle ~5°), shovel 2.3-4.4 cm from his head, feet on the floor as in idle. NOTE: Meshy's
  spine names run bottom-up on some rigs (Digby: Hips > Spine02 > Spine01 > Spine = chest); the option sorts by chain depth.
- Albert, round 5 on Digby (his idea): run-then-jab never looked smooth and the jab's legs still bent. Now he CHARGES:
  new engine option CLIPS.charge={from,t}: legs + hips from the run, upper body holding move <from>'s pose at time t
  (two layers, made at load). Digby: charge {from:'slash',t:1.45} + nudge charge {fwd:70} (the push pose was made for
  hips tipped 65°: on upright running legs the shovel pointed up at his face), then the last shove + pull-back (slash
  window 1.3–2.3, 1.5x, beat .45). Held (timeScale 0) actions don't count as running: armNudge counts the charge layer.
  Shovel 7–10 cm from his head while charging. A charge layer is a good general tool for any melee run-in.
- Albert, round 6: "a slight hiccup" between arriving and the strike. Measured: the hand jumped 22 cm in one frame (the
  strike restarted the move at an earlier, less extended moment, with different arm and leg settings). Now
  charge.strike:true: the strike carries straight on from the held charge pose (same upper-body layer, now playing),
  the legs blend from running to standing (idle legs layer); stored arm corrections are off during it. Biggest
  frame-to-frame change at the arrival: 26 cm -> 3 cm. Measure hiccups as frame-to-frame velocity change.
