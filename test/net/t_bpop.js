// The battle popup: appears during Combat prep with battles, holds Roll/Reinforce/Retreat buttons, can be minimised; Battles card is gone.
const {setup,nextPh,toPh,info}=require('./harness');(async()=>{const S=await setup();const {H,Gp,errs}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
await H.evaluate(()=>{const D=window.RealmDebug(),G=D.G;let best=-1,by=1e9;D.cells.forEach((c,i)=>{if(!c.sea&&!c.dungeon&&c.p[1]<by&&!G.units.some(u=>u.at===i)){by=c.p[1];best=i}});
G.units.filter(u=>u.owner===2&&u.def==='fighter').forEach(u=>u.at=best);G.units.filter(u=>u.owner===1&&u.def==='fighter').forEach(u=>{u.at=best;u.moved=true});D.perform({a:'allycancel',to:3})});
await H.waitForTimeout(600);await nextPh(S,1);
let st=null;for(let i=0;i<20;i++){await H.waitForTimeout(400);st=await H.evaluate(()=>{const p=document.getElementById('bpop');return{vis:!!p&&!p.hidden&&p.offsetParent!==null,txt:p?p.textContent.replace(/\s+/g,' '):'',card:!!document.getElementById('bsec'),inPop:!!document.querySelector('#bpop #battles .btl')}});if(st.vis)break}
ok(!st.card,'no Battles card in the Game tab');
ok(st.vis,'battle popup is visible during combat: '+st.txt.slice(0,160));
ok(st.inPop,'the battle entry is inside the popup');
const btns=await H.evaluate(()=>[...document.querySelectorAll('#bpop button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()));
console.log(btns.join(' | '));
ok(btns.some(t=>/Retreat|Roll round|Reinforce/.test(t))||/Prep|Strike/.test(st.txt),'popup shows the battle controls or its prep text (the retreat button depends on the random map)');
await H.evaluate(()=>document.getElementById('bpmin').click());await H.waitForTimeout(200);
ok(await H.evaluate(()=>{const b=document.getElementById('bpbody');return b.offsetParent===null}),'minimising hides the list');
await H.evaluate(()=>document.getElementById('bpmin').click());await H.waitForTimeout(200);
ok(await H.evaluate(()=>document.getElementById('bpbody').offsetParent!==null),'and it opens again');
await H.screenshot({path:'bpop.png'});
console.log(errs&&errs.length?'ERRS '+errs.slice(0,3).join(' ; '):'no page errors');
await S.b.close();process.exit(fails?1:0)})()
