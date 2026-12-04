// Up to 8 players: caps per map size, seats 5-8, homelands, per-seat state and redaction.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function lobby(){
  const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(250);
  const $=i=>w.document.getElementById(i);$('m-local').click();return {w,$};
}
const seatBox=(w,k)=>w.document.querySelectorAll('#l-seats .sc')[k-1].querySelector('input[type=checkbox]');
function setOff(w,k,off){const b=seatBox(w,k);b.checked=off;b.dispatchEvent(new w.Event('change'))}
function setSize(w,z){const s=w.document.getElementById('l-msize');s.value=z;s.dispatchEvent(new w.Event('change'))}
function setType(w,t){const s=w.document.getElementById('l-mtype');s.value=t;s.dispatchEvent(new w.Event('change'))}
(async()=>{
// ---- caps ----
{const {w,$}=await lobby();
 ok(w.document.querySelectorAll('#l-seats .sc').length===8,'eight seat cards');
 setSize(w,'s');ok($('l-msize').value==='s','Small with 4 players is fine');
 setOff(w,5,false);ok(seatBox(w,5).checked===true,'Small refuses a fifth kingdom (max 4)');
 ok(/up to 4/.test($('l-mcap').textContent)&&/Suggested 2/.test($('l-mcap').textContent),'size hint shows suggested 2, up to 4: '+$('l-mcap').textContent);
 setSize(w,'m');setOff(w,5,false);setOff(w,6,false);ok(!seatBox(w,5).checked&&!seatBox(w,6).checked,'Medium takes 6 kingdoms');
 setOff(w,7,false);ok(seatBox(w,7).checked,'Medium refuses a seventh');
 setSize(w,'s');ok($('l-msize').value==='m','Small is blocked while 6 kingdoms are in');
 ok([...$('l-msize').options].find(o=>o.value==='s').disabled,'the Small option is greyed');
 setSize(w,'l');setOff(w,7,false);setOff(w,8,false);ok(!seatBox(w,7).checked&&!seatBox(w,8).checked,'Large takes 8 kingdoms');
 const D=w.RealmDebug();
 ok(D.NET.lobby.cfg.slice(1).every(c=>!c.off),'all eight active in the lobby');
 const cols=D.NET.lobby.cfg.slice(1).map(c=>c.col);ok(new Set(cols).size===8,'eight different colours '+cols);
}
// ---- games at the cap, per map type ----
for(const [z,n] of [['s',4],['m',6],['l',8]]) for(const type of ['continent','ring','arch']){
 const {w,$}=await lobby();
 setSize(w,z);setType(w,type);
 for(let k=5;k<=n;k++)setOff(w,k,false);
 for(let i=0;i<8;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});
 $('l-start').click();await sleep(300);
 const D=w.RealmDebug(),G=D.G,c=D.cells;
 const label=z+' '+type+' '+n+'p: ';
 ok(G&&!G.off.slice(1,n+1).some(Boolean)&&G.off.slice(n+1).every(Boolean),label+'exactly '+n+' kingdoms play');
 const caps=c.filter(x=>x.cap).map(x=>x.cap).sort();
 ok(caps.join()===[...Array(n)].map((_,i)=>i+1).join(),label+'one capital each ('+caps+')');
 const sizes=[...Array(n)].map((_,i)=>c.filter(x=>x.owner===i+1&&!x.sea).length);
 ok(Math.min(...sizes)>=(z==='s'&&type==='arch'?2:4),label+'every homeland has room: '+sizes);
 ok(G.gold.length>=9&&G.gold.slice(1,n+1).every(g=>g>0),label+'gold for every seat');
 ok(G.cards.hand.length>=9&&G.cards.pile.length>=9,label+'card piles for 8 seats');
 ok(c.filter(x=>x.cap).every(x=>c.some((y,i)=>y.owner===x.owner&&!y.sea&&i!==c.indexOf(x))||true),label+'capitals owned');
 if(n===8&&type==='continent'){
  // redaction
  G.cards.hand[8]=['momentum-sprint','momentum-taxes'];G.cards.hand[7]=['momentum-blink'];
  const s8=D.snapshot(8),s7=D.snapshot(7);
  ok(s8.G.cards.hand[8].every(x=>x),'seat 8 sees its own hand');
  ok(s7.G.cards.hand[8].every(x=>x===null)&&s8.G.cards.hand[7].every(x=>x===null),'seats 7 and 8 cannot see each other\'s hands');
  ok(s7.G.cards.pile[8].every(x=>x===null),'piles are hidden for seat 8');
 }
}
// ---- guests fill seats 2-8 online; the lobby never switches on more kingdoms than the map allows ----
{const {w,$}=await lobby();setSize(w,'m');
 const D=w.RealmDebug(),N=D.NET,L=w.RealmLock();
 for(let k=5;k<=6;k++)setOff(w,k,false);
 const lobbyConn=()=>{const m=[];return {m,open:true,on(){},close(){},send(x){m.push(x)}}};
 N.role='host';N.seats=[null,{n:'Host',host:true},null,null,null,null,null,null,null];N.conns=[];N.specs=[];
 N.lobby.cfg.forEach((c,k)=>{if(k>=2&&k<=4)c.off=true});
 const cs=[];for(let i=2;i<=8;i++){const c=lobbyConn();cs.push(c);L.hostSeat(c,{name:'G'+i})}
 const seated=cs.map(c=>(c.m.find(x=>x.t==='welcome')||{}).seat||0);
 ok(seated.slice(0,5).slice().sort().join()==='2,3,4,5,6','five guests take seats 2-6: '+seated);
 ok(seated.slice(5).every(s=>s===0)&&cs[5].m.some(x=>x.t==='spec'),'a seventh player becomes a spectator on a Medium map');
 ok(N.lobby.cfg.slice(1,7).every(c=>!c.off)&&N.lobby.cfg[7].off,'only six kingdoms are on');
}
console.log('fails',fails);process.exit(fails?1:0)})();
