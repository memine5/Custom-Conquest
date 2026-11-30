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

play('scavenge',{},1);G().cards.th[1]=['undead-noxious-gas'];
e=play('x',{tat:X},5,'th',0);ok(e===''&&G().traps.length===1&&G().traps[0].t==='gas'&&G().traps[0].hid,'gas placed as hidden trap '+e);
ok(!(D().snapshot(2).G.traps||[]).length,'hidden from enemy');
G().ph=2;en.forEach(u=>u.left=3);const idm={};en.forEach(u=>idm[u.id]=true);
const hp0=G().units.filter(u=>u.owner===2).map(u=>u.hp).join();
e=A(2,{a:'move',ids:idm,to:X});ok(e==='','enemy triggers gas '+e);
ok(G().traps.length===0,'trap consumed on trigger');ok((G().fx.gas||[]).length===1&&G().fx.gas[0].at===X&&G().fx.gas[0].o===1,'space marked');
ok(G().units.filter(u=>u.owner===2).map(u=>u.hp).join()===hp0,'gas deals no damage now');
ok(en.every(u=>u.left===1),'triggering units: 3 - 1 (move) - 1 (gas) = 1, got '+en.map(u=>u.left));
// pass through: a new enemy unit at Y moving into X pays 2
const e3=add('fighter',Y,2);e3.left=3;e=A(2,{a:'move',ids:{[e3.id]:true},to:X});ok(e==='','move into marked space '+e);ok(e3.left===1,'entering marked space costs 2 (left '+e3.left+')');
// beyond: find triple Y2-X2-Z2 on land, mark X2 manually
{G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);let Y2,X2,Z2;const ok2=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n);
for(let a=0;a<cells.length&&Z2===undefined;a++){if(!ok2(a))continue;for(const b of cells[a].nb){if(!ok2(b))continue;for(const c of cells[b].nb){if(c!==a&&ok2(c)&&!cells[a].nb.includes(c)&&cells[a].nb.filter(x=>cells[c].nb.includes(x)).length===1&&!cells[b].cap&&!cells[c].cap){Y2=a;X2=b;Z2=c;break}}if(Z2!==undefined)break}}
G().fx.gas=[{at:X2,o:1,t:G().turn}];G().ph=2;
const e4=add('fighter',Y2,2);e4.left=2;e=A(2,{a:'move',ids:{[e4.id]:true},to:Z2});ok(e!=='','left 2 cannot reach beyond a marked space (needs 3): '+e);
e4.left=3;e=A(2,{a:'move',ids:{[e4.id]:true},to:Z2});ok(e==='','left 3 reaches it '+e);ok(e4.left===0,'left now '+e4.left);
const o4=add('fighter',Y2,1);o4.left=2;e=A(1,{a:'move',ids:{[o4.id]:true},to:Z2});ok(e==='','gas owner moves through freely '+e)}
// owner unaffected
const own=add('fighter',cap,1);own.left=3;const sp=cells[cap].nb.includes(X);console.log('owner adj',sp);
// expiry after 3 turns
G().turn+=3;const e5=add('fighter',Y,2);e5.left=3;e=A(2,{a:'move',ids:{[e5.id]:true},to:X});ok(e==='','move after expiry '+e);ok(e5.left===2,'mark expired: normal cost (left '+e5.left+')');
console.log('fails',fails);process.exit(0)}catch(err){console.log('EXC',err);process.exit(1)}},300)