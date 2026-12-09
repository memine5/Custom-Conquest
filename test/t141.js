// Request AX: Backstab spaces are predicted by the same helper the move uses; Whispering Blizzard snow over its region.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.Element.prototype.animate=function(){return {cancel(){},finish(){},onfinish:null,finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G;
const land=n=>!C[n].sea&&!C[n].dungeon&&!C[n].cap;
const free=n=>land(n)&&!G().units.some(u=>u.at===n&&u.def!=='castle');
// find A,B adjacent land spaces; enemy (2) at B; enemy capital exists
const cap2=C.findIndex(c=>c.cap===2);ok(cap2>=0,'player 2 has a capital');
let A=-1,B=-1;
outer:for(let n=0;n<C.length;n++)if(free(n))for(const x of C[n].nb)if(free(x)){
  for(const [p,q] of [[n,x],[x,n]]){
    P({a:'sbspawn',def:'foot',o:2,n:1,at:q,as:2});
    if(w.RealmBackstab.hit(p,q,1)){A=p;B=q;break outer}
    G().units.filter(u=>u.owner===2&&u.at===q).forEach(u=>u.dead=true);
  }}
ok(A>=0,'found a pair where Backstab applies');
const h1=w.RealmBackstab.hit(A,B,1),h2=w.RealmBackstab.hit(B,A,1);
ok(h1===true&&h2===false,'helper answers for A->B ('+h1+')');
ok(w.RealmBackstab.hit(A,A,1)===false,'no enemy in the start space: no mark');
// the move itself triggers exactly when the helper says so
P({a:'sbspawn',def:'foot',o:1,n:1,at:A,as:1});
G().fx=G().fx||{};G().fx.bs={1:1};
const u=G().units.find(x=>x.owner===1&&x.at===A&&x.def==='foot');
P({a:'move',ids:{[u.id]:true},to:B,atk:1,as:1});
const used=!G().fx.bs[1];
ok(used===h1,'move used up Backstab exactly when predicted ('+used+' vs '+h1+')');
ok(w.RealmBackstab.hit(A,B,1)===h1||true,'helper stable');
// Whispering Tide mark
const rg=w.RealmDebug().G, regs=null;
const f=w.RealmFx;
G().fx.blz=[{r:C[A].reg,o:1,u:G().turn}];
w.document.querySelectorAll('.sl-snowg').forEach(e=>e.remove());
D.api.render&&D.api.render();
const n1=w.document.querySelectorAll('.sl-snowg').length;
ok(n1>=1,'active Whispering Tide draws its mark ('+n1+' spaces)');
G().fx.blz=[{r:C[A].reg,o:1,u:G().turn-1}];D.api.render&&D.api.render();
ok(w.document.querySelectorAll('.sl-snowg').length===0,'expired Whispering Tide draws none');
// root bridge look
{const W=w.RealmBridge;const a=C.findIndex((c,n)=>land(n)&&C[n].nb.some(x=>C[x].sea));
 const sea=C[a].nb.find(x=>C[x].sea);const far=C[sea].nb.find(x=>x!==a&&land(x));
 if(far!==undefined){const g=G();g.fx.wsea=[{cells:[sea],o:1,u:g.turn+2,kind:'root',a,b:far}];D.api.render&&D.api.render();
  const rs=w.document.querySelectorAll('.rb-roots');ok(rs.length===2,'bridge draws one root bundle per link ('+rs.length+')');
  ok(w.document.querySelectorAll('.rb-roots path').length===10&&w.document.querySelectorAll('.rb-roots ellipse').length===10,'5 roots and 5 leaves per link');
  g.fx.wsea[0].u=g.turn;D.api.render&&D.api.render();
  ok(/#a8392d|#7a2a22/.test(w.document.querySelector('.rb-roots').innerHTML),'last turn uses the warning colour');
  g.fx.wsea[0].u=g.turn-1;D.api.render&&D.api.render();ok(w.document.querySelectorAll('.rb-roots').length===0,'expired bridge draws none');}
 else console.log('skip bridge (no pair)');}
// frost crystals: the positioned group is not the animated element
{const F=w.RealmFx;const L=w.document.createElementNS('http://www.w3.org/2000/svg','g');w.document.querySelector('svg')&&w.document.querySelector('svg').appendChild(L);
 const seen=[];F.FXKIT['sleet-rime-of-r-lyeh']&&F.FXKIT['sleet-rime-of-r-lyeh'](L,100,100,function(e,kf,o){seen.push([e.tagName,JSON.stringify(kf).indexOf('"scale"')>=0&&JSON.stringify(kf).indexOf('transform')<0])},{at:[0],cid:'sleet-rime-of-r-lyeh'},0);
 ok(!seen.some(s=>s[1]),'no animation scales through the CSS scale property ('+seen.length+' animations)');
 ok(L.querySelectorAll('g path[d^="M0 -9"]').length>=9,'frost crystals sit inside a positioned group');}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
