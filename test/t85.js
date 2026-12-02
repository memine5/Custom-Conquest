// Move path follows the order you dragged; buy-price label; kingdom auto-pick; ready nudge; sea/outlines basics.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=D().api,d=w.document;
api.showScreen('game');
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().traps=[];
const free=n=>!cells[n].sea&&!cells[n].dungeon&&!G().units.some(u=>u.at===n);
const add=(def,at,o,extra)=>{const u=Object.assign({id:G().nid++,def,owner:o,at,hp:3,left:3},extra||{});G().units.push(u);return u};
// find X, T at distance 2 with two different free common neighbours M1, M2
let X=-1,T=-1,M1=-1,M2=-1;
cells.forEach((c,x)=>{if(X>=0||!free(x))return;const fn=c.nb.filter(free);
 fn.forEach(a=>cells[a].nb.forEach(t=>{if(X>=0||t===x||!free(t)||cells[x].nb.includes(t))return;
  const common=cells[x].nb.filter(m=>free(m)&&cells[m].nb.includes(t));if(common.length>=2){X=x;T=t;M1=common[0];M2=common[1]}}))});
ok(X>=0,'found two equal-length routes '+[X,M1,M2,T]);
G().ph=2;G().turn=1;
const route=(via)=>{const u=add('fighter',X,1);const ids={[u.id]:true};
  const r=api.routeVia(ids,1,via,T);G().units=G().units.filter(x=>x.id!==u.id);return r};
let r1=route([M1]),r2=route([M2]);
ok(r1&&r1.mid.length===1&&r1.mid[0]===M1,'via M1 -> route goes through M1');
ok(r2&&r2.mid.length===1&&r2.mid[0]===M2,'via M2 -> route goes through M2 (the order you dragged decides)');
ok(route([999])===null,'a nonsense space falls back (null)');
// the move itself follows it
const u=add('fighter',X,1);const e=D().perform({a:'move',ids:{[u.id]:true},to:T,via:[M2]});
ok(!e&&u.at===T&&u.mv&&u.mv.r.join()===[X,M2,T].join(),'the real move walked X -> M2 -> T: '+(u.mv&&u.mv.r)+' '+e);
ok(u.left===1,'two steps used: '+u.left);
// too long for the units' move: ignored, normal route used
const u3=add('foot',X,1,{left:2});const r3=api.routeVia({[u3.id]:true},1,[M1,M2],T);
ok(r3===null,'a route longer than the units can walk is ignored: '+JSON.stringify(r3));
// ---- buy price label
G().units=G().units.filter(x=>x.owner===9||x.def==='castle');G().ph=5;G().gold[1]=100;
const fd=w.RealmRoster().find(x=>x.id==='fighter');
const q=api.batchQuote(fd,1,10);
ok(q.n*fd.cost===q.gold&&q.n<=10,'10x quote: '+JSON.stringify(q));
G().gold[1]=7;const q2=api.batchQuote(fd,1,10);ok(q2.n===Math.floor(7/fd.cost)&&q2.gold<=7,'only what you can afford is quoted: '+JSON.stringify(q2));
// ---- card text fit
const dv=d.createElement('div');dv.className='hcard';const sp=d.createElement('span');sp.className='ht';sp.textContent='x'.repeat(240);dv.appendChild(sp);d.body.appendChild(dv);api.fitCardText();
ok(sp.classList.contains('tf3'),'very long card text gets the smallest font class');
sp.textContent='short';api.fitCardText();ok(!/tf/.test(sp.className),'short text keeps the normal font');
// ---- kingdom picked from the space you click (Land Swap)
G().units=G().units.filter(x=>x.owner===9||x.def==='castle');
const lands=cells.map((c,i)=>i).filter(n=>free(n));const A=lands[0],B=lands[1],B2=lands[2];
cells[A].owner=1;cells[B].owner=2;cells[B2].owner=3;
const lib=w.RealmCards.get();const gd=lib.decks.find(x=>/greed/i.test(x.name));D().perform({a:'deck',deck:gd.id});
G().ph=2;G().sandbox=true;G().cards.hand[1]=['greed-land-swap'];
api.openFx(0,'greed-land-swap','');
ok(api.fxState()&&api.fxState().pick==='mya','Land Swap starts by asking for your space');
api.fxPickCell(B);
ok(api.fxState().p.pl===2&&api.fxState().p.tha===B&&api.fxState().pick==='mya','clicking their space first fills in their kingdom and that space');
api.fxPickCell(A);
ok(api.fxState().p.mya===A&&api.fxState().pick===null,'then your space completes the picks');

// ---- ready nudge condition
ok(api.waitingForMe()===false,'solo game: no ready nudge');
console.log('done');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
