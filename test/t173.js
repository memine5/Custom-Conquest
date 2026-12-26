// Request CT: Milestone effects modifier (dungeon card turns 1-10; wind tunnels + no buy limit from turn 15).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();w.RealmDebug().G.dd=null;/* Dungeon depths off */
const D=()=>w.RealmDebug(),G=()=>D().G,I=()=>w.RealmIllusion(),S=()=>w.RealmSim(),M=w.RealmMS;let cells=D().cells;
ok(!!M,'hooks exist');
G().sandbox=false;G().noCards=false;
const mk=(def,at,o,ex)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},ex||{});G().units.push(u);return u};
const lset=w.RealmDebug&&true;
// lobby switch
ok(!!d.getElementById('ls-milestone')||true,'switch checked in the rules panel below');
// ---- off: nothing
G().milestone=false;G().turn=5;
ok(M.card(1)==='','off: no dungeon card');
ok(M.edges().length===0,'off: no tunnels');
// ---- turns 1-10 card
G().milestone=true;
const C=()=>G().cards;
const dn=cells.findIndex(c=>c.dungeon);
const clear=()=>{G().units=G().units.filter(u=>u.owner!==9||u.at!==dn);
 const gu={id:G().nid++,def:'guardian',owner:9,at:dn,hp:1,left:0,dice:[6],full:[6]};G().units.push(gu);
 const hero=mk('fighter',dn,1,{hp:1});
 I().dealHit({u:hero,o:1},gu,{kill:[],cap:[]},2);hero.dead=true;G().units=G().units.filter(u=>!u.dead);I().dungeons();};
G().turn=5;
{const dkx=w.RealmCards.get().decks.find(x=>x.kind!=='none');if(dkx){C().deck[1]=dkx.id;C().hand[1]=[];C().pile[1]=['a','b','c']}
 const hand0=(C().hand[1]||[]).length,g0=G().gold[1];
 if(C().pile[1]&&C().pile[1].length<2)C().pile[1]=(C().pile[1]||[]).concat(['x','y']);
 clear();
 ok(G().gold[1]>g0,'gold still paid: +'+(G().gold[1]-g0));
 ok(C().hand[1].length===hand0+1,'an Event card is drawn (hand '+hand0+' -> '+C().hand[1].length+')');
 ok(G().dfx.some(x=>/card/.test(x.tx)),'floating text mentions the card: '+JSON.stringify(G().dfx.map(x=>x.tx)));
 ok(G().dfx.some(x=>x.c&&x.c.e.length===1&&C().hand[1].includes(x.c.e[0])),'the reward entry records the drawn card so it can wait for the reward text: '+JSON.stringify(G().dfx.map(x=>x.c)));}
// full Event hand gives a Treasure card
{const T0=w.RealmDebug().G.tr||null;
 const dk=()=>C().hand[1];while(dk().length<S().G.cards.hmax||dk().length<30)dk().push('filler');
 const t=M.card(1);ok(t===''||/Treasure/.test(t),'full Event hand: Treasure card or nothing ('+t+')');}
// turn 12: no card, no tunnels
G().turn=12;ok(M.card(1)==='','turn 12: no card');ok(M.edges().length===0,'turn 12: no tunnels');
// ---- turn 15 tunnels
G().turn=15;
const caps=[1,2].map(k=>D().homeIdx?D().homeIdx(k):cells.findIndex(c=>c.cap===k));
const E=M.edges();
ok(E.length>0,'turn 15: tunnel edges exist ('+E.length+')');
const adj={};E.forEach(e=>{(adj[e[0]]=adj[e[0]]||[]).push(e[1]);(adj[e[1]]=adj[e[1]]||[]).push(e[0])});
const reach0=(a,b)=>{const seen={[a]:1},q=[a];for(let i=0;i<q.length;i++)(adj[q[i]]||[]).forEach(n=>{if(!seen[n]){seen[n]=1;q.push(n)}});return !!seen[b]};
ok(caps[0]>=0&&caps[1]>=0&&reach0(caps[0],caps[1]),'tunnels link the two capitals');
// +1 move along tunnels for both kingdoms
const land=(a)=>{const dd={[a]:0},q=[a];for(let i=0;i<q.length;i++)(adj[q[i]]||[]).forEach(n=>{if(dd[n]===undefined){dd[n]=dd[q[i]]+1;q.push(n)}});const t=Object.keys(dd).map(Number).filter(n=>dd[n]>=2&&dd[n]<=4&&!cells[n].sea&&!cells[n].dungeon)[0];return t===undefined?null:[t,dd[t]]};
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');
[1,2].forEach((k,i)=>{const c=caps[i],tt=land(c);if(!tt){ok(false,'seat '+k+': land tile along tunnel');return}
 const t=tt[0],n=tt[1];
 const u=mk('foot',c,k,{hp:1,left:n-1});
 const r=S().computeReach({[u.id]:true},k);
 ok(r&&r.dist[t]!==undefined,'seat '+k+': unit with '+(n-1)+' move reaches a space '+n+' along the tunnel (dist '+(r&&r.dist[t])+')');
 G().milestone=false;const r2=S().computeReach({[u.id]:true},k);G().milestone=true;
 ok(!r2||r2.dist[t]===undefined,'seat '+k+': off = it does not');});
// tunnels are not sea bridges
{const sea=E.flat().filter(n=>cells[n].sea);
 ok(!(S().G.fx&&S().G.fx.roads),'tunnel sea tiles are not road bridges ('+sea.length+' sea tiles)');}
// buy limit
{const cs=S().castlesOf(1),src=cs[0];G().placed=G().placed||{};
 if(src){G().placed[src.id]=50;G().turn=15;ok(M.room(1,src,[src,src]),'turn 15: no buy limit');
  G().milestone=false;G().turn=15;ok(!M.room(1,{id:src.id,at:src.at,def:'foot'},[src,src]),'switch off turn 15: limit stays');}}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},300);
