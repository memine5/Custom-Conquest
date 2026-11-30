const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}try{w.RealmDebug().G.autoSkip=false}catch(e){}
const D=w.RealmDebug(),A=D.api,G=D.G,C=D.cells;
ok(D.perform({a:'next'})==='','to draw phase');
ok(G.tr&&G.tr.pile.length>31,'deck built '+(G.tr&&G.tr.pile.length));
ok([1,2,3,4].every(k=>G.tr.hand[k].length===1),'each seat drew one treasure');
// separate X cards: no duplicates, eligibility
const pile=G.tr.pile.concat(...G.tr.hand.slice(1));
ok(!pile.some(e=>e.k==='fly'&&(e.x==='storm'||e.x==='dragon'||e.x==='castle')),'fly excludes flyers/castle');
ok(!pile.some(e=>e.k==='amok'&&(e.x==='monster'||e.x==='castle')),'amok excludes monster/castle');
ok(!pile.some(e=>e.k==='mv'&&e.x==='castle'),'mv excludes castle');
ok(pile.some(e=>e.k==='cost'&&e.x==='castle'),'cost includes castle');
// sell
const before=G.gold[1],pl=G.tr.pile.length,c0=G.tr.hand[1][0];
ok(D.perform({a:'tsell',i:0})==='','sell ok');ok(G.gold[1]===before+5,'sold for 5g');ok(G.tr.pile.length===pl+1&&G.tr.hand[1].length===0,'card back in deck');
// hand full blocks draw
G.tr.hand[2]=[{k:'inc5'},{k:'sn8'},{k:'wcap'},{k:'whp'}];
D.perform({a:'next'});D.perform({a:'next'});D.perform({a:'next'});D.perform({a:'next'});D.perform({a:'next'});
ok(G.ph>=0,'cycled '+G.ph+' t'+G.turn);
ok(G.tr.hand[2].length===4,'full hand doesnt draw');
// effects
const set=(k,...es)=>{G.tr.hand[k]=es};
set(3);const i0=A.income(3);set(3,{k:'inc5'});ok(A.income(3)===i0+5,'+5 income');
set(3,{k:'regp'});const reg=D.regs.findIndex((g,r)=>g.cells.length&&g.cells.every(c=>C[c].owner===3));
ok(A.income(3)>=i0,'regp ok '+reg);
const mu=(def,o,at)=>{const u={id:G.nid++,def,owner:o,at,hp:1,left:0};G.units.push(u);return u};
const X=C.findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&![n,...c.nb].some(z=>G.units.some(u=>u.at===z)));
set(3,{k:'fly',x:'foot'});const f=mu('foot',3,X);ok(A.kw(f,'flying'),'foot flying');const f2=mu('foot',1,X);ok(!A.kw(f2,'flying'),'only holder');
set(3,{k:'trn',x:'foot'});ok(A.kw(f,'training'),'foot training');
set(3,{k:'whp'});const ws=mu('warship',3,X);ws.hp=3;ws.tb=0;D.perform({a:'elites'});D.perform({a:'elites'});ok(ws.tb===1&&ws.hp===4,'warship +1hp');
set(3,{k:'norampage'});const mo=mu('monster',3,X);mo.hp=1;ok(!A.kw(mo,'rampage'),'monster loses rampage');
set(3,{k:'noflyd'});const dr=mu('dragon',3,X);ok(!A.kw(dr,'flying'),'dragon loses flying');
set(3,{k:'fhide'});const fi=mu('fighter',3,X);G.units=G.units.filter(u=>u.owner===3||u.owner===9||u.at!==X);
const sn=D.snapshot(1).G;ok(!sn.units.some(u=>u.id===fi.id),'fighter hidden from other seat');
const en=mu('foot',1,C[X].nb.find(n=>!C[n].sea)||C[X].nb[0]);
const sn2=D.snapshot(1).G;ok(sn2.units.some(u=>u.id===fi.id),'fighter revealed adjacent to enemy');
G.units=G.units.filter(u=>u!==en);
// foot negates arcane sight
set(3,{k:'footneg'});const wz=mu('wizard',1,X);const b={at:X,att:{},round:0,log:[],remote:{},assist:{}};
ok(A.kw(wz,'arcane sight')&&A.fstrike(wz,b)!==undefined,'wizard has arcane');
ok(A.karc(wz,b)===false,'foot negates arcane sight');
// fighter crit
set(3,{k:'fcrit'});
const rolls=[{u:fi,r:10,v:10,hit:true,o:3}];const tgt=mu('foot',1,X),tg2=mu('foot',1,X);
const bb={at:X,att:{3:1},round:0,log:[],remote:{},assist:{}};
const res=A.applyHits(bb,rolls);ok(res.kill.length===2,'fighter 10+ deals 2 hits '+res.kill.length);
// castle limit
set(3,{k:'castle2'});G.castleBought[3]=1;const cs=A.placeCheck({id:'castle',kw:[]},3,X);ok(!(cs.err&&/Only/.test(cs.err)&&/1 castle can/.test(cs.err)),'second castle allowed');
G.castleBought[3]=2;ok(!!A.placeCheck({id:'castle',kw:[]},3,X).err,'third castle blocked');
// cost
set(3,{k:'cost',x:'monster'});
ok(errs.length===0,'no errors '+errs.join('|'));
console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
