// Pictures of docs/map-art/map-art.js with units on it: node scripts/make-map-styles.js <folder> (writes <folder>/ba/mu_<style>.png)
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const S=process.argv[2],R=require('path').resolve(__dirname,'../docs')+'/';const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});const p=await b.newPage({viewport:{width:1450,height:900},deviceScaleFactor:1.4});p.on('pageerror',e=>console.log('ERR',e.stack));await p.goto('file://'+R+'boss-art.html');
console.log(await p.evaluate(()=>[typeof unitArt,typeof castleArt,typeof bossArt,typeof CASTLE]));
await p.addScriptTag({content:fs.readFileSync(R+'map-art/map-art.js','utf8')});const M=JSON.parse(fs.readFileSync(R+'map-art/sample.json','utf8'));
for(const s of ['paint','paper','tile']){await p.evaluate(([M,s])=>{document.body.innerHTML='<div id=w style="position:absolute;left:0;top:0;width:1410px;height:828px"><canvas id=c width=1974 height=1159 style="display:block;width:1410px;height:828px"></canvas></div>';mapArt(document.getElementById('c'),M,s);
const at=i=>M.cells.find(q=>q.i===i).p,dy=s==='tile'?-4.9:0,RED='#d9483f',BLU='#3f8fe0';let h='';
const put=(i,svg,z,ox,oy)=>{const a=at(i);h+='<g transform="translate('+(a[0]+(ox||0))+' '+(a[1]+(oy||0)+dy)+') scale('+z+')">'+svg+'</g>'};
put(50,castleArt('cap2','forge',RED),.42,0,4);
put(38,unitArt('foot',RED),.25,-8,0);put(38,unitArt('foot',RED),.25,4,5);put(38,unitArt('siege',RED),.28,12,-6);
put(39,unitArt('fighter',BLU)||'',.27,-6,2);put(39,unitArt('dragon',BLU)||'',.34,8,-4);
put(28,bossArt('stone',true),.36,0,2);put(25,unitArt('priest',BLU)||'',.26,-4,2);put(25,unitArt('wizard',BLU)||'',.26,8,5);
document.getElementById('w').insertAdjacentHTML('beforeend','<svg viewBox="'+M.box.join(' ')+'" width=1410 height=828 style="position:absolute;left:0;top:0;overflow:hidden">'+h+'</svg>')},[M,s]).catch(e=>console.log(e.message));await p.waitForTimeout(250);await p.locator('#w').screenshot({path:S+'/ba/mu_'+s+'.png'})}
await b.close()})()
