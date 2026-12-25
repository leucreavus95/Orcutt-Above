/* The arcade page with Spiral Stairs on it: node tools/spiral/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('spiral','Spiral Stairs',process.argv[2]).catch(crash);
