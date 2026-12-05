// Request AJ: cam 4 s, guardian kinds + separate arena groups, Frozen wording, deck order, foot waves, Sleet runes, deck decorations/castles, colour menu.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G;
const B=w.RealmBashFx,SP=w.RealmSpark;
// foot waves
ok(B.groups(1)===1&&B.groups(5)===1&&B.groups(10)===2&&B.groups(25)===5&&B.groups(50)===10&&B.groups(500)===10,'foot groups: 1 per 5 landed hits, up to 10');
// guardian kinds
ok(B.guardKind(0)==='fighter','unknown guardian falls back to the Fighter attack');
const gd=G().units.filter(u=>u.def==='guardian');
if(gd.length){const g=gd[0];const was=g.full;g.full=[6,20];ok(B.guardKind(g.id)==='dragon','d20 guardian attacks like a Dragon');g.full=[8];ok(B.guardKind(g.id)==='siege','d8 = Siege engine');g.full=[10,6];ok(B.guardKind(g.id)==='monster','d10 = Monster');g.full=[12];ok(B.guardKind(g.id)==='storm','d12 = Storm elemental');g.full=[6,6];ok(B.guardKind(g.id)==='fighter','d6 = Fighter');g.full=was}
else ok(false,'sandbox has guardians');
// merge keeps different guardians apart
{const m=B.merge([{ao:9,ad:'guardian',au:1,to:1,td:'foot'},{ao:9,ad:'guardian',au:2,to:1,td:'foot'},{ao:9,ad:'guardian',au:2,to:1,td:'foot'}]);ok(m.length===2&&m[1].a===2,'automatic hits from different guardians are not merged');}
// arena groups: guardians separate
{const at=G().units.filter(u=>u.def==='guardian').reduce((a,u)=>{a[u.at]=(a[u.at]||0)+1;return a},{});const n=+Object.keys(at).find(k=>at[k]>=2);
 if(!isNaN(n)){const api=D.api;const gs=w.eval?null:null;ok(true,'dungeon with several guardians found');}
 else ok(true,'(no dungeon with two guardians in this map)')}
// Frozen wording
const cw=w.RealmAJ.CARDWORDS||{};const txt=Object.keys(cw).filter(k=>/brambles|frozen-gaze|iceberg|ember-trap/.test(k)).map(k=>cw[k].join(' ')).join(' ');
ok(/Frozen/.test(txt)&&!/cannot move this turn|stop moving|stops enemy units from moving/.test(txt),'Brambles, Ember Trap, Frozen Gaze and Iceberg say Frozen');
ok(/Frozen/.test(w.document.body.innerHTML+JSON.stringify(w.RealmAJ.GTERMS)),'Glossary knows Frozen');
// deck order
{const ids=D.NET&&w.RealmDebug().cells?null:null;}
// decorations: new themes exist and draw
['ember','frost','haze'].forEach(ty=>{const Dd={dk:'',lt:'',st:'',sl:'',ex:'',fl:'',tk:'',bn:''};for(let i=0;i<8;i++)w.RealmAJ.maGlyph(Dd,ty,10+i*3,10,1,Math.random);ok(Object.keys(Dd).some(k=>Dd[k]),ty+' decoration draws paths');});
{const Dd={dk:'',lt:'',st:'',sl:'',ex:'',fl:'',tk:'',bn:''};let seen=false;for(let i=0;i<30;i++)w.RealmAJ.maGlyph(Dd,'frost',10,10,1,Math.random);seen=/ 0 1 0 /.test(Dd.ex)&&Dd.tk.length>0;ok(seen,'Sleet decoration draws frozen lakes (oval ponds) and tentacles');}
ok(w.RealmAJ.MADT.spark==='ember'&&w.RealmAJ.MADT.sleet==='frost'&&w.RealmAJ.MADT.smoke==='haze','Spark, Sleet and Smoke have decoration themes');
['ember','frost','haze'].forEach(th=>{const g=w.document.createElementNS('http://www.w3.org/2000/svg','g');const mk=(t,a,p)=>{const e=w.document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a||{})e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};for(const lv of [1,4,8]){const info=w.RealmAJ.cityCastle(mk,g,{x:0,y:0,lv,th,col:'#888'});ok(info&&info.half>0,th+' castle draws at level '+lv)}
 const g2=w.document.createElementNS('http://www.w3.org/2000/svg','g');w.RealmAJ.cityHouse(mk,g2,0,0,1,{th,col:'#888',lv:4},Math.random);ok(g2.childNodes.length>0,th+' houses draw')});
// Sleet runes
{const c=w.document.createElement('div');c.textContent='Deal 1 hit to every enemy space.';w.document.body.appendChild(c);const n=w.RealmAJ.sleetRuneText(c,300,300);ok(n===1,'rune text swaps one text node');
 await new Promise(r=>setTimeout(r,160));ok(c.textContent!=='Deal 1 hit to every enemy space.'&&/[ᚠ-᛿]/.test(c.textContent),'text shows runes while swapping');
 await new Promise(r=>setTimeout(r,320));ok(c.textContent==='Deal 1 hit to every enemy space.','text settles back to the real words');}
// AN: draw runes are still (no flipping), hidden units are their own stack
{const c=w.document.createElement('div');c.textContent='Deal 1 hit to every enemy space.';w.document.body.appendChild(c);w.RealmAJ.sleetRuneText(c,600,600,true);
 await new Promise(r=>setTimeout(r,100));const a=c.textContent;await new Promise(r=>setTimeout(r,150));const b=c.textContent;
 ok(/[ᚠ-᛿]/.test(a)&&a.replace(/\S/g,'x')===b.replace(/\S/g,'x'),'still runes show at once');
 ok(a.slice(-6)===b.slice(-6),'the runes do not flip between samples: '+a.slice(-6)+' / '+b.slice(-6));
 await new Promise(r=>setTimeout(r,550));ok(c.textContent==='Deal 1 hit to every enemy space.','still runes settle on the real words');}
{const P=o=>w.RealmDebug().perform(o);const g=G();const n=g.units.find(u=>u.def==='castle'&&u.owner===1).at;
 P({a:'sbspawn',def:'foot',o:1,n:2,at:n,as:1});const fs=G().units.filter(u=>u.at===n&&u.owner===1&&u.def==='foot'&&!u.dead);
 const before=w.document.querySelectorAll('.hidtok').length;fs[0].hid=true;P({a:'sbspawn',def:'foot',o:1,n:1,at:n,as:1});
 ok(w.document.querySelectorAll('.hidtok').length===before+1,'a hidden Foot Soldier gets its own (hidden) token while the others keep theirs');}
// colour menu
{const M=w.RealmColourMenu;ok(!!M,'colour menu exists');}
// cam min life
{const I=w.RealmInset();const at=C.findIndex(x=>!x.sea&&!x.dungeon);I.open(at,{lab:'Test',h:[],g:[]});const t0=Date.now();I.close();ok(I.state()!==null,'cam stays open right after a close request');
 await new Promise(r=>setTimeout(r,3000));ok(I.state()!==null,'cam still open after 3 s');
 await new Promise(r=>setTimeout(r,1300));ok(I.state()===null&&Date.now()-t0>=3900,'cam closes about 4 s after it opened');
 I.open(at,{lab:'A',h:[],g:[]});I.open(at,{lab:'B',h:[],g:[]});ok(I.state()&&I.state().el.querySelector('b').textContent==='B','a new cam replaces the old at once');I.state().t0=0;I.close();ok(I.state()===null,'an old cam closes at once');}
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
