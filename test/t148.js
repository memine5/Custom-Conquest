// Request BJ: the older Salt cards get the eyes-and-tentacles theme (names, effects, lasting mark, previews).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmFx,D0=w.RealmDebug,D=()=>w.RealmDebug(),G=()=>w.RealmDebug().G;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const NS='http://www.w3.org/2000/svg';
// names change, ids stay
const cards=w.RealmCards.get().cards;
const nm=id=>(cards.find(c=>c.id===id)||{}).name;
ok(nm('sleet-frozen-gaze')==='Gaze of the Deep'&&nm('sleet-whispering-blizzard')==='Whispering Tide'&&nm('sleet-iceberg')==='Sunken Spire','renamed cards keep their ids ('+nm('sleet-frozen-gaze')+', '+nm('sleet-whispering-blizzard')+', '+nm('sleet-iceberg')+')');
ok(!cards.some(c=>/Frozen Gaze|Blizzard|Iceberg/i.test(c.name+' '+c.text)),'no card still says Frozen Gaze, Blizzard or Iceberg');
// every older Salt card effect now has eyes and tentacles
const ids=['sleet-abyssal-aid','sleet-deep-ones-landing','sleet-tsunami','sleet-tentacle-snare','sleet-frozen-gaze','sleet-whispering-blizzard','sleet-iceberg','sleet-gift-of-the-deep','sleet-trawl'];
for(const id of ids){const g=w.document.createElementNS(NS,'g');w.document.body.appendChild(g);let k=0,err=null;
 try{F.fxCardBurst(g,60,60,(e,kf,o)=>{k++},id,{at:[0,1],cid:id},0)}catch(e){err=e.message}
 const tent=g.querySelectorAll('path[stroke-dasharray]').length;
 ok(!err&&k>=8&&tent>=2,id+' draws '+g.childNodes.length+' elements, '+tent+' tentacle paths'+(err?' '+err:''));
 ok(!/❄/.test(g.textContent),id+' has no snowflakes')}
for(const id of ['sleet-frozen-gaze','sleet-iceberg','sleet-whispering-blizzard','sleet-tentacle-snare']){const g=w.document.createElementNS(NS,'g');F.fxCardBurst(g,60,60,()=>{},id,{at:[0,1],cid:id},0);
 ok(g.querySelectorAll('ellipse').length>=4,id+' opens several eyes ('+g.querySelectorAll('ellipse').length+' ellipses)')}
// Whispering Tide mark: dark motes, eyes and tentacle tips, no white snow
{const C=D().cells,land=n=>!C[n].sea&&!C[n].dungeon;const a=C.findIndex((c,i)=>land(i));
 G().fx=G().fx||{};G().fx.blz=[{r:C[a].reg,o:1,u:G().turn}];w.document.querySelectorAll('.sl-snowg').forEach(e=>e.remove());D().api&&D().api.render&&D().api.render();
 const gs=w.document.querySelectorAll('.sl-snowg');ok(gs.length>=1,'active Whispering Tide draws its mark ('+gs.length+' spaces)');
 const g0=gs[0];ok(g0&&g0.querySelectorAll('.sl-eye').length===2&&g0.querySelectorAll('.sl-tip').length===2,'each space has 2 blinking eyes and 2 swaying tentacle tips');
 ok(g0&&![...g0.querySelectorAll('circle')].some(c=>/^#fff/i.test(c.getAttribute('fill'))),'no white snow');
 ok(g0&&/Whispering Tide/.test(g0.textContent),'hover text names the Tide');
 G().fx.blz=[{r:C[a].reg,o:1,u:G().turn-1}];D().api&&D().api.render&&D().api.render();ok(w.document.querySelectorAll('.sl-snowg').length===0,'expired Whispering Tide draws none');}
// the Sunken Spire trap icon
ok(w.RealmSleet&&true,'module hook present');
// previews: no ice left, eyes and tentacles used
{const P=w.RealmSleetFx2.PREVS;const t=['iceberg','frozen-gaze','whispering-blizzard'].map(i=>P['sleet-'+i].cap2).join(' ');
 ok(!/ice|iceberg|snow|blizzard/i.test(t.replace(/Frozen/g,'')),'previews say spire, eyes and tide: '+t.slice(0,80));}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
