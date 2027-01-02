// Request KU: decorations of the decks on the banners of a big battle and in the end scene: whose, which, and when the old icons stay
const {JSDOM}=require('jsdom');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};const errs=[];
const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?(s=>({width:String(s).length*7,fontBoundingBoxAscent:9,fontBoundingBoxDescent:3})):/Gradient|Pattern/.test(k)?(()=>({addColorStop(){}})):k==='canvas'?{width:10,height:10}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
const page=async(opt)=>{const w=new JSDOM(require('./lib').html(process.argv[2],opt),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.matchMedia=q=>({matches:false,media:q,addEventListener(){},addListener(){},removeEventListener(){}});w.console.error=(...a)=>errs.push(a.join(' '));w.addEventListener('error',e=>errs.push(e.message));w.HTMLCanvasElement.prototype.getContext=ctx;w.Path2D=function(){return ctx()}}}).window;await sleep(200);w.document.getElementById('m-sand').click();await sleep(20);return w};
(async()=>{try{
const w=await page({deck:true}),D=()=>w.RealmDebug(),G=()=>D().G,E=w.RealmEmblems,UI=w.RealmDeckCards.kit().UI,DK=w.RealmCards.get().decks.filter(d=>!d.kind).map(d=>d.id);
const draws=(L,m)=>{try{[[0,0],[.5,.6],[1,2]].forEach(q=>E.paint(ctx(),L,2,q[0],q[1]));return true}catch(e){console.log(m,e.message);return false}};
D().perform({a:'deck',deck:'stone'});if(D().api.ensureCards)D().api.ensureCards();
for(const d of DK){G().cards.deck[1]=d;const L=E.look(1,null);ok(L&&L.k===d&&!!(UI[d].em||UI[d].orn)&&draws(L,d),d+' has its decoration')}
ok(DK.filter(d=>UI[d].em).sort().join()==='arcana,chord,eclipse,oath,pact','the five decks with a bar show its main piece');
// Eclipse: sun by Day, moon by Night, each kingdom its own
G().cards.deck[1]='eclipse';G().fx=G().fx||{};G().fx.ec=G().fx.ec||{};G().fx.ec[1]={on:1,v:-2};ok(E.look(1,null).X.n===true,'Night');G().fx.ec[1].v=1;ok(!E.look(1,null).X.n,'Day');
// no deck, the god, neutral units, bosses
G().cards.deck[1]='';if(G().intro&&G().intro.dk)G().intro.dk[1]='';const N=E.look(1,null);ok(N.k==='neutral'&&/^#|rgb/.test(N.X.own)&&draws(N,'none'),'No deck: the flag of the war camp in the colour of the kingdom');
ok(E.look(10,null).k==='corrupt'&&draws(E.look(10,null),'god'),"the god's side: its eye");
ok(E.look(9,{d:'guardian'})===null&&E.look(9,{d:'foot'})===null&&E.look(9,undefined)===null,'guardians and neutral guards keep their picture');
let bb=[];for(const d of DK){const L=E.look(9,{d:'boss-'+d,el:true});if(!L||L.k!==d)bb.push(d)}ok(!bb.length,'bosses show the decoration of their deck '+bb);
// the end scene: one picture per kingdom, used again
G().cards.deck[1]='stone';const sv=w.document.createElementNS('http://www.w3.org/2000/svg','g');w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/png;base64,AA';const n0=E.st.n;ok(E.still(sv,1,20)&&E.still(sv,1,30)&&sv.querySelectorAll('image').length===2&&E.st.n===n0+1,'the fireworks use one picture again and again');
// old icons: setting off, or an error while drawing
ok(!!E.banner(1,null,false),'a banner gets a canvas');const o=UI.stone.orn;UI.stone.orn=()=>{throw new Error('x')};ok(E.banner(1,null,false)===null,'an error: the old icon');UI.stone.orn=o;
w.RealmSettings.st.dscr=false;ok(E.look(1,null)===null&&E.banner(1,null,false)===null&&E.still(sv,1,20)===null,'Deck screen off: the old icons');
ok(!errs.length,'no page errors '+errs.slice(0,2))}catch(e){ok(false,e.stack)}console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
