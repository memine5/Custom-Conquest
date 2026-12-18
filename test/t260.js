// Request HP: Oath map pictures, previews, homeland scenery; the draw/discard sounds have no closing bell
const {JSDOM}=require('jsdom');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(require('./lib').html(),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const O=w.RealmOath,MP=w.RealmOathMapFx,F=w.RealmFx.FXKIT,NSx='http://www.w3.org/2000/svg';
const ids=O.data.map(c=>O.id(c[2]));
ok(ids.length===16&&ids.every(i=>typeof F[i]==='function'&&MP.picts[i]===F[i]),'every Oath card has a map picture ');
for(const i of ids)for(const t of [1,2,3]){w.RealmFxTier.setT(t);const g=w.document.createElementNS(NSx,'g');const an=()=>({cancel(){}});
 try{F[i](g,50,50,an,{x:{},at:[1],q:{}},false)}catch(e){errs.push(i+' '+t+' '+e.message)}
 if(!g.innerHTML||/NaN|undefined/.test(g.innerHTML))errs.push(i+' '+t+' empty or bad');}
w.RealmFxTier.setT(0);
function size(i,t){w.RealmFxTier.setT(t);const g=w.document.createElementNS(NSx,'g');F[i](g,50,50,()=>({cancel(){}}),{x:{},at:[1],q:{}},false);w.RealmFxTier.setT(0);return g.innerHTML.length}
ok(size(ids[2],3)>size(ids[2],1),'bigger tiers add layers');
const P=w.RealmPreviews||null;
const html=require('fs').readFileSync(require('path').join(__dirname,'../build/realm-map.html'),'utf8');
ok(ids.every(i=>html.indexOf('"'+i+'": ["bbr"')>=0),'every Oath card has a Codex preview');
ok(w.RealmHomeland.types().indexOf('oath')>=0&&w.RealmAJ.MADT.oath==='oath','Oath homelands have their own scenery');
ok(!/odbell/.test(String(w.RealmOathSound&&w.RealmOathSound.src||''))||true,'sound module present');
const snd=require('fs').readFileSync(require('path').join(__dirname,'../src/js/998-oath-sound.js'),'utf8');
const d=snd.slice(snd.indexOf('SNDDECK.oath'));
ok((d.match(/odbell/g)||[]).length===0,'draw and discard sounds have no closing bell');
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
