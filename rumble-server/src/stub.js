/* A stand-in browser for running the Recess Rumble game page on the server.
   The page builds a 3D scene, sounds and buttons as it loads; here every one of
   those is a do-nothing object, so only the match itself (players, ball,
   keepers, score, clock) does any real work. */
const CACHE = new WeakMap();
// one shared do-nothing object: any property, call or `new` gives it back
function nothing() {
  const f = function () {};
  const p = new Proxy(f, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined;               // not a promise
      if (k === 'length') return 0;
      if (k === 'toString' || k === 'valueOf') return () => '';
      if (k === 'prototype') return f.prototype;
      return p;
    },
    set() { return true; },
    apply() { return p; },
    construct() { return p; },
    has() { return true; },
  });
  return p;
}
export const NOTHING = nothing();

// The one piece of three.js the match itself uses: points in space.
class Vector3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone() { return new Vector3(this.x, this.y, this.z); }
  add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  multiplyScalar(s) { this.x *= s; this.y *= s; this.z *= s; return this; }
  lerp(v, a) { this.x += (v.x - this.x) * a; this.y += (v.y - this.y) * a; this.z += (v.z - this.z) * a; return this; }
  length() { return Math.hypot(this.x, this.y, this.z); }
  normalize() { const l = this.length() || 1; return this.multiplyScalar(1 / l); }
  distanceTo(v) { return Math.hypot(this.x - v.x, this.y - v.y, this.z - v.z); }
  applyQuaternion() { return this; }
  applyMatrix4() { return this; }
  setFromMatrixPosition() { return this; }
}
export const THREE = new Proxy({ Vector3 }, { get: (t, k) => (k in t ? t[k] : NOTHING), has: () => true });

export function browser(bridge, clock) {
  const document = new Proxy({}, { get: (t, k) => (k === 'hidden' ? false : NOTHING) });
  const window = {
    parent: { __soccerDuel: bridge },
    devicePixelRatio: 1,
    AudioContext: undefined, webkitAudioContext: undefined,
  };
  const noop = () => {};
  return {
    window, document, THREE,
    performance: { now: clock },
    location: { search: '?duel=1', href: 'https://rumble.orcuttabove.com/', origin: 'https://rumble.orcuttabove.com' },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    navigator: { userAgent: 'server', maxTouchPoints: 0, vibrate: noop },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    addEventListener: noop, removeEventListener: noop,
    requestAnimationFrame: noop, cancelAnimationFrame: noop,
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop,
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    getComputedStyle: () => NOTHING,
    Image: function () { return NOTHING; },
    ResizeObserver: function () { return NOTHING; },
  };
}
