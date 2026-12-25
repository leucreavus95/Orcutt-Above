/* The arcade page with Tube Rush on it: node tools/tube/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('tube','Tube Rush',process.argv[2]).catch(crash);
