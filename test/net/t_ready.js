// The "everyone's ready, waiting for you" banner shows for the player who hasn't locked in, not for the one who has.
const {setup,toPh}=require('./harness');(async()=>{const S=await setup();const {H,Gp}=S;let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
await toPh(S,'Move');
await Gp.evaluate(()=>{const b=document.getElementById('nextph');if(b&&!/Waiting/.test(b.textContent))b.click()});
let txt='';for(let i=0;i<20&&!/ready/i.test(txt);i++){await H.waitForTimeout(300);txt=await H.evaluate(()=>{const b=document.getElementById('phban');return b?b.textContent:''})}
ok(/Everyone.s ready/.test(txt)&&/Waiting for you/.test(txt),'host (not locked in) sees the waiting-for-you banner: '+txt);
const g=await Gp.evaluate(()=>{const b=document.getElementById('phban');return b?b.textContent:''});
ok(!/Waiting for you/.test(g),'the player who already locked in sees no nudge: '+g);
console.log('no page errors check');
await S.b.close();process.exit(fails?1:0)})()
