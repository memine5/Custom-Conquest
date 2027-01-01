// Takes a real piece of the painted map and the real figures out of the built game for the page docs/unit-menu/page.html (menus for a space with units).
// node docs/unit-menu/make-data.js -> data.json + map.jpg here (needs PW_CHROMIUM); node docs/unit-menu/build.js puts them into docs/unit-menu.html
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{openGame}=require('../../test/net/solo.js');
const IDS='foot rogue priest fighter wizard monster dragon general raider hydra archmage lich'.split(' ');
(async()=>{const b=await chromium.launch({executablePath:process.env.PW_CHROMIUM}),p=await openGame(b,{enh:true,w:1700,h:1150,dpr:1.5,wait:2500});
await p.evaluate(()=>{const s=document.createElement('style');s.textContent='#map{visibility:hidden!important}#upop,#tipline,.zbar,#handbar,.top,.side{opacity:0!important}';document.head.appendChild(s)});
const m=await p.evaluate(()=>{const r=document.getElementById('map').getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
const Z=+process.env.Z||4,FX=+process.env.FX||.5,FY=+process.env.FY||.5;await p.mouse.move(m[0]+m[2]*FX,m[1]+m[3]*FY);for(let i=0;i<Z;i++){await p.mouse.wheel(0,-240);await p.waitForTimeout(250)}await p.waitForTimeout(2500);
const D=await p.evaluate(ids=>{const D=RealmDebug(),C=D.cells,M=document.getElementById('map'),q=M.getScreenCTM(),K=RealmFigures.kit(),r=document.querySelector('.mapwrap').getBoundingClientRect(),W=1000,H=760,x0=r.x+(r.width-W)/2,y0=r.y+40;
 const X=x=>+(x*q.a+q.e-x0).toFixed(1),Y=y=>+(y*q.d+q.f-y0).toFixed(1),cells=[];
 C.forEach((c,i)=>{if(!c||!c.p)return;const x=X(c.p[0]),y=Y(c.p[1]);if(x<-60||y<-60||x>W+60||y>H+60)return;cells.push({i,x,y,sea:!!c.sea,dun:!!c.dungeon,nb:c.nb,nm:c.name,own:c.owner,d:c.d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g,(a,x,y)=>X(+x)+' '+Y(+y))})});
 const B=RealmFigures.box,F={};for(const id of ids){const u=K.UNITART[id];F[id]={b:B[id],e:!!u.e,s:K.unitArt(id,'#d8433b','ram'),s2:K.unitArt(id,'#e2b93b','ram')}}
 return {W,H,k:q.a,x0,y0,cells,F}},IDS);
await p.screenshot({path:path.join(__dirname,'map.jpg'),type:'jpeg',quality:82,clip:{x:D.x0,y:D.y0,width:D.W,height:D.H}});
fs.writeFileSync(path.join(__dirname,'data.json'),JSON.stringify(D));console.log(D.k,D.cells.length,JSON.stringify(D).length,p.errs);await b.close()})().catch(e=>{console.log(e.stack);process.exit(1)});
