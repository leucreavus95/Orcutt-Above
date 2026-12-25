/* The arcade page with Pancake Tower on it: node tools/pancake/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('pancake','Pancake Tower',process.argv[2]).catch(crash);
