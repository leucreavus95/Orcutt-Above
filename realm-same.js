/* ================================================================
   THE SAME ON EVERY SCREEN. Villagers, workers and travelers are moved by each student's
   own page, and nobody sends their places around. So that two students see them in the same
   spot, whatever they do is worked out from the time (the server's, B.live.clock) and from
   dice that fall alike everywhere. Never Math.random() for where somebody goes.
     dice('g0',2,17)   a number from 0 to 1, always the same for the same words
   ================================================================ */
export function dice(...a){let h=2166136261;const s=a.join('|');for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}
