/* The arcade page with Big Bounce on it: node tools/boing/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('boing','Big Bounce',process.argv[2]).catch(crash);
