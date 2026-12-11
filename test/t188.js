// Request DQ: Blink keyword (Blink card, Waystone, Shadow Step all give Blink).
const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),A=D.api,G=D.G,C=D.cells;
D.perform({a:'next'});D.perform({a:'next'}); // Move
const mu=(def,o,at,x={})=>{const u=Object.assign({id:G.nid++,def,owner:o,at,hp:1,left:2},x);G.units.push(u);return u};
G.units=G.units.filter(u=>u.owner===9);
const land=C.map((c,n)=>n).filter(n=>!C[n].sea&&!C[n].dungeon);
// find a at, ring1 all land, target at distance 2
let at,tg;for(const a of land){const r1=C[a].nb.filter(n=>!C[n].sea&&!C[n].dungeon);if(!r1.length)continue;const t=r1.map(n=>C[n].nb).flat().find(z=>z!==a&&!C[a].nb.includes(z)&&land.includes(z));if(t!==undefined&&C[a].nb.every(n=>!C[n].sea&&!C[n].dungeon)){at=a;tg=t;break}}
console.log('at',at,'tg',tg);
C[at].nb.forEach(n=>mu('foot',1,n));
G.tr.hand[3]=[];const wz=mu('wizard',3,at);
const ids={};ids[wz.id]=true;
ok(w.RealmKW().some(k=>k[0]==='Blink'),'Blink is a keyword');
// Waystone: wizard has Blink, foot soldier does not
const fs1=mu('foot',3,at);G.tr.hand[3]=[{k:'wiztp'}];
ok(A.kw(wz,'blink')&&!A.kw(fs1,'blink'),'Waystone gives Wizards Blink only');
// granted status teleports; mixed group walks
G.tr.hand[3]=[];wz.at=at;wz.left=2;
ok(!A.kw(wz,'blink'),'no Blink without grant');
w.RealmStatus.setSt(wz,'Granted: Blink',G.turn);
const r2=D.perform({a:'move',ids,to:tg,as:3});ok(r2==='','status Blink teleports '+r2);ok(wz.at===tg,'arrived by Blink');
const mv=wz.mv;ok(mv&&mv.tp===1&&mv.r.length===2,'route is a teleport');
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
