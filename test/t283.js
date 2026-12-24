// Request IW: performance pass. Unit lookup, draw-time memory, changed-token swapping: same answers and same picture as before.
// Also: waiting saves, the sleeping sound engine, the fifth player's view online, and the map drawn only when the game opens.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
{const i=h.lastIndexOf('})();');h=h.slice(0,i)+';window.__EV=function(s){return eval(s)};\n'+h.slice(i)}
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(win){win.confirm=()=>true}}).window;
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),EV=s=>w.__EV(s);
const $=i=>w.document.getElementById(i);
setTimeout(async()=>{try{
$('m-local').click();await sleep(20);
const D=()=>w.RealmDebug(),B=w.RealmBot,PC=w.RealmPerfCache,PT=w.RealmPerfTokens;B.debug(true);B.seed(4242);
const seats=[...w.document.querySelectorAll('#l-seats .sc')];
[2,3,4].forEach((k,i)=>{seats[k-1].querySelector('.botrow button[data-bot="'+['normal','hard','hard'][i]+'"]').click()});
for(let i=0;i<4;i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);
$('l-start').click();await sleep(30);const isk=w.document.querySelector('#intro .iskip');if(isk)isk.click();await sleep(30);
const G=()=>D().G;G().bot[1]='easy';B.reset();w.RealmSim().quiet(true);
/* --- lookup --- */
ok(EV('def("foot")')===EV('roster().filter(function(u){return u.id==="foot"})[0]'),'lookup gives the roster entry');
ok(EV('def("nope")')===null&&EV('def("guardian")')===EV('GDEF'),'unknown ids and guardians as before');
ok(EV('(function(){var R=roster();R.reverse();var r=def("foot").id==="foot"&&def("wizard").id==="wizard";R.reverse();return r&&def("foot").id==="foot"})()'),'a changed roster is followed');
ok(EV('(function(){var R=roster(),i=R.indexOf(def("foot")),o=R[i],n=Object.assign({},o,{lvl:9});R[i]=n;var r=def("foot").lvl===9;R[i]=o;return r&&def("foot")===o})()'),'an edited unit is seen at once');
/* --- a bot game: remembered answers equal fresh ones, swapped tokens equal a full redraw --- */
PC.check=true;
const strip=s=>s.replace(/ data-ox="[^"]*"| data-oy="[^"]*"/g,'');
const pic=()=>strip($('map').innerHTML).replace(/ style=""/g,'');
let diff=0,cmp=0,sample='';
function compare(tag){
  // settle first: one-off animations and first-look effects belong to the first draw
  EV('drawTokens()');const a=pic();PT.off=true;EV('drawTokens()');const b=pic();PT.off=false;cmp++;
  if(a!==b){diff++;if(!sample){let i=0;while(a[i]===b[i])i++;sample=tag+'\n A '+a.slice(Math.max(0,i-160),i+200)+'\n B '+b.slice(Math.max(0,i-160),i+200)}}
}
for(let i=0;i<2500&&G().turn<=7&&!(G().win&&G().win.over);i++){B.tick();if(i%3===0)compare('turn '+G().turn+' '+G().ph)}
ok(cmp>25&&!diff,'the token layer equals a full redraw in '+cmp+' checks ('+diff+' differ) '+sample);
ok(PT.kept>500&&!PT.fail,'unchanged tokens stay on the map ('+PT.kept+' kept, '+PT.made+' drawn, '+PT.fail+' failed)');
/* Illusion disguises, hidden units, statuses, other viewers */
const st=G();
st.units.filter(u=>!u.dead).forEach((u,i)=>{if(i%5===0)u.hid=true;if(i%7===0)EV('setSt(G.units['+st.units.indexOf(u)+'],"Frozen",{u:G.turn+1})');if(i%9===0&&u.def==='foot')u.gl='wizard'});
for(const v of [1,2,3,4]){EV('acting='+v);EV('render()');compare('viewer '+v)}
ok(!diff,'also with disguises, hidden units and every viewer '+sample);
ok(PC.hits>1000&&!PC.bad.length,'remembered answers equal fresh ones ('+PC.hits+' reused, '+PC.bad.length+' wrong) '+PC.bad.slice(0,3).join(' ; '));
PC.check=false;
ok(PC.on===0&&!PC.hid.size&&!PC.see.size&&!PC.st.size,'nothing is remembered after a draw');
/* a move leaves its fading trail under the units and starts one slide */
{EV('reduceMo=function(){return false}');const EP=w.Element.prototype,had=EP.animate;let sl=0;EP.animate=function(){sl++;return{cancel(){},finished:Promise.resolve(),effect:{getTiming:()=>({})}}};
const r={};for(const off of [false,true]){PT.off=off;w.document.querySelectorAll('.mvtrail').forEach(e=>e.remove());const u=st.units.find(u=>!u.dead&&u.owner===1&&u.def!=='castle'&&!u.on),to=D().cells[u.at].nb[0];sl=0;
G().mvseq=(G().mvseq||0)+1;const from=u.at;u.at=to;u.mv={s:G().mvseq,r:[from,to]};u.hid=false;G().fogOn=false;EV('drawTokens()');const t=w.document.querySelector('.mvtrail');r[off]=(t?1:0)+'|'+!!(t&&t.compareDocumentPosition(EV('tokG'))&4)}
PT.off=false;if(had)EP.animate=had;else delete EP.animate;ok(r[false]==='1|true'&&r[true]===r[false],'a move draws its trail under the units, as in a full redraw ('+r[false]+' / '+r[true]+')')}
/* a kept token still answers clicks, an animated one is not kept */
EV('acting=1');EV('drawTokens()');
const t0=EV('tokG').querySelector('g[data-tok]');EV('drawTokens()');ok(EV('tokG').contains(t0),'an unchanged token is the same element');
if(!w.Element.prototype.__noanim){t0.__an=1;EV('drawTokens()');ok(!EV('tokG').contains(t0),'an animated token is drawn again')}
/* --- saving: at once, then at most every 2 s, and a waiting save is written when the page goes --- */
{const PS=w.RealmPerfStart.save;PS.slow=true;PS.last=0;const n0=PS.n;EV('save()');EV('save()');EV('save()');
ok(PS.n===n0+1&&PS.tm,'three saves in a row write once, one waits');
EV('G.gold[1]=4321');w.dispatchEvent(new w.Event('pagehide'));
ok(PS.n===n0+2&&!PS.tm&&JSON.parse(w.localStorage.getItem('realm-map20')).g.gold[1]===4321,'leaving the page writes the waiting save');
EV('save()');EV('NET.role="guest"');w.RealmPerfStart.now();EV('NET.role="solo"');
ok(JSON.parse(w.localStorage.getItem('realm-map20')).g.gold[1]===4321,'a guest never overwrites the saved game');PS.slow=false}
/* --- the sound engine sleeps when quiet and wakes with the next sound --- */
{const c={state:'running',suspend(){this.state='suspended'},resume(){this.state='running'}},ST=EV('SNDST'),old=ST.ctx,P=w.RealmPerfStart;ST.ctx=c;
P.ctx();P.rest();ok(c.state==='running','it stays awake right after a sound');
P.snd.last=Date.now()-13000;P.rest();ok(c.state==='suspended','it sleeps after 12 quiet seconds');
P.ctx();ok(c.state==='running','the next sound wakes it');ST.ctx=old}
/* --- online: every kingdom gets its own view, a spectator sees nobody's cards --- */
{const C=G().cards;C.hand[5]=['x-test'];const s5=D().snapshot(5).G.cards.hand[5],sp=D().snapshot(EV('SPECSEAT')).G.cards.hand;C.hand[5]=[];
ok(s5&&s5[0]==='x-test','the fifth player sees their own hand');ok(!(sp[1]||[]).length&&!(sp[5]||[]).length,'a spectator sees no hands')}
/* --- a real page (not the test setting): the map waits for the game screen, then is there --- */
{const w2=new JSDOM(require('./lib').html(process.argv[2],{lazy:true}),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(400);
const nm=()=>w2.document.querySelectorAll('#map .cell').length;ok(nm()===0&&w2.RealmDebug().cells.length>50,'the menu opens without drawing the map');
w2.document.getElementById('m-local').click();await sleep(50);ok(nm()===0,'nor does the lobby');
w2.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&!b.disabled&&b.getAttribute('aria-pressed')!=='true')b.click()});await sleep(20);w2.document.getElementById('l-start').click();await sleep(60);
ok(nm()===w2.RealmDebug().cells.length&&w2.document.querySelectorAll('#map [data-tok]').length>0,'the game screen shows every space ('+nm()+') and the units')}
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},300);
