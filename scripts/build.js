const fs=require('fs');const {minify}=require('html-minifier-terser');
(async()=>{const src=fs.readFileSync(process.argv[2],'utf8');
const out=await minify(src,{collapseWhitespace:true,conservativeCollapse:true,removeComments:true,minifyCSS:{level:{1:{specialComments:0},2:{mergeSemantically:false,restructureRules:false}}},
 minifyJS:{compress:{passes:2,keep_fargs:true,keep_infinity:true},mangle:true,format:{ascii_only:false}},keepClosingSlash:true,caseSensitive:true});
fs.writeFileSync(process.argv[3],out);console.log(src.length,'->',out.length,(100*out.length/src.length).toFixed(1)+'%')})().catch(e=>{console.error('ERR',e.message);process.exit(1)})
