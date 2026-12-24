// Reads the packed 3D models. One decoder for everyone who loads them: champions, monsters, props and arenas.
// (Brontos was the first champion and had his own player here; he is in rebuilt3d.js now, with the others.)
let DEC=null;
export async function decoder(){if(DEC)return DEC;const d=(await import('../three-meshopt.js')).MeshoptDecoder;await d.ready;return DEC=d}
