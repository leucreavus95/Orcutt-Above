/* The arcade page with Late Bell on it: node tools/late/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('late','Late Bell',process.argv[2]).catch(crash);
