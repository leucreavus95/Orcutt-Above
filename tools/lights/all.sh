# every room at once, four at a time: sh tools/lights/all.sh
cd "$(dirname "$0")/../.." && node -e "import('./lights-rules.js').then(r=>r.ROOMS.forEach(x=>console.log(x.id)))" | xargs -P 4 -n 1 node tools/lights/solve.mjs
