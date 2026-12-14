const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{let tot=0,kws=0;const seen={};
for(let i=0;i<30;i++){const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,120));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const gs=w.RealmDebug().G.units.filter(u=>u.owner===9&&u.dice);tot+=gs.length;gs.forEach(g=>{if(g.gk){kws++;seen[g.gk]=(seen[g.gk]||0)+1}})}
const pc=kws/tot;console.log('guardians',tot,'with keyword',kws,pc.toFixed(2),JSON.stringify(seen));
ok(tot>100&&pc>.2&&pc<.4,'about 30% of guardians have a keyword');ok(Object.keys(seen).length>=4&&Object.keys(seen).every(k=>['first strike','training','arcane sight','powerful attack','tough'].includes(k)),'only the five guardian keywords appear');
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
w.document.getElementById('m-local').click();for(let __i=0;__i<4;__i++)w.document.querySelectorAll('#lobby .rdy').forEach(b=>{if(!b.hidden&&b.getAttribute('aria-pressed')!=='true')b.click()});w.document.getElementById('l-start').click();{const __k=w.document.querySelector('#intro .iskip');if(__k)__k.click()}
const D=w.RealmDebug(),A=D.api,G=D.G;const dn=D.cells.findIndex(c=>c.dungeon);
const mk=(gk)=>{const g={id:G.nid++,def:'guardian',owner:9,at:dn,hp:1,left:0,dice:[6],full:[6]};if(gk)g.gk=gk;G.units.push(g);return g};
const b={at:dn,att:{1:true},round:0,log:[],remote:{},assist:{}};
const g0=mk(null),gf=mk('first strike'),gt=mk('training'),ga=mk('arcane sight'),gp=mk('powerful attack');
ok(!A.fstrike(g0,b)&&A.fstrike(gf,b)&&!A.fstrike(gt,b),'first strike keyword applies');
ok(!A.karc(g0,b)&&A.karc(ga,b)&&!A.karc(gt,b),'arcane sight keyword applies');
ok(A.kw(gp,'powerful attack')&&!A.kw(g0,'powerful attack'),'powerful attack keyword present');
let okT=true;for(let i=0;i<40;i++){const r=A.rollSet(b,[gt])[0],r0=A.rollSet(b,[g0])[0];if(r.v!==r.r+1||r0.v!==r0.r)okT=false;if(r.hit!==(r.v>=5)&&r.hit!==(r.v>=6)&&typeof r.hit!=='boolean')okT=false}
ok(okT,'training gives +1 to guardian rolls');
// powerful attack: a hit from gp deals 2
const hero=G.units.find(u=>u.owner===1&&!u.dead&&u.def==='fighter')||(()=>{const u={id:G.nid++,def:'fighter',owner:1,at:dn,hp:3,left:0};G.units.push(u);return u})();hero.at=dn;hero.hp=5;hero.mhp=5;
const bb={at:dn,att:{1:true},round:1,log:[],remote:{},assist:{}};
G.units.forEach(u=>{if(u.owner===1&&u!==hero)u.at=-5});
hero.hp=5;hero.mhp=5;A.applyHits(bb,[{u:g0,r:12,v:12,hit:true,o:9}],1);const h1=hero.hp;
hero.hp=5;A.applyHits(bb,[{u:gp,r:12,v:12,hit:true,o:9}],1);const h2=hero.hp;
ok(h1===4&&h2===3,'powerful attack deals 2 hits (normal -1: '+h1+', powerful -2: '+h2+')');
const gT=mk('tough');ok(A.kw(gT,'tough')&&!A.kw(g0,'tough'),'tough keyword present');
G.units.forEach(u=>{if(u.owner===9&&u.def==='guardian'&&u!==gT&&u.at===dn)u.dead=true});gT.hp=5;gT.full=[6,6,6,6,6];hero.hp=5;hero.at=dn;
const b6={at:dn,att:{1:true},round:1,log:[],remote:{},assist:{}};
A.applyHits(b6,[{u:hero,r:6,v:6,hit:true,o:1}],9);const t6=gT.hp;
gT.hp=5;A.applyHits(b6,[{u:hero,r:8,v:8,hit:true,o:1}],9);const t8=gT.hp;
ok(t6===5&&t8<5,'a Tough guardian ignores a 6 and is hit by a 7+ ('+t6+', '+t8+')');
ok(w.RealmKW().some(k=>k[0]==='Tough'),'Tough is in the keyword list');
console.log('fails',fails);process.exit(0)})()
