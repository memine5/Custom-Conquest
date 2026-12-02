// Captures short in-game clips (JPEG frames) of the newest visual changes for the Recent Changes Reel artifact.
// Usage: PW_CHROMIUM=/opt/pw-browsers/chromium node scripts/reel/capture.js <out.json> [clip,clip,...]
// Needs dist/index.html built. Edit the CLIPS table below for each batch of visual changes, then run scripts/reel/build.js.
const {setup,nextPh,toPh}=require('../../test/net/harness');
const fs=require('fs');
const out=process.argv[2]||'reel.json',only=(process.argv[3]||'').split(',').filter(Boolean);
async function rec(p,ms,clip,q){const fr=[],t0=Date.now();while(Date.now()-t0<ms){fr.push((await p.screenshot(Object.assign({type:'jpeg',quality:q||45},clip?{clip}:{}))).toString('base64'))}return{ms:Math.round((Date.now()-t0)/fr.length),frames:fr}}
const CLIPS={
 async lobby(S){const f=S.lobbyShot;
  return{title:'Card options in the lobby',text:'Hand sizes, cards drawn per turn and how many cards you start with are set in the Starting treasury & cards box; the switch keeps your deck\u2019s permanent buff in your opening hand.',ms:1000,frames:[f]}}
};
(async()=>{const res={};for(const k of Object.keys(CLIPS)){if(only.length&&!only.includes(k))continue;let lobbyShot=null;const S=await setup({lobby:async(H)=>{if(k!=='lobby')return;await H.evaluate(()=>document.querySelectorAll('#lobby details').forEach(d=>d.open=true));await H.waitForTimeout(500);lobbyShot=(await (await H.$('#l-tre')).screenshot({type:'jpeg',quality:70})).toString('base64')},ctx:{viewport:k==='hand'?{width:1000,height:700}:{width:1100,height:800}}});S.lobbyShot=lobbyShot;try{res[k]=await CLIPS[k](S);console.log(k,res[k].frames.length,'frames',res[k].ms+'ms',res[k].ok||'')}catch(e){console.log(k,'ERR',e.message)}await S.b.close()}
 fs.writeFileSync(out,JSON.stringify(res));console.log('written',out,(fs.statSync(out).size/1e6).toFixed(1)+'MB')})();
