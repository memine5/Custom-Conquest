// Request FM: Nebula pictures, sounds and tiers (Stars look)
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const lib=w.RealmCards.get();const ids=lib.cards.filter(c=>c.deck==='stars').map(c=>c.id);
ok(ids.length===16,'16 Nebula cards ('+ids.length+')');
const T=w.RealmFxTier.tiers;
const big=['stars-constellation-lore','stars-grand-design'],med=['stars-frozen-sky','stars-nb-supernova','stars-starfall-sky','stars-stellar-gift'];
ok(ids.every(i=>T[i]===(big.includes(i)?3:med.includes(i)?2:1)),'tiers match the sheet (Big 2, Medium 4, Small 10)');
ok(ids.every(i=>w.RealmNebulaFx.picts[i]),'every Nebula card has a picture');
ok(ids.every(i=>w.RealmSound.reg[i]&&typeof w.RealmSound.reg[i].one==='function'),'every Nebula card has a sound');
const D=w.RealmDebug();const cs=D.cells;const idx=[];for(let i=0;i<cs.length&&idx.length<3;i++)if(cs[i]&&cs[i].p&&!cs[i].sea)idx.push(i);
const svg=w.document.createElementNS('http://www.w3.org/2000/svg','svg');w.document.body.appendChild(svg);
const an=()=>{};let drawn=0,bad=[];
ids.forEach(cid=>{[1,2,3].forEach(t=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');svg.appendChild(g);w.RealmFxTier.setT(t);
 const fx={cid,k:0,q:{nb_kind:'red'},at:idx.slice(0,cid==='stars-starfall-sky'?3:cid==='stars-twin-stars'?2:1),x:{stars:idx,cover:idx,from:idx[1],kind:'red',kinds:['red','white','hole']}};
 for(let si=0;si<fx.at.length;si++){try{w.RealmNebulaFx.picts[cid](g,cs[idx[si]].p[0],cs[idx[si]].p[1],an,fx,si);drawn++}catch(e){bad.push(cid+' '+t+' '+e.message)}}
 ok(g.childNodes.length>0||bad.length>0,cid+' size '+t+' draws')})});
w.RealmFxTier.setT(0);
ok(bad.length===0,'no picture throws ('+bad.slice(0,3).join('|')+')');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILED':'DONE');process.exit(fails?1:0)})();
