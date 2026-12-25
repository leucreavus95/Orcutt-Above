/* The arcade page with Fizz Jet on it: node tools/fizz/site.js <folder> (site served on 8123) */
const {site,crash}=require('../arcade/kit');site('fizz','Fizz Jet',process.argv[2]).catch(crash);
