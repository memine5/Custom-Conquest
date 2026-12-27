// Corruption (step 5): Suggest, arrows and threats of the god's player only use what the god can see; each tip can be done; the team sees no secret.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok':'FAIL',m)},errs=[];
(async()=>{try{
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.console.error=(...a)=>errs.push(String(a[0])+' '+(a[1]&&a[1].stack||a[1]||'').toString().slice(0,400))}}).window;await sleep(120);
w.__CRPOP=1;w.document.getElementById('m-local').click();await sleep(10);w.document.querySelector('.crpb.cr').click();await sleep(20);
const L=w.RealmDebug().NET.lobby;for(let k=1;k<=8;k++){L.cfg[k].off=k>3;L.cfg[k].dk=['','smoke','nature','greed'][k]}w.RealmDebug().perform({a:'newmap'});w.document.querySelectorAll('.crvol')[2].click();for(let k=1;k<4;k++)L.cfg[k].rd=true;w.document.getElementById('l-start').click();await sleep(40);
const D=()=>w.RealmDebug(),G=()=>D().G,C=()=>D().cells,R=w.RealmCr,cr=()=>G().cr,PH=w.RealmSim().PH,U=w.RealmGodUi;
const put=(def,owner,at,n=1,x={})=>{const o=[];for(let i=0;i<n;i++){const u=Object.assign({id:G().nid++,def,owner,at,hp:1,left:2},x);G().units.push(u);o.push(u)}return o};
const wipe=()=>{G().units=G().units.filter(u=>u.def==='castle'||u.def==='cr-heart'||u.def==='cr-god');G().battles=[];G().traps=[]};
const see9=()=>{const s=w.document.getElementById('actsel');s.value='103';s.dispatchEvent(new w.Event('change'));D().api.render()};
const to=(ph,sub)=>{for(let i=0;i<90;i++){if(i&&PH[G().ph]===ph&&(!sub||(ph==='Move'?G().ms:G().cs)===sub))return true;wipe();put('foot',1,C().findIndex(c=>c.cap===1));G().cards.chc={};(G().tr.hand||[]).forEach(q=>(q||[]).forEach(z=>{if(z&&!z.k)z.k='x'}));if(cr().run)cr().run=null;D().perform({a:'next',as:1})}console.log('FAIL-TO',ph,sub);return false};
for(let i=0,l=0;i<C().length&&l<25;i++){const c=C()[i];if(!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[i]){R.taint(i,true);l++}}
const tips=()=>{const out=[],sk={};for(let i=0;i<12;i++){const t=U.tip(sk);if(!t)break;out.push(t);sk[t.key]=1}return out},view=()=>JSON.stringify([tips().map(t=>[t.key,Math.round(t.s*10)]),w.RealmWalk.look(9).map(x=>[x.u.id,x.r]),U.threat()]);
const hide=[['a hidden Rogue',(n)=>put('rogue',1,n,1,{hp:1})],['a Trap',n=>{G().traps.push({id:9001,t:'sinkhole',cid:'nature-sinkhole',o:1,at:n,hid:1})}],['a plan',n=>{(G().plans=G().plans||[]).push({id:1,o:1,o0:1,ids:[1],to:n,r:[n]})}],['cards and gold',()=>{G().cards.hand[1]=['smoke-assassinate','stone-reinforced-walls'];G().gold[1]=900}]];
for(const [ph,sub] of [['Draw'],['Move','prep'],['Combat','prep'],['Conquest'],['Recruit']]){
 to(ph,sub);wipe();cr().mana=40;cr().cast=null;see9();
 const cor=Object.keys(cr().cor).map(Number).filter(n=>!C()[n].dungeon&&!C()[n].cap),far=cor.filter(n=>!C()[n].nb.some(q=>G().units.some(u=>u.at===q)));
 put('cr-shade',9,far[0],12);put('cr-hulk',9,far[1],2,{hp:3});put('foot',2,far[2],6);put('fighter',1,far[3],9);if(ph==='Combat'){put('cr-shade',9,far[2],4);G().battles.push({at:far[2],sides:[2,9],round:0})}R.sync();
 const T=tips();ok((T.length>0||ph==='Conquest'||ph==='Draw')&&T.every(t=>t.t&&t.w&&/\.$/.test(t.t)),ph+': '+T.length+' tips, first: '+(T[0]&&T[0].t+' '+T[0].w));
 const dead=C().findIndex((c,n)=>!c.sea&&!c.dungeon&&!c.cap&&!cr().cor[n]&&!G().units.some(u=>u.at===n||c.nb.includes(u.at)||c.nb.some(q=>C()[q].nb.includes(u.at)&&u.owner===9)));
 const a=view();for(const [nm,f] of hide){if(dead<0)break;const u=G().units.slice(),t=G().traps.slice(),p=(G().plans||[]).slice(),hd=G().cards.hand[1],gd=G().gold[1];f(dead);const b=view();ok(a===b,ph+': '+nm+' changes nothing for the god');G().units=u;G().traps=t;G().plans=p;G().cards.hand[1]=hd;G().gold[1]=gd}
 if(T[0]){const s=D().perform(Object.assign({a:'crgod',as:3},T[0].it));ok(!s,ph+': the tip can be done '+(s||''));cr().run=null}
}
/* the team never reads the choices */
const s1=JSON.stringify(D().snapshot(1));ok(!/"gq"/.test(s1),'the team’s snapshot has no chosen list');ok(/"gq"/.test(JSON.stringify(D().snapshot(3)))||!cr().gq,'the god’s has it');
if(errs.length){console.log('ERRS',[...new Set(errs)].slice(0,4).join('\n'));bad++}
}catch(e){console.log('CRASH',e.stack.slice(0,600));bad++}
console.log(bad?'FAILED '+bad:'ALL OK');process.exit(bad?1:0)})();
