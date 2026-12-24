/* The arcade page with Dino Dash on it: node tools/dino/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('dino','Dino Dash',process.argv[2]).catch(crash);
