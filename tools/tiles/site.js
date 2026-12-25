/* The arcade page with Note Hop on it: node tools/tiles/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('tiles','Note Hop',process.argv[2]).catch(crash);
