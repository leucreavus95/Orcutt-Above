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
  .replace(/(<script src="realm-(?!load\.|call\.|passes\.|press\.)[^"]+")>/g, '$1 type="text/realm">');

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
// The lessons page and the graded papers page load plain scripts and their own stylesheets
for (const name of ['lesson.html', 'fix.html']) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))(\?v=\d+)?"/g, `$1?v=${stamp}"`));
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
for (const name of ['student3d.js', 'student-face.js']) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(from '\.\/student-[a-z]+\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
for (const name of ['realm3d.html', 'realm-gather.js', 'realm-forge.js', 'realm-cook.js', 'realm-camps.js', 'realm-maze.js', 'realm-mazenight.js', 'realm-mazefrost.js', 'realm-mazewing.js', 'realm-cold.js', 'realm-village.js', 'realm-home.js', 'island3d.html', 'realm-crowd.js', 'realm-friends.js', 'realm-thin.js', 'realm-furnish.js', 'island-sim.js', 'realm-ride.js', 'realm-folk.js', 'realm-racing.js', 'realm-emotes.js', 'realm-craft.js', 'realm-bench3d.js', 'realm-rooms.js', 'realm-roam.js', 'realm-roamzones.js', 'realm-danger.js', 'realm-wave.js', 'realm-roamdoor.js', 'realm-roamcard.js', 'realm-fig3d.js', 'realm-arena3d.js', 'realm-helpers.js', 'realm-fire.js', 'realm-workers.js', 'realm-walkers.js', 'realm-campart.js', 'realm-bodies.js', 'student-light.js', 'realm-warm.js', 'realm-life.js', 'realm-animals.js', 'realm-matework.js', 'realm-finds.js', 'realm-call.js', 'realm-dig.js']) {
  const world = path.join(__dirname, name);
  const page = fs.readFileSync(world, 'utf8');
  fs.writeFileSync(world, page.replace(/((?:from |import\()'\.\/(?:realm-[a-z0-9]+|island-sim|student3d|student-gait|three-simplify)\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
// what all the 3D arcade games share
for (const name of [...fs.readdirSync(__dirname).filter(f => /^[a-z]+3d\.js$/.test(f)), 'arcade-fast.js', 'arcade-kit.js', 'grow-kit.js', 'puzzle-kit.js', 'play-kit.js', 'party-kit.js']) {
  const file2 = path.join(__dirname, name), was = fs.readFileSync(file2, 'utf8'), now = was.replace(name === 'arcade-fast.js' ? /(from '\.\/(?:student3d)\.js)(\?v=\d+)?/g : /(from '\.\/(?:arcade-fast|student-light)\.js)(\?v=\d+)?/g, `$1?v=${stamp}`);
  if (now !== was) fs.writeFileSync(file2, now);
}
// what the live site's version is: an old page in a browser compares itself with this (verCheck in index.html)
fs.writeFileSync(path.join(__dirname, 'version.txt'), `?v=${stamp}\n`);
console.log(`stamped ${count} script tags with ?v=${stamp}`);
for (const [name, re] of [['stack3d.html', /(src="\.\/stack3d\.js)(\?v=\d+)?/g], ['stack3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|stack-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['ruler3d.html', /(src="\.\/ruler3d\.js)(\?v=\d+)?/g], ['ruler3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|ruler-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['pencil3d.html', /(src="\.\/pencil3d\.js)(\?v=\d+)?/g], ['pencil3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|pencil-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['combo3d.html', /(src="\.\/combo3d\.js)(\?v=\d+)?/g], ['combo3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|combo-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['dutch3d.html', /(src="\.\/dutch3d\.js)(\?v=\d+)?/g], ['dutch3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|dutch-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['gate3d.html', /(src="\.\/gate3d\.js)(\?v=\d+)?/g], ['gate3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|gate-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['flip3d.html', /(src="\.\/flip3d\.js)(\?v=\d+)?/g], ['flip3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|flip-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['cannon3d.html', /(src="\.\/cannon3d\.js)(\?v=\d+)?/g], ['cannon3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|cannon-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['candle3d.html', /(src="\.\/candle3d\.js)(\?v=\d+)?/g], ['candle3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|candle-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['snow3d.html', /(src="\.\/snow3d\.js)(\?v=\d+)?/g], ['snow3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|snow-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['dash3d.html', /(src="\.\/dash3d\.js)(\?v=\d+)?/g], ['dash3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|dash-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['bottle3d.html', /(src="\.\/bottle3d\.js)(\?v=\d+)?/g], ['bottle3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|bottle-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['dunk3d.html', /(src="\.\/dunk3d\.js)(\?v=\d+)?/g], ['dunk3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|dunk-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['dive3d.html', /(src="\.\/dive3d\.js)(\?v=\d+)?/g], ['dive3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|dive-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['chop3d.html', /(src="\.\/chop3d\.js)(\?v=\d+)?/g], ['chop3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|chop-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['orbit3d.html', /(src="\.\/orbit3d\.js)(\?v=\d+)?/g], ['orbit3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|orbit-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['hills3d.html', /(src="\.\/hills3d\.js)(\?v=\d+)?/g], ['hills3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|hills-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
for (const [name, re] of [['stomp3d.html', /(src="\.\/stomp3d\.js)(\?v=\d+)?/g], ['stomp3d.js', /(from '\.\/(?:student3d|student-light|rumble-pose|stomp-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// the small puzzle games: each page loads puzzle-kit.css and its own file, which loads puzzle-kit.js and its rules
for (const name of ['puzzle-kit.js', 'sling-rules.js', ...['roll', 'sling', 'books', 'gumball', 'bus', 'jars', 'sprinkle', 'pegs', 'nibble', 'swap', 'march', 'pinball', 'yarn', 'cubes'].flatMap(g => [`${g}3d.html`, `${g}3d.js`])]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(["']\.\/(?:student3d\.js|rumble-pose\.js|puzzle-kit\.(?:js|css)|[a-z]+-rules\.js|[a-z]+3d\.js))(\?v=\d+)?(?=["'])/g, `$1?v=${stamp}`));
}
// the games made with grow-kit.js: the page, then the kit, the rules and what the picture is made of
for (const id of ['hole','busrush','route','snowball','crayon','bee','cup','leaf','brick','claw','wash','bake','sprout','dig','store','moon','conga','flap','shrink']) {
  for (const [name, re] of [[id + '3d.html', new RegExp(`(src="\\./${id}3d\\.js)(\\?v=\\d+)?`, 'g')], [id + '3d.js', new RegExp(`(from '\\./(?:grow-kit|${id}-rules)\\.js)(\\?v=\\d+)?`, 'g')], ['grow-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g]]) {
    const file2 = path.join(__dirname, name);
    fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
  }
}
// The schoolyard games, which share play-kit.js, play-yard.js and play-kit.css
for (const name of ['play-kit.js', 'play-yard.js', 'home3d.js', 'home3d.html', 'foam3d.js', 'foam3d.html', 'freeze3d.js', 'freeze3d.html', 'hoops3d.js', 'hoops3d.html', 'touch3d.js', 'touch3d.html', 'pins3d.js', 'pins3d.html', 'field3d.js', 'field3d.html', 'ping3d.js', 'ping3d.html', 'pingpong-match.js', 'flag3d.js', 'flag3d.html', 'skate3d.js', 'skate3d.html', 'pool3d.js', 'pool3d.html', 'tug3d.js', 'tug3d.html', 'glide3d.js', 'glide3d.html', 'tether3d.js', 'tether3d.html']) {
  const file2 = path.join(__dirname, name);
  if (fs.existsSync(file2)) fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/((?:from '|src="|href=")\.?\/?(?:student3d|student-light|rumble-pose|play-kit|play-yard|[a-z]+-rules|pingpong-match|[a-z]+3d)\.(?:js|css))(\?v=\d+)?/g, `$1?v=${stamp}`));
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
// what the party games share
{
  const file2 = path.join(__dirname, 'party-kit.js');
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(/(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g, `$1?v=${stamp}`));
}
// Crossing Guard, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['cross3d.html', /((?:src|href)="\.\/(?:cross3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['cross3d.js', /(from '\.\/(?:arcade-kit|cross-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Late Bell, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['late3d.html', /((?:src|href)="\.\/(?:late3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['late3d.js', /(from '\.\/(?:arcade-kit|late-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Paper Hop, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['hop3d.html', /((?:src|href)="\.\/(?:hop3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['hop3d.js', /(from '\.\/(?:arcade-kit|hop-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Fizz Jet, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['fizz3d.html', /((?:src|href)="\.\/(?:fizz3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['fizz3d.js', /(from '\.\/(?:arcade-kit|fizz-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Spiral Stairs, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['spiral3d.html', /((?:src|href)="\.\/(?:spiral3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['spiral3d.js', /(from '\.\/(?:arcade-kit|spiral-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Sled Day, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['sled3d.html', /((?:src|href)="\.\/(?:sled3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['sled3d.js', /(from '\.\/(?:arcade-kit|sled-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Wall Dash, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['wall3d.html', /((?:src|href)="\.\/(?:wall3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['wall3d.js', /(from '\.\/(?:arcade-kit|wall-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Tube Rush, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['tube3d.html', /((?:src|href)="\.\/(?:tube3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['tube3d.js', /(from '\.\/(?:arcade-kit|tube-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Big Bounce, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['boing3d.html', /((?:src|href)="\.\/(?:boing3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['boing3d.js', /(from '\.\/(?:arcade-kit|boing-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Pancake Tower, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['pancake3d.html', /((?:src|href)="\.\/(?:pancake3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['pancake3d.js', /(from '\.\/(?:arcade-kit|pancake-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Museum Dash, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['museum3d.html', /((?:src|href)="\.\/(?:museum3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['museum3d.js', /(from '\.\/(?:arcade-kit|museum-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Skyline Roll, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['skyline3d.html', /((?:src|href)="\.\/(?:skyline3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['skyline3d.js', /(from '\.\/(?:arcade-kit|skyline-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Dino Dash, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['dino3d.html', /((?:src|href)="\.\/(?:dino3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['dino3d.js', /(from '\.\/(?:arcade-kit|dino-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Step Rush, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['steps3d.html', /((?:src|href)="\.\/(?:steps3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['steps3d.js', /(from '\.\/(?:arcade-kit|steps-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
// Note Hop, made with arcade-kit.js
for (const [name, re] of [['arcade-kit.js', /(from '\.\/(?:student3d|student-light|rumble-pose)\.js)(\?v=\d+)?/g], ['tiles3d.html', /((?:src|href)="\.\/(?:tiles3d\.js|arcade-kit\.css))(\?v=\d+)?/g], ['tiles3d.js', /(from '\.\/(?:arcade-kit|tiles-rules)\.js)(\?v=\d+)?/g]]) {
  const file2 = path.join(__dirname, name);
  fs.writeFileSync(file2, fs.readFileSync(file2, 'utf8').replace(re, `$1?v=${stamp}`));
}
