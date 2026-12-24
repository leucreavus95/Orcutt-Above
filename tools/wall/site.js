/* The arcade page with Wall Dash on it: node tools/wall/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('wall','Wall Dash',process.argv[2]).catch(crash);
