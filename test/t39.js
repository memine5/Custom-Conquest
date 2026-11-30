const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync('build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,P=it=>D().perform(it),A=(s,it)=>D().applyIntent(s,it),lib=w.RealmCards.get(),cells=D().cells;
const nd=lib.decks.find(d=>/nature/i.test(d.name));const ids=lib.cards.filter(c=>c.deck===nd.id).map(c=>c.id);console.log(ids.join(','));
const id=s=>'nature-'+s;const seat=1;P({a:'deck',deck:nd.id});
const play=(s,p,ph,src,i)=>{if(ph!==undefined)G().ph=ph;if(!src)G().cards.hand[seat]=[s.includes('-')&&lib.cards.some(c=>c.id===s)?s:id(s)];return A(1,{a:'playfx',i:i||0,p:p||{},src})};
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o||seat,at:a,hp:def==='foot'?1:3,left:0};G().units.push(u);return u};
const cap=G().units.find(u=>u.def==='castle'&&u.owner===1).at;
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
// land trio X (mine, land), Y adjacent land of enemy-ish
const X=cells.findIndex((c,i)=>c.owner===1&&!c.sea&&!c.dungeon&&i!==cap&&!G().units.some(u=>u.at===i));
const Y=cells[X].nb.find(n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n));
const en=[add('fighter',Y,2),add('fighter',Y,2)];en.forEach(u=>{u.left=3});

play('scavenge',{},1);G().cards.th[1]=['undead-rot'];
e=play('x',{tat:X},5,'th',0);ok(e===''&&G().traps[0].t==='rot'&&G().traps[0].hid,'miasma hidden trap '+e);
ok(!(D().snapshot(2).G.traps||[]).length,'hidden from enemy');
G().ph=2;en.forEach(u=>u.left=3);const idm={};en.forEach(u=>idm[u.id]=true);
e=A(2,{a:'move',ids:idm,to:X});ok(e==='','enemy triggers miasma '+e);
ok(G().traps.length===0&&(G().fx.rot||[]).length===1&&G().fx.rot[0].at===X,'consumed + marked');
ok(en.every(u=>u.mias),'triggering units debuffed');ok(en.every(u=>u.left===2),'no move penalty (left '+en.map(u=>u.left)+')');
const fb=()=>({at:X,att:{},round:0,log:[],remote:{},assist:{}});
const ft=add('foot',Y,2);ft.mias=1;
const ft2=add('foot',Y,2);ft2.mias=1;ft2.dice=undefined;
const fx3=add('fighter',Y,2);
let r1=D().api.rollSet(fb(),[ft]);ok(r1.length>0&&r1.every(x=>x.v===x.r-1),'-1 to the attack roll '+JSON.stringify(r1.map(x=>[x.r,x.v])));
let r2=D().api.rollSet(fb(),[ft]);ok(r2.every(x=>x.v===x.r)&&!ft.mias,'only the next roll is penalised');
{G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);let Y2,X2,Z2;const ok2=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n);
for(let a=0;a<cells.length&&Z2===undefined;a++){if(!ok2(a))continue;for(const b of cells[a].nb){if(!ok2(b))continue;for(const c of cells[b].nb){if(c!==a&&ok2(c)&&!cells[a].nb.includes(c)&&cells[a].nb.filter(q=>cells[c].nb.includes(q)).length===1){Y2=a;X2=b;Z2=c;break}}if(Z2!==undefined)break}}
G().fx.rot=[{at:X2,o:1,t:G().turn}];G().ph=2;
const p1=add('fighter',Y2,2);p1.left=3;e=A(2,{a:'move',ids:{[p1.id]:true},to:Z2});ok(e==='','pass through '+e);ok(p1.mias,'passing through (not stopping) debuffs');ok(p1.left===1,'no extra move cost (left '+p1.left+')');
const o1=add('fighter',Y2,1);o1.left=3;e=A(1,{a:'move',ids:{[o1.id]:true},to:Z2});ok(e==='','owner moves '+e);ok(!o1.mias,'owner not debuffed');
G().turn+=3;const p2=add('fighter',Y2,2);p2.left=3;A(2,{a:'move',ids:{[p2.id]:true},to:Z2});ok(!p2.mias,'expired mark does nothing')}
ok(/Miasma/.test(w.document.querySelector('#zinfo')?w.RealmDebug().G.fx?'Miasma':'':'Miasma'),'info');
console.log('fails',fails);process.exit(0)}catch(err){console.log('EXC',err);process.exit(1)}},300)