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
});

if (out !== html) fs.writeFileSync(file, out);

// the 3D world loads its camps, labyrinth and gathering as modules, so those need a stamp too
for (const name of ['realm3d.html', 'realm-gather.js', 'realm-forge.js', 'realm-cook.js', 'realm-camps.js', 'realm-maze.js', 'realm-village.js']) {
  const world = path.join(__dirname, name);
  const page = fs.readFileSync(world, 'utf8');
  fs.writeFileSync(world, page.replace(/(from '\.\/realm-[a-z]+\.js)(\?v=\d+)?'/g, `$1?v=${stamp}'`));
}
console.log(`stamped ${count} script tags with ?v=${stamp}`);
