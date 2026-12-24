#!/usr/bin/env node
/* Stamps a version on every local script tag in index.html, so browsers fetch
   the new file after a deploy instead of serving a cached copy.
   Run `node bump.js` before committing a change to any .js file. */
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'index.html');
const html = fs.readFileSync(file, 'utf8');
const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 12); // yyyymmddhhmm

let count = 0;
const out = html.replace(/<script src="(?!https?:)([^"?]+\.js)(\?v=\d+)?"/g, (m, src) => {
  count++;
  return `<script src="${src}?v=${stamp}"`;
})
  // the Realm's files wait until somebody opens it (realm-load.js), also one that was just added as a plain script
  .replace(/(<script src="realm-(?!load\.|passes\.)[^"]+")>/g, '$1 type="text/realm">');

if (out !== html) fs.writeFileSync(file, out);

// the 3D world loads its camps, labyrinth and gathering as modules, so those need a stamp too
for (const name of ['realm3d.html', 'student.js']) {   // both load the student's 3D figure when it is needed
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(import\('\.\/student3d\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
// Recess Rumble loads its picture and its students' moves as modules
for (const [name, re] of [['soccer3d.html', /(src="\.\/rumble-hd\.js)(\?v=\d+)?/g], ['rumble-hd.js', /(from '\.\/(?:student3d|rumble-pose)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Homework Horde: the page, then what its picture is made of
for (const [name, re] of [['horde3d.html', /(src="\.\/horde3d\.js)(\?v=\d+)?/g], ['horde3d.js', /(from '\.\/(?:student3d|rumble-pose|realm-foeskin|horde-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Hallway Run, the same way
for (const [name, re] of [['hall3d.html', /(src="\.\/hall3d\.js)(\?v=\d+)?/g], ['hall3d.js', /(from '\.\/(?:student3d|rumble-pose|hall-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Lunch Rush, the same way
for (const [name, re] of [['lunch3d.html', /(src="\.\/lunch3d\.js)(\?v=\d+)?/g], ['lunch3d.js', /(from '\.\/(?:student3d|rumble-pose|lunch-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Supply Drop, the same way
for (const [name, re] of [['supply3d.html', /(src="\.\/supply3d\.js)(\?v=\d+)?/g], ['supply3d.js', /(from '\.\/(?:student3d|rumble-pose|supply-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Lights Out, the same way
for (const [name, re] of [['lights3d.html', /(src="\.\/lights3d\.js)(\?v=\d+)?/g], ['lights3d.js', /(from '\.\/(?:student3d|rumble-pose|lights-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Recess Rider, the same way
for (const [name, re] of [['rider3d.html', /(src="\.\/rider3d\.js)(\?v=\d+)?/g], ['rider3d.js', /(from '\.\/(?:student3d|rumble-pose|rider-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Chess: its page, then what its picture is made of
for (const [name, re] of [['chess.html', /(src="(?:\.\/)?chess(?:3d|-engine)\.js)(\?v=\d+)?/g], ['chess3d.js', /(from '\.\/chess-room\.js)(\?v=\d+)?/g], ['chess-room.js', /(from '\.\/(?:student3d|rumble-pose)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Cart Drift, the same way
for (const [name, re] of [['drift3d.html', /(src="\.\/drift3d\.js)(\?v=\d+)?/g], ['drift3d.js', /(from '\.\/(?:student3d|rumble-pose|drift-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Desk Defense, the same way
for (const [name, re] of [['desk3d.html', /(src="\.\/desk3d\.js)(\?v=\d+)?/g], ['desk3d.js', /(from '\.\/(?:student3d|rumble-pose|realm-foeskin|desk-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Pond Day, the same way
for (const [name, re] of [['pond3d.html', /(src="\.\/pond3d\.js)(\?v=\d+)?/g], ['pond3d.js', /(from '\.\/(?:student3d|rumble-pose|pond-rules|pond-fish)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Gym Volleyball, the same way
for (const [name, re] of [['volley3d.html', /(src="\.\/volley3d\.js)(\?v=\d+)?/g], ['volley3d.js', /(from '\.\/(?:student3d|rumble-pose|volley-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Locker Tower, the same way
for (const [name, re] of [['camp3d.html', /(src="\.\/camp3d\.js)(\?v=\d+)?/g], ['camp3d.js', /(from '\.\/(?:student3d|rumble-pose|realm-moves|camp-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['golf3d.html', /(src="\.\/golf3d\.js)(\?v=\d+)?/g], ['golf3d.js', /(from '\.\/(?:student3d|rumble-pose|golf-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['snack3d.html', /(src="\.\/snack3d\.js)(\?v=\d+)?/g], ['snack3d.js', /(from '\.\/(?:student3d|rumble-pose|snack-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['swing3d.html', /(src="\.\/swing3d\.js)(\?v=\d+)?/g], ['swing3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|swing-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['trick3d.html', /(src="\.\/trick3d\.js)(\?v=\d+)?/g], ['trick3d.js', /(from '\.\/(?:student3d|rumble-pose|trick-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['dodge3d.html', /(src="\.\/dodge3d\.js)(\?v=\d+)?/g], ['dodge3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|dodge-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['kart3d.html', /(src="\.\/kart3d\.js)(\?v=\d+)?/g], ['kart3d.js', /(from '\.\/(?:student3d|student-light|realm-light|rumble-pose|kart-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['mice3d.html', /(src="\.\/mice3d\.js)(\?v=\d+)?/g], ['mice3d.js', /(from '\.\/(?:student3d|rumble-pose|mice-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['climb3d.html', /(src="\.\/climb3d\.js)(\?v=\d+)?/g], ['climb3d.js', /(from '\.\/(?:student3d|rumble-pose|climb-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Paint Takeover, the same way
for (const [name, re] of [['paint3d.html', /(src="\.\/paint3d\.js)(\?v=\d+)?/g], ['paint3d.js', /(from '\.\/(?:party-kit|paint-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Floor Drop, the same way
for (const [name, re] of [['drop3d.html', /(src="\.\/drop3d\.js)(\?v=\d+)?/g], ['drop3d.js', /(from '\.\/(?:party-kit|drop-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Band Room Battle, the same way
for (const [name, re] of [['band3d.html', /(src="\.\/band3d\.js)(\?v=\d+)?/g], ['band3d.js', /(from '\.\/(?:party-kit|band-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Duck Parade, the same way
for (const [name, re] of [['duck3d.html', /(src="\.\/duck3d\.js)(\?v=\d+)?/g], ['duck3d.js', /(from '\.\/(?:party-kit|duck-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Splash Maze, the same way
for (const [name, re] of [['splash3d.html', /(src="\.\/splash3d\.js)(\?v=\d+)?/g], ['splash3d.js', /(from '\.\/(?:party-kit|splash-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Book Bridge, the same way
for (const [name, re] of [['bridge3d.html', /(src="\.\/bridge3d\.js)(\?v=\d+)?/g], ['bridge3d.js', /(from '\.\/(?:party-kit|bridge-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Hot Potato, the same way
for (const [name, re] of [['potato3d.html', /(src="\.\/potato3d\.js)(\?v=\d+)?/g], ['potato3d.js', /(from '\.\/(?:party-kit|potato-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Last Chair, the same way
for (const [name, re] of [['chair3d.html', /(src="\.\/chair3d\.js)(\?v=\d+)?/g], ['chair3d.js', /(from '\.\/(?:party-kit|chair-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Box Car Bounce, the same way
for (const [name, re] of [['boxcar3d.html', /(src="\.\/boxcar3d\.js)(\?v=\d+)?/g], ['boxcar3d.js', /(from '\.\/(?:party-kit|boxcar-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Chalk Trails, the same way
for (const [name, re] of [['chalk3d.html', /(src="\.\/chalk3d\.js)(\?v=\d+)?/g], ['chalk3d.js', /(from '\.\/(?:party-kit|chalk-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Bubble Bump, the same way
for (const [name, re] of [['bubble3d.html', /(src="\.\/bubble3d\.js)(\?v=\d+)?/g], ['bubble3d.js', /(from '\.\/(?:party-kit|bubble-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Glow Puck, the same way
for (const [name, re] of [['puck3d.html', /(src="\.\/puck3d\.js)(\?v=\d+)?/g], ['puck3d.js', /(from '\.\/(?:party-kit|puck-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Penalty Party, the same way
for (const [name, re] of [['penalty3d.html', /(src="\.\/penalty3d\.js)(\?v=\d+)?/g], ['penalty3d.js', /(from '\.\/(?:party-kit|penalty-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Slice Day, the same way
for (const [name, re] of [['slice3d.html', /(src="\.\/slice3d\.js)(\?v=\d+)?/g], ['slice3d.js', /(from '\.\/(?:student3d|rumble-pose|slice-rules|slice-things)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Class Pet Heist, the same way
for (const [name, re] of [['heist3d.html', /(src="\.\/heist3d\.js)(\?v=\d+)?/g], ['heist3d.js', /(from '\.\/(?:student3d|rumble-pose|heist-rules|heist-live)\.js)(\?v=\d+)?/g], ['heist-live.js', /(from '\.\/heist-rules\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// what the party games share
{
  const file2 = path.join(__dirname, 'party-kit.js');
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g, `$1?v=${stamp}`));
}
for (const name of ['student3d.js', 'student-face.js']) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(from '\.\/student-[a-z]+\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
for (const name of ['realm3d.html', 'realm-gather.js', 'realm-forge.js', 'realm-cook.js', 'realm-camps.js', 'realm-maze.js', 'realm-mazenight.js', 'realm-mazefrost.js', 'realm-mazewing.js', 'realm-cold.js', 'realm-village.js', 'realm-home.js', 'island3d.html', 'realm-crowd.js', 'realm-friends.js', 'realm-thin.js', 'realm-furnish.js', 'island-sim.js', 'realm-ride.js', 'realm-folk.js', 'realm-racing.js', 'realm-emotes.js', 'realm-craft.js', 'realm-bench3d.js', 'realm-rooms.js', 'realm-roam.js', 'realm-roamzones.js', 'realm-danger.js', 'realm-wave.js', 'realm-roamdoor.js', 'realm-roamcard.js', 'realm-fig3d.js', 'realm-arena3d.js', 'realm-helpers.js', 'realm-fire.js', 'realm-workers.js', 'realm-walkers.js', 'realm-campart.js', 'realm-bodies.js', 'student-light.js', 'realm-warm.js']) {
  const world = path.join(__dirname, name);
  const page = fs.readFileSync(world, 'utf8');
  fs.writeFileSync(world, page.replace(/((?:from |import\()'\.\/(?:realm-[a-z0-9]+|island-sim|student3d|student-gait|three-simplify)\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
// what the live site's version is: an old page in a browser compares itself with this (verCheck in index.html)
fs.writeFileSync(path.join(__dirname, 'version.txt'), `?v=${stamp}\n`);
console.log(`stamped ${count} script tags with ?v=${stamp}`);
