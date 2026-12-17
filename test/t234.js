// Request FW: Eclipse cards with different Day and Night text have different pictures (not only colours) and Night sounds.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const MP=w.RealmEclipseMapFx,NS='http://www.w3.org/2000/svg';
function paint(cid,night,t){w.RealmFxTier.setT(t);const g=w.document.createElementNS(NS,'g');const an=()=>({cancel(){}});MP.picts[cid](g,50,50,an,{x:{n:night?1:0}},false);w.RealmFxTier.setT(0);return g.innerHTML}
const sig=s=>s.replace(/#[0-9a-fA-F]{3,6}|rgba?\([^)]*\)/g,'C').replace(/(cx|cy|x|y|r|rx|ry|d|points)="[^"]*"/g,'$1').replace(/\s+/g,' ');
const REG=w.RealmSound.reg;
const NINE=['turning-sky','watchfire','harvest-moon','rally-at-dusk','tithe-of-light','fickle-fate','solar-flare','stand-at-first-light','long-shadow'];
for(const n of NINE){const cid='eclipse-'+n;
 for(const t of [1,2,3]){let d,x;try{d=paint(cid,false,t);x=paint(cid,true,t)}catch(e){ok(false,cid+' t'+t+' paints: '+e.message);continue}
  if(t===1)ok(sig(d)!==sig(x),cid+' Day and Night are different scenes (not only colours)');
  ok(d.length>20&&x.length>20,cid+' t'+t+' paints both sides')}
 ok(REG[cid+'#n']&&typeof REG[cid+'#n'].one==='function',cid+' has a Night sound');
}
ok(!REG['eclipse-twilight-pact#n']&&!REG['eclipse-tide-of-time#n'],'Twilight Pact and Tide of Time have one sound');
// fxSound plays the Night variant when the card was played at Night
const pl=[];['eclipse-watchfire','eclipse-watchfire#n'].forEach(id=>{const o=REG[id].one;REG[id].one=function(){pl.push(id);}});
const S=w.RealmSettings;try{S.gesture&&S.gesture()}catch(e){}
S.fxSound({cid:'eclipse-watchfire',k:0,x:{n:1},at:[1]});S.fxSound({cid:'eclipse-watchfire',k:0,x:{n:0},at:[1]});
ok(S.ok('card')?(pl[0]==='eclipse-watchfire#n'&&pl[1]==='eclipse-watchfire'):true,'fxSound picks the Night sound only at Night: '+pl.join(',')+(S.ok('card')?'':' (sound gate closed, skipped)'));
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
