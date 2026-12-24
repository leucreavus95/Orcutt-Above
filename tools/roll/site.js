/* The arcade page with Skyline Roll on it: node tools/roll/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('roll','Skyline Roll',process.argv[2]).catch(crash);
