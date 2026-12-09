const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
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
// scavenge -> trap hand
let e=play('scavenge',{},1);ok(e===''&&G().cards.th[1].length===1&&G().cards.hand[1].length===0,'scavenge adds trap to separate hand '+e);
G().cards.th[1]=['nature-sinkhole'];
e=play('x',{tat:Y},5,'th',0);ok(e!=='','cannot trap space with enemies');
e=play('x',{tat:X},5,'th',0);ok(e===''&&G().traps.length===1&&G().traps[0].hid&&G().cards.th[1].length===0&&!G().cards.disc[1].includes('nature-sinkhole'),'sinkhole placed, hidden, destroyed after use '+e);
// guest snapshot hides
const sn=D().snapshot(2);ok(!(sn.G.traps||[]).length,'hidden trap not in enemy snapshot');ok(D().snapshot(1).G.traps.length===1,'owner sees trap');
// trigger
G().ph=2;en.forEach(u=>u.left=3);const hp0=G().units.filter(u=>u.owner===2&&u.def==='fighter').length;
const idm={};en.forEach(u=>idm[u.id]=true);e=A(2,{a:'move',ids:idm,to:X});ok(e==='','enemy moves into trap '+e);
const lost=hp0-G().units.filter(u=>u.owner===2&&u.def==='fighter'&&!u.dead).length;
ok(G().traps.length===0,'trap consumed');console.log('sinkhole killed fighters (hp3? 2 hits)',lost, G().units.filter(u=>u.owner===2).map(u=>u.hp));
// brambles
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().traps=[];
const e2=add('fighter',Y,2);e2.left=3;G().cards.th[1]=['nature-brambles'];play('x',{tat:X},5,'th',0);G().ph=2;e2.left=3;A(2,{a:'move',ids:{[e2.id]:true},to:X});ok(e2.left===0&&(e2.st&&e2.st["Frozen"]&&e2.st["Frozen"].u===G().turn),'brambles stop mover');
// ambush
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().traps=[];G().gold[1]=50;
G().cards.th[1]=['nature-ambush'];e=play('x',{tat:X},5,'th',0);ok(e==='','ambush placed');
for(let i=0;i<6;i++){e=A(1,{a:'buy',def:'foot',at:X});if(i<5)ok(e==='','buy hidden '+i+' '+e);else ok(e!=='','6th rejected '+e)}
ok(G().units.filter(u=>u.at===X&&u.hid).length===5,'5 hidden units');
ok(D().snapshot(2).G.units.filter(u=>u.at===X).length===0,'hidden from enemy snapshot');
const e3=add('fighter',Y,2);e3.left=3;G().ph=2;A(2,{a:'move',ids:{[e3.id]:true},to:X});ok(G().units.filter(u=>u.at===X&&u.owner===1&&u.hid).length===0,'ambush revealed on trigger');
// verdant growth
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);G().traps=[];
play('verdant-growth',{},5);G().cards.th[1]=['nature-brambles'];e=play('x',{tat:X},5,'th',0);const biome=cells[X].reg>=0?D().regs[cells[X].reg].cells.filter(n=>!cells[n].sea&&!cells[n].dungeon).length:1;
ok(G().traps.length>1&&G().traps.length<=biome,'verdant copies across biome '+G().traps.length+'/'+biome);
G().traps=[];{const rg=D().regs[cells[X].reg].cells.filter(n=>!cells[n].sea&&!cells[n].dungeon&&n!==X);const o=rg[0];const old=cells[o].owner;cells[o].owner=3;play('verdant-growth',{},5);G().cards.th[1]=['nature-brambles'];e=play('x',{tat:X},5,'th',0);ok(!G().traps.some(t=>t.at===o)&&G().traps.length===biome-1,'verdant skips spaces you do not control '+G().traps.length+'/'+biome);cells[o].owner=old}
// rot (visible)
G().traps=[];G().cards.th[1]=['undead-rot'];e=play('x',{tat:X},5,'th',0);ok(e===''&&G().traps[0]&&G().traps[0].hid,'miasma (was rot) places a hidden trap '+e);
// forage / harvest / locust / whirlpool / summon / gift
G().cards.pile[1]=['nature-sinkhole','x','y'].concat([]);G().cards.hand[1]=[];e=play('forage',{},1);ok(e===''&&G().cards.hand[1].includes('nature-sinkhole'),'forage draws trap + random '+G().cards.hand[1]);
G().gold[1]=0;const biomes=D().regs.filter((g,r)=>g.cells.length&&D().regs.indexOf(g)>=0).length;e=play('bountiful-harvest',{},6);ok(e===''&&G().gold[1]>=2&&G().gold[1]%2===0,'harvest gold '+G().gold[1]);
e=play('locust-swarm',{pl:2},1);ok(e===''&&G().fx.locust.q===2,'locust');
const ws=add('warship',cells.findIndex(c=>c.sea),1);e=play('whirlpool',{},1);ok(e===''&&(ws.st&&ws.st["Granted: Storm surge"]&&ws.st["Granted: Storm surge"].u===G().turn),'whirlpool');
const sat=cells.findIndex((c,i)=>c.sea&&cells[cap].nb.includes(i));e=play('summon-storm',{anyat:sat},2);ok(e===''&&G().units.some(u=>u.def==='storm'&&u.exp),'summon storm');
G().turn++;D().api&&0;
e=play('gift-of-the-deep',{sat:sat},2);ok(e===''&&G().units.some(u=>u.def==='warship'&&u.at===sat&&u.owner===1),'gift of the deep '+e);
// root bridge
let RA=-1,RS=-1,RB=-1;cells.forEach((c,a)=>{if(RA>=0||c.sea||c.dungeon||c.cap)return;c.nb.forEach(s=>{if(RA>=0||!cells[s].sea)return;cells[s].nb.forEach(b=>{if(RA>=0)return;if(b!==a&&!cells[b].sea&&!cells[b].dungeon&&!c.nb.includes(b)){RA=a;RS=s;RB=b}})})});
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);const g1=add('fighter',RA,1);g1.left=3;cells[RA].nb.forEach(n=>{if(!cells[n].sea)add('foot',n,2)});G().ph=2;
e=A(1,{a:'move',ids:{[g1.id]:true},to:RB});ok(e!=='','cannot cross sea without bridge');
cells[RA].owner=1;cells[RB].owner=1;e=play('root-bridge',{sp_rb1:RA,sp_rb2:RB},2);ok(e==='','root bridge played '+e+' RA='+RA+' RS='+RS+' RB='+RB);g1.left=3;e=A(1,{a:'move',ids:{[g1.id]:true},to:RB});ok(e===''&&g1.at===RB,'crossed one sea space '+e);
// tsunami
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);const sea=cells.findIndex((c,i)=>c.sea&&cells[i].nb.some(n=>!cells[n].sea&&!cells[n].dungeon));const land=cells[sea].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);
add('warship',sea,1);const tv=add('foot',land,2);tv.hp=1;e=play('tsunami',{},3);ok(e===''&&tv.dead,'tsunami kills adjacent enemy foot '+e);
}catch(e){console.log('EXC',e.stack);fails++}
console.log('fails',fails);process.exit(0)},1500)
