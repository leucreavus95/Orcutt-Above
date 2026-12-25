/* The arcade page with Paper Hop on it: node tools/hop/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('hop','Paper Hop',process.argv[2]).catch(crash);
