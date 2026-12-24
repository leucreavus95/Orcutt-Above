/* The arcade page with Sled Day on it: node tools/sled/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('sled','Sled Day',process.argv[2]).catch(crash);
