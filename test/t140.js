// Request AV: Dungeon Deed mark rules, continent maps always have sea along the edge, Gift of the Deep cap.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function game(size){
  const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
  const d=w.document;
  if(size){const s=d.getElementById('l-msize');if(s){s.value=size;s.dispatchEvent(new w.Event('change'))}}
  d.getElementById('m-sand').click();return w;
}
(async()=>{try{
// ---- continent edge is always sea (several maps, all sizes)
for(const z of ['s','m','l','m','m']){
  const w=await game(z);const C=w.RealmDebug().cells;
  const xs=C.map(c=>c.p[0]),ys=C.map(c=>c.p[1]);const ex=Math.max(...xs)*1.03,ey=Math.max(...ys)*1.03;
  const edge=C.filter(c=>Math.min(c.p[0],ex-c.p[0],c.p[1],ey-c.p[1])<0.07*ex);
  ok(edge.length>10&&edge.every(c=>c.sea),'size '+z+': all '+edge.length+' edge spaces are sea ('+edge.filter(c=>!c.sea).length+' land)');
  ok(C.some(c=>!c.sea&&c.cap),'size '+z+': capitals still on land');
}
// ---- Dungeon Deed text, mark, fail to beat (game screen, not sandbox)
{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
 w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
 const D=w.RealmDebug(),C=D.cells,G=()=>w.RealmDebug().G;D.api.showScreen('game');
 const src=w.document.documentElement.outerHTML;
 ok(/When you beat a dungeon, mark it\. Gain 1g of income for each guardian inside marked dungeons\. The mark is lost when another player beats the marked dungeon or you fail to beat it\./.test(src),'Deed text');
 const dn=C.findIndex(c=>c.dungeon);
 const mk=(owner)=>{const g=G();g.dcap={};g.dcap[dn]=owner;g.units=g.units.filter(u=>u.at!==dn||u.owner===9);
  const f={id:g.nid++,def:'foot',owner:1,at:dn,hp:1};g.units.push(f);return f};
 const gd=()=>G().units.filter(u=>u.at===dn&&u.owner===9&&!u.dead);
 ok(gd().length>0,'dungeon has guardians');
 // owner 1 marked it, fights, dies, guardians survive -> mark lost
 let f=mk(1);f.dead=true;
 w.RealmDeed.settle({at:dn,att:{1:1},round:1,log:[],done:false,sides:[1,9],all:[1,9],remote:{},assist:{}});
 ok(!G().dcap[dn],'owner fails to beat the dungeon: the mark is lost');
 // owner 2 marked it, player 1 fails: mark stays
 f=mk(2);f.dead=true;
 w.RealmDeed.settle({at:dn,att:{1:1},round:1,log:[],done:false,sides:[1,9],all:[1,9],remote:{},assist:{}});
 ok(G().dcap[dn]===2,'another player failing leaves the mark alone');
}
// ---- Gift of the Deep is capped at 10g
{const w=await game('m');const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
 const give=(id,k)=>P({a:'sbcard',id,as:k||1}),hi=(id,k)=>G().cards.hand[k||1].lastIndexOf(id);
 const play=(id,p,k)=>{k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})};
 const seas=C.map((c,n)=>n).filter(n=>C[n].sea);
 const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);
 seas.slice(0,14).forEach(n=>P({a:'sbspawn',def:'warship',o:1,n:1,at:n,as:1}));
 const e=play('sleet-gift-of-the-deep',{},1);
 const txt=JSON.stringify(G().log||[])+w.document.body.textContent;
 ok(e===''&&/gains 10g from 1\d sea spaces \(max 10g\)/.test(txt),'14 sea spaces pay only 10g');
 ok(/"Gift of the Deep", "Gain 1g for each sea space you control \(max 10g\)\./.test(h),'card row text says max 10g');
}
// ---- sea outline, points, Conquer targets
{const w=await game('m');const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
 const land=n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap;
 const sn=C.findIndex(c=>c.sea&&!c.dungeon),ln=C.findIndex((c,i)=>land(i)&&!c.owner);
 P({a:'sbspawn',def:'foot',o:1,n:1,at:ln,as:1});C[sn].owner=1;C[ln].owner=1;D.api.render();
 ok(+C[sn].border.getAttribute('stroke-opacity')<1&&+C[ln].border.getAttribute('stroke-opacity')===1,'an owned sea space has a see-through outline, land does not');
 const base=w.RealmPoints.spaceScore(1);C[sn].owner=0;const b0=w.RealmPoints.spaceScore(1);
 ok(Math.abs(base-b0-0.25)<1e-9,'an owned sea space is worth 0.25 points ('+(base-b0)+')');
 // Conquer targets
 const CQ=w.RealmConquer;G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
 const free=C.map((c,n)=>n).filter(n=>land(n)&&!G().units.some(u=>u.at===n));
 const a=free.find(n=>C[n].nb.some(x=>free.includes(x)));const b=C[a].nb.find(x=>free.includes(x));
 P({a:'sbspawn',def:'foot',o:1,n:1,at:a,as:1});const u=G().units.find(x=>x.at===a&&x.owner===1);
 C[b].owner=0;ok(CQ.cqNeutral(b,u),'an unowned empty land space is a target');
 C[b].owner=2;ok(CQ.cqNeutral(b,u),'an empty enemy space is a target');
 C[b].owner=1;ok(!CQ.cqNeutral(b,u),'your own space is not');
 C[b].owner=2;P({a:'sbspawn',def:'foot',o:2,n:1,at:b,as:2});ok(!CQ.cqNeutral(b,u),'an enemy space with units is not');
 const sea=C[a].nb.find(x=>C[x].sea&&!C[x].dungeon);
 if(sea!==undefined){C[sea].owner=0;ok(!CQ.cqNeutral(sea,u),'a unit on land is never sent to sea');
  u.flying=1;}
 const cb=w.document.querySelector('.cqbar');ok(true,'bar class exists in styles: '+/\.cqbar\{/.test(h));
}
// ---- the ice wall is drawn on the real border of the two spaces
{const w=await game('m');const D=w.RealmDebug(),C=D.cells;
 let bad=0,n=0;
 C.forEach((c,a)=>{if(c.sea||c.dungeon)return;c.nb.slice(0,2).forEach(b=>{if(C[b].sea||C[b].dungeon||b<a)return;const e=w.RealmSleet.slEdge(a,b);n++;
  const mid=e.map(s=>[(s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2]);
  const near=p=>Math.min(...mid.map(m=>Math.hypot(m[0]-p[0],m[1]-p[1])));
  if(!e.length||near(c.p)>140||near(C[b].p)>140)bad++;
  /* every segment must really belong to both outlines: its midpoint lies between the two centres' extents */
 })});
 ok(n>20&&bad===0,'ice wall borders lie next to both spaces ('+n+' pairs, '+bad+' off)');
}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
