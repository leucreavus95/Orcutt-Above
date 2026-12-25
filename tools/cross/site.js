/* The arcade page with Crossing Guard on it: node tools/cross/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('cross','Crossing Guard',process.argv[2]).catch(crash);
