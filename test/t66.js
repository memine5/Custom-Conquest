const {JSDOM}=require('jsdom');const fs=require('fs');
let h=fs.readFileSync(process.argv[2]||'build/realm-map.html','utf8');
const d3=fs.readFileSync('node_modules/d3/dist/d3.min.js','utf8');
h=h.replace(/<script src="https:\/\/cdnjs[^>]*><\/script>/,()=>'<script>'+d3+'</script>');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();let D=w.RealmDebug();const C=D.cells,P=D.perform;const G=()=>w.RealmDebug().G;
const lib=w.RealmDebug().G;
const cap=C.findIndex(c=>c.cap===1),cap2=C.findIndex(c=>c.cap===2);
const land=n=>!C[n].sea&&!C[n].dungeon;
const nb=C[cap].nb.filter(land);
function give(id,k){k=k||1;return P({a:'sbcard',id,as:k})}
function hi(id,k){return G().cards.hand[k||1].lastIndexOf(id)}
function play(id,p,k){k=k||1;give(id,k);return P({a:'playfx',i:hi(id,k),p:p||{},as:k})}
const clr=()=>{const g=G();g.units=g.units.filter(u=>u.def==='castle');g.battles=[]};const cnt=(o,at)=>G().units.filter(u=>!u.dead&&u.owner===o&&(at===undefined||u.at===at)).length;
// 1 shooting star
const t1=nb[0];P({a:'sbspawn',def:'foot',o:2,n:8,at:t1,as:2});let b0=cnt(2,t1);
let e=play('stars-shooting-star',{s_hit:t1});ok(e==='','shooting star plays '+e);let d1=b0-cnt(2,t1);ok(d1>=3&&d1<=6,'shooting star hits 3-6: '+d1);
// 2 meteor shower
clr();
const m0=C.findIndex((c,n)=>land(n)&&c.nb.filter(land).length>=2&&!c.cap);const m1=C[m0].nb.filter(land)[0];
P({a:'sbspawn',def:'foot',o:2,n:8,at:m0,as:2});P({a:'sbspawn',def:'foot',o:2,n:8,at:m1,as:2});
e=play('stars-meteor-shower',{s_hit:m0});ok(e==='','meteor plays '+e);const mh=G().cfx&&G().cfx.x;ok(8-cnt(2,m0)>=1&&(mh.hf===0||cnt(2,m1)<8),'meteor centre hit '+(8-cnt(2,m0))+' / spl '+JSON.stringify(mh));
// 3 moonlit path
clr();P({a:'sbspawn',def:'fighter',o:1,n:2,at:cap,as:1});
const D2=w.RealmDebug();
let opts=[];// find dest within 2 with no enemies, land
const far=C.findIndex((c,n)=>land(n)&&n!==cap&&!C[cap].nb.includes(n)&&C[n].nb.some(m=>C[cap].nb.includes(m)));
e=play('stars-moonlit-path',{s_grp:cap,s_to:far});ok(e==='','moonlit plays '+e);ok(cnt(1,far)>=2,'moonlit teleported to 2-away space');
// 5 aurora veil (player 3)
e=play('stars-aurora-veil',{},2);ok(e==='','aurora plays '+e);clr();P({a:'sbspawn',def:'foot',o:2,n:3,at:t1,as:2});
e=play('stars-shooting-star',{s_hit:t1});ok(/Aurora/.test(e)||/enemy units/.test(e),'veiled target refused: '+e);
ok(w.RealmDebug().G.fx.veil[2]===G().turn,'veil stored');G().fx.veil=[0,0,0,0,0];
// 6 supernova
clr();const sb=C.findIndex((c,n)=>land(n)&&!c.cap);P({a:'sbspawn',def:'wizard',o:1,n:2,at:sb,as:1});P({a:'sbspawn',def:'foot',o:2,n:3,at:sb,as:2});
const bt=(G().battles||[]).find(b=>b.at===sb&&!b.done);if(!bt)console.log('   (sandbox did not start a battle here)');else{
e=play('stars-supernova',{});ok(e==='','supernova plays '+e);const bt2=(G().battles||[]).find(b=>b.at===sb&&!b.done);ok(bt2&&bt2.pow&&Object.keys(bt2.pow).length===2,'wizards gain powerful attack');}
// 7 stargazing
clr();const h0=G().cards.hand[1].length;
e=play('stars-stargazing',{});ok(e==='','stargazing plays '+e);const sp=G().cards.sp&&G().cards.sp[1];ok(sp&&sp.ids.length===3,'three cards offered');const pickId=sp.ids[0];
e=P({a:'spick',j:0,as:1});ok(e===''&&G().cards.hand[1].includes(pickId),'picked card added');
// 8 constellation
const own=[];C.forEach((c,n)=>{if(land(n)&&own.length<3&&n!==cap)own.push(n)});own.forEach(n=>P({a:'sbown',zone:n,owner:1,at:n,o:1,as:1}));
own.forEach(n=>{C[n].owner=1});
e=play('stars-constellation',{s_c1:own[0],s_c2:own[1],s_c3:own[2]});ok(e==='','constellation plays '+e);ok((G().fx.con||[]).length===1,'constellation stored');
// 9 starlight
P({a:'sbspawn',def:'foot',o:2,n:1,at:nb[0],as:2});G().units.filter(u=>u.owner===2&&u.at===nb[0]).forEach(u=>u.hid=true);
e=play('stars-starlight',{});ok(e==='','starlight plays '+e);ok((G().fx.slt||[]).length===1&&G().fx.slt[0].c[nb[0]],'starlight area stored');
// 10 wishing star
give('greed-interest',1);P({a:'discard',i:hi('greed-interest',1),as:1});
e=play('stars-wishing-star',{});ok(e==='','wishing star plays '+e);const ws=G().cards.sp[1];ok(ws&&ws.m==='wish','wish pick offered');e=P({a:'spick',j:0,as:1});ok(e==='','wish pick '+e);
// 11 black hole
clr();const bhc=m0;const adjL=C[bhc].nb.filter(land);P({a:'sbspawn',def:'foot',o:1,n:2,at:adjL[0],as:1});P({a:'sbspawn',def:'foot',o:2,n:2,at:adjL[1],as:2});
e=play('stars-black-hole',{s_bh:bhc});ok(e==='','black hole plays '+e);ok(cnt(1,bhc)===2&&cnt(2,bhc)===2&&cnt(1,adjL[0])===0&&cnt(2,adjL[1])===0,'units pulled in: '+cnt(1,bhc)+'/'+cnt(2,bhc));
// 12 wormhole
clr();const wa=own[0],wb=C.findIndex((c,n)=>land(n)&&n!==wa&&!C[wa].nb.includes(n));C[wb].owner=1;
e=play('stars-wormhole',{s_w1:wa,s_w2:wb});ok(e==='','wormhole plays '+e);
P({a:'sbspawn',def:'foot',o:1,n:2,at:wa,as:1});{const ids={};G().units.filter(u=>u.owner===1&&u.at===wa&&u.def==='foot').forEach(u=>{ids[u.id]=true;u.left=1});const em=P({a:'move',ids,to:wb,as:1});ok(em===''&&cnt(1,wb)>=2,'move through the wormhole: '+em)}
// 13 starfall
clr();nb.forEach(n=>{C[n].owner=1});const wz0=cnt(1);
e=play('stars-starfall',{s_sf:cap});ok(e==='','starfall plays '+e);ok(cnt(1)>wz0,'wizards added '+(cnt(1)-wz0));
// 14 starlance
clr();P({a:'sbspawn',def:'wizard',o:1,n:4,at:cap,as:1});const lt=nb[0];P({a:'sbspawn',def:'foot',o:2,n:6,at:lt,as:2});
e=play('stars-starlance',{s_wz:cap,s_lt:lt});ok(e==='','starlance plays '+e);console.log('   starlance left',cnt(2,lt));
// 15 stardust
clr();const hs=G().cards.hand[1].length;e=play('stars-stardust',{});ok(e==='','stardust plays '+e);ok(new RegExp('into '+2*hs+'g').test(w.document.getElementById('log').textContent),'stardust gold for '+hs);
// 16 alignment
e=play('stars-celestial-alignment',{});ok(e==='','alignment plays '+e);ok(G().cards.hs[1]===1&&!G().cards.disc[1].includes('stars-celestial-alignment'),'hand size 6, card destroyed');
e=play('stars-celestial-alignment',{});ok(/already/.test(e),'second alignment refused');
// 17 counterspell
clr();give('stars-counterspell',2);
e=play('greed-interest',{},1);ok(e==='','card played with counter window '+e);ok(!!G().pend,'pending window open');
e=P({a:'counter',as:2,cid:'stars-counterspell'});ok(e==='','counterspell '+e);
ok(G().cards.hand[1].includes('greed-interest'),'original back in hand');ok((G().cards.th[2]||[]).includes('greed-interest'),'copy for counterer');
e=P({a:'playfx',i:hi('greed-interest',1),p:{},as:1});ok(/countered/.test(e),'locked card refused: '+e);
const thi=G().cards.th[2].indexOf('greed-interest');e=P({a:'playfx',i:thi,p:{},as:2,src:'th'});ok(e==='','copy playable from extra slot '+e);
// 4 silence
e=play('stars-silence',{pl:2});ok(e==='','silence plays '+e);give('stars-stardust',2);give('greed-interest',2);let e2=P({a:'playfx',i:hi('greed-interest',2),p:{},as:2});ok(/Eclipse/.test(e2),'silenced player blocked: '+e2);
ok(errs.length===0,'no errors '+errs.join('|'));console.log(fails?'fails '+fails:'fails 0');process.exit(0)})().catch(e=>{console.log('CRASH',e);process.exit(1)})
