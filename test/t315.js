// The General: +1 to attack rolls for every 5 allied Foot Soldiers in the space (max +3), for all other allied units there.
const {JSDOM}=require('jsdom');const h=require('./lib').html(process.argv[2]);let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=D.G,C=D.cells,R=w.RealmD6;
const X=C.findIndex(c=>!c.sea&&!c.dungeon&&!c.cap&&!c.nb.some(n=>C[n].cap));
const mu=(def,o,hp,at)=>{const u={id:G.nid++,def,owner:o,at:at===undefined?X:at,hp:hp||1,left:2};G.units.push(u);return u};
w.Math.random=()=>0.3;
const bon=(n,o)=>{o=o||{};G.units=[];G.fx={};const gen=o.no?null:mu('general',o.go||1,5,o.gat);const f=mu('wizard',1);mu('fighter',2);const ft=[];for(let i=0;i<n;i++)ft.push(mu('foot',o.fo||1,1,o.fat));
 if(o.dead)ft.slice(0,o.dead).forEach(u=>{u.dead=true;u.hp=0});
 const b={at:X,round:0,att:{1:1},log:[],mods:[],sides:[1,2],remote:{},assist:{}};G.battles=[b];w.RealmPriest.setCtx(b);
 const d=u=>{const x=R.roll(b,[u])[0];return x.v-x.r};return {f:d(f),g:gen?d(gen):0,ft:ft.length?d(ft[ft.length-1]):0}};
for(const [n,v] of [[0,0],[4,0],[5,1],[9,1],[10,2],[14,2],[15,3],[20,3],[40,3]]){const r=bon(n);ok(r.f===v&&(!n||r.ft===v),n+' Foot Soldiers: +'+v+' (got '+r.f+' / soldier '+r.ft+')');ok(r.g===0,'the General itself gets nothing')}
ok(bon(15,{no:1}).f===0,'no General, no bonus');
ok(bon(15,{go:2}).f===0,"another player's General doesn't help");
ok(bon(15,{fo:2}).f===0,"enemy Foot Soldiers don't count");
ok(bon(15,{dead:6}).f===1,'fallen Foot Soldiers stop counting');
const N=C[X].nb.find(n=>!C[n].sea);ok(bon(15,{fat:N}).f===0,'Foot Soldiers in another space do not count');ok(bon(15,{gat:N}).f===0,'the General must be in the space');
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
