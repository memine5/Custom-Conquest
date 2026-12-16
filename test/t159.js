// Request BW: Stars + Forge effects per size + sounds (+ draw/discard sounds, clips page tabs).
const {JSDOM}=require('jsdom');const fs=require('fs');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,200));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.Element.prototype.animate=function(){return {cancel(){},finished:Promise.resolve()}};
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=w.RealmSparkPolish,S=w.RealmSound,T=w.RealmFxTier,SR=w.RealmStarsPolish,FG=w.RealmForgePolish;
const LIB=w.RealmSpark.LIB;
const land=C.map((c,i)=>i).filter(i=>!C[i].sea&&!C[i].dungeon).slice(0,6);
const sc='shooting-star meteor-shower moonlit-path silence aurora-veil supernova stargazing constellation starlight wishing-star black-hole wormhole starfall starlance counterspell stardust celestial-alignment'.split(' ').map(x=>'stars-'+x),fc=LIB.cards.filter(c=>c.deck==='forge').map(c=>c.id);
ok(sc.length===17,'17 legacy star pictures: '+sc.length);ok(fc.length===15,'15 Forge cards: '+fc.length);
const mapEls=()=>w.document.querySelectorAll('#map *').length;
const mk=(id,h)=>({cid:id,k:1,at:land.slice(0,3),q:{s_hit:land[0],s_grp:land[0],s_to:land[1],s_bh:land[0],s_wz:land[0],s_lt:land[1],s_w1:land[0],s_w2:land[1],s_c1:land[0],s_c2:land[1],s_c3:land[2],pl:1,fo_grp:land[0],fo_dun:land[0],vic:null},x:{h:h||1,spl:[land[2]],fr:land[0],to:land[1],kw:'flying',n:3,ic:'⚒️'}});
const play=(id,t,h)=>{const sp=id.indexOf('stars-')===0?SR:FG;let err=null;const b=mapEls();T.setT(t);try{sp.special(mk(id,h))}catch(e){err=e.message}T.setT(0);if(err)errs.push(id+' '+err);return mapEls()-b};
for(const id of sc.concat(fc)){
 const n=[1,2,3].map(t=>play(id,t));
 ok(n[2]>=n[1]&&n[1]>=n[0],id+' does not shrink with the size: '+n);
}
ok(play('stars-shooting-star',3,4)>play('stars-shooting-star',1,1),'Big Shooting Star is bigger than Small');
ok(P.plays('stars-shooting-star').join()==='1,2,3','Shooting Star plays all sizes');
ok(P.plays('stars-starfall').join()==='1,2,3','Starfall scales by spaces');
ok(P.plays('forge-masterwork-plate').join()==='2','attachments are Medium');
ok(T.tier('stars-shooting-star',{x:{h:2}},'play')===2&&T.tier('stars-meteor-shower',{x:{h:4}},'play')===3,'hit count sets the size');
// sounds
let nodes=0;const par=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
const node=()=>({connect(){},start(){nodes++},stop(){},frequency:par(),gain:par(),Q:par(),threshold:par(),knee:par(),ratio:par(),attack:par(),release:par()});
w.AudioContext=function(){this.currentTime=0;this.sampleRate=8000;this.state='running';this.destination={};this.createGain=node;this.createOscillator=node;this.createBufferSource=node;this.createBiquadFilter=node;this.createDynamicsCompressor=node;this.createWaveShaper=node;this.createConvolver=node;this.createDelay=node;this.createBuffer=(c,n)=>({getChannelData:()=>new Float32Array(n)});this.resume=()=>{}};
S.setOn(true);
const run=(id,t,n)=>{nodes=0;S.st.voice={};S.play(id,t,{n});return nodes};
for(const id of sc.concat(fc)){const m=run(id,2,3);ok(m>0&&m<80,id+' makes sound ('+m+' voices)')}
ok(run('stars-black-hole',3,1)>=run('stars-black-hole',1,1),'Big Black Hole has at least the layers of Small');
ok(run('stars-starfall',3,10)>run('stars-starfall',1,2),'Big Starfall is fuller than Small');
const dr=(dk,k)=>{nodes=0;S.st.voice={};S.deck(dk,k);return nodes};
for(const dk of ['stars','forge']){const a=dr(dk,'draw'),b=dr(dk,'disc');ok(a>0&&a<60,dk+' draw sound ('+a+')');ok(b>0&&b<60,dk+' discard sound ('+b+')');
 nodes=0;S.st.voice={};S.deck(dk,'draw');const f=nodes;S.deck(dk,'draw');ok(nodes===f,dk+' draw does not stack')}
const page=fs.readFileSync(require('path').join(__dirname,'../docs/effect-clips.html'),'utf8');
ok(/"stars":\{/.test(page)&&/"forge":\{/.test(page)&&/starDrawFx/.test(page)&&/forgeDisc/.test(page),'clips page has Stars and Forge tabs with draw/discard code');
ok(errs.length===0,'no errors '+errs.slice(0,3));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
