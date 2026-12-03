// Catch-up tab (Codex-style rules panel) + the four catch-up mechanics.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;
d.getElementById('m-local').click();
const D=()=>w.RealmDebug(),I=()=>w.RealmIllusion();
const ov=d.getElementById('rulesov');
ok(!!ov&&ov.hidden,'the rules panel exists and starts closed');
ok(ov.contains(d.getElementById('l-set'))&&ov.contains(d.getElementById('l-win'))&&ov.contains(d.getElementById('la-list'))&&ov.contains(d.getElementById('lt-gold')),'modifiers, win, army and treasury controls live in the panel');
ok([...ov.querySelectorAll('[data-rp]')].length===6&&/Catch-up/.test(ov.textContent),'six tabs including Treasury, Cards and Catch-up');
const pn=id=>ov.querySelector('[data-pane='+id+']');
ok(pn('tre').contains(d.getElementById('lt-gold'))&&pn('tre').contains(d.getElementById('lt-art'))&&!pn('tre').contains(d.getElementById('lt-eh')),'gold and artifacts are in the Treasury tab');
ok(['lt-eh','lt-th','lt-ed','lt-td','lt-so','lt-bf'].every(i=>pn('crd').contains(d.getElementById(i)))&&!pn('crd').contains(d.getElementById('lt-gold')),'the card options are in the Cards tab');
const btn=d.getElementById('rp-open');ok(/default rules/.test(btn.textContent),'button says default rules: '+btn.textContent);
btn.click();ok(!ov.hidden,'the button opens the panel');
const cb=d.getElementById('ls-cu1');cb.checked=true;cb.dispatchEvent(new w.Event('change'));
ok(D().NET.lobby.set.cu1===true&&/1 change/.test(d.getElementById('rp-open').textContent)&&ov.querySelector('[data-rp=cu]').classList.contains('rpdot'),'switching a catch-up option on is saved, counted and marks the tab: '+d.getElementById('rp-open').textContent);
d.getElementById('rp-x').click();ok(ov.hidden,'closing works');
// scaling
const s=I().cuScale;ok(s(0.05,5)===0&&s(0.1,5)===1&&s(0.3,5)===5&&s(0.5,5)===5&&s(0.2,5)===3,'scaling: 0 under 10%, 1 at 10%, full at 30%: '+[s(.05,5),s(.1,5),s(.2,5),s(.3,5)]);
ok(s(0.3,10)===10&&s(0.2,10)===6,'bounty scale (full 10): '+[s(.2,10),s(.3,10)]);
// game
d.getElementById('m-sand').click();
const G=()=>D().G,cells=D().cells;G().sandbox=false;
// make seat 1 big, seat 2 tiny
const land=cells.map((c,i)=>i).filter(i=>!cells[i].sea&&!cells[i].dungeon&&!cells[i].cap);
land.slice(0,30).forEach(i=>cells[i].owner=1);land.slice(30).forEach(i=>{if(cells[i].owner===2)cells[i].owner=0});
const S=I().cuSnap();
ok(I().cuLeader(S)&&I().cuLeader(S).k===1,'seat 1 is the leader: '+JSON.stringify(I().cuLeader(S)));
G().catchup={};ok(I().cuIncome(S,2)===0,'income bonus is off by default');
G().catchup={cu1:true,cu1n:8};const beh=[2,3,4].filter(k=>S.gap[k]>=0.1);
ok(beh.length>0&&I().cuIncome(S,beh[0])>0&&I().cuIncome(S,1)===0,'underdog income paid to a kingdom that is behind, not the leader: seat '+beh[0]+' +'+I().cuIncome(S,beh[0]));
// home defence
const bk=beh[0];G().catchup={cu3:true,cu3n:3};G().gold[bk]=0;
const home=cells.findIndex(c=>c.t==='home'+bk);
const mk=(def,at,o)=>{const u={id:G().nid++,def,owner:o,at,hp:1,left:0};G().units.push(u);return u};
let paid=0;for(let i=0;i<5;i++){const t=mk('foot',home,bk),a=mk('fighter',home,1);I().dealHit({u:a,o:1,x:0},t,{kill:[],cap:[]},5)}
paid=G().gold[bk];ok(paid>=1&&paid<=3,'home defence pays 1g per kill up to the cap (cap 3 at most): paid '+paid);
// not on foreign ground
const gb=G().gold[bk];const away=land.find(i=>cells[i].t!=='home'+bk);{const t=mk('foot',away,bk),a=mk('fighter',away,1);I().dealHit({u:a,o:1,x:0},t,{kill:[],cap:[]},5)}
ok(G().gold[bk]===gb,'no home defence gold outside your homeland');
// bounty
G().catchup={cu4:true,cu4n:10};G().gold[bk]=0;const sp=land.find(i=>cells[i].owner===1&&!G().units.some(u=>u.at===i));
mk('fighter',sp,bk);const b={at:sp,all:[1,bk],sides:[1,bk],done:false,att:{},round:1,log:[]};
I().settle(b);
ok(b.done&&G().gold[bk]>=1,'bounty paid for winning a leader space in combat: '+G().gold[bk]);
const g1=G().gold[bk];I().settle(b);ok(G().gold[bk]===g1,'bounty only once per battle');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
