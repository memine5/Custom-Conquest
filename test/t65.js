const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),G=D.G,C=D.cells,P=D.perform;
P({a:'sbcard',id:'greed-bribe',as:1});P({a:'sbcard',id:'greed-truce',as:1});P({a:'sbcard',id:'greed-mercenary',as:1});
const bs=[...w.document.querySelectorAll('#handbar .hcard button')].filter(b=>b.textContent==='Play');ok(bs.length===3&&bs.every(b=>!b.disabled),'every card playable in sandbox');
(function(){const hc=w.document.querySelector('#handbar .hcard');hc.dispatchEvent(new w.MouseEvent('mouseover',{bubbles:true}));const t=w.document.getElementById('utip');ok(!t||t.hidden,'no hover popup in hand')})();
const db=[...w.document.querySelectorAll('#handbar .hcard button')].filter(b=>b.textContent==='Discard');ok(db.every(b=>!b.disabled),'discard anytime');
ok(P({a:'discard',i:0,as:1})===''&&P({a:'discard',i:0,as:1})==='','discard twice in sandbox');
// stacks are condensed (the Battles card is gone; the same grouping is used by the unit lists)
const cap=C.findIndex(c=>c.cap===1);const nb=C[cap].nb.find(m=>!C[m].sea&&!C[m].dungeon);
P({a:'sbspawn',def:'foot',o:2,n:4,at:nb,as:2});P({a:'sbspawn',def:'foot',o:1,n:3,at:cap,as:1});
const ids={};G.units.filter(u=>u.owner===1&&u.at===cap&&u.def!=='castle').forEach(u=>ids[u.id]=true);P({a:'move',ids,to:nb,as:1});
const txt=[1,2].map(o=>D.api.unitGroupLine(G.units.filter(u=>u.at===nb&&u.owner===o&&u.def!=='castle'),1)).join(' | ');ok(/Foot Soldier ×4/.test(txt)&&/Foot Soldier ×3/.test(txt),'condensed: '+txt.slice(0,160));
ok(errs.length===0,errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})()
