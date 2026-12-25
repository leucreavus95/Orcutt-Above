/* The arcade page with Museum Dash on it: node tools/museum/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('museum','Museum Dash',process.argv[2]).catch(crash);
