// Request DN: Codex Units tab shows every elite right after its base unit
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();
w.document.getElementById('m-codex').click();await new Promise(r=>setTimeout(r,50));const tb=w.document.querySelector('[data-cx="units"]');tb.click();await new Promise(r=>setTimeout(r,50));
const cards=[...w.document.querySelectorAll('.cxgrid .cxu')].map(c=>({el:c.classList.contains('el'),n:c.querySelector('b').textContent}));
console.log(cards.map(c=>(c.el?'*':'')+c.n).join(' | '));
const after=n=>{const i=cards.findIndex(c=>c.n===n);return i>0?cards[i-1].n:''};
const prevBase=n=>{let i=cards.findIndex(c=>c.n===n);while(i>=0&&cards[i].el)i--;return i>=0?cards[i].n:''};
ok(cards.length>=15&&cards.some(c=>c.el),'units and elites are listed: '+cards.length);
const pairs=[['The General','Foot Soldier'],['The Raider','Fighter'],['The Archmage','Wizard'],['The Airship','Warship'],['The Maelstrom','Storm Elemental'],['The Hydra','Dragon'],['The Citadel','Castle'],['The Chimera','Monster'],['The Juggernaut','Siege Engine']];
pairs.forEach(([e,b])=>{const pb=prevBase(e);ok(cards.some(c=>c.n===e)&&(b instanceof RegExp?b.test(pb):pb===b),e+' follows its base unit ('+pb+')')});
ok(!cards.slice(-3).every(c=>c.el),'elites are not all piled at the end');
console.log(fails?'FAILED':'ALL OK');process.exit(fails?1:0)})();
