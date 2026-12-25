/* The arcade page with Step Rush on it: node tools/steps/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('steps','Step Rush',process.argv[2]).catch(crash);
