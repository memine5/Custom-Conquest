// Town spread over the homeland, colour-based decorations, die box shapes.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells,api=Object.assign({},D().api,w.RealmIllusion());
api.showScreen('game');G().sandbox=false;
const hl=api.cityHome(1);
ok(hl.length>2&&hl.every(n=>cells[n].t==='home1'),'homeland list for seat 1 has only home1 spaces: '+hl.length);
ok(new Set(hl).size===hl.length,'no repeats');
// grows one per round at level 2, level-up blocked until covered
G().city={lv:[0,2,0,0,0],t:[0,-99,0,0,0],sp:[0,0,0,0,0],sg:[0,0,0,0,0]};
G().turn=10;G().ph=1;
let prev=0;
for(let t=10;t<10+hl.length+2;t++){G().turn=t;api.cityTick();api.cityTick();
 const sp=api.citySpread(1);ok(sp<=prev+1,'turn '+t+': at most +1 per round ('+prev+'->'+sp+')');
 if(sp<hl.length)ok(G().city.lv[1]===2,'level held at 2 until covered (sp '+sp+')');prev=sp}
ok(api.citySpread(1)===hl.length,'whole homeland covered: '+api.citySpread(1)+'/'+hl.length);
// colour decorations
const T=api.maColTy;
ok(T('#3a7a3a')==='tree'&&T('#d8c080')==='dune'&&T('#888888')==='crack'&&T('#f4f4f4')==='snow'&&T('#4a8a9a')==='reed'&&T('#7a3a8a')==='shroom','decorations follow colour: '+[T('#3a7a3a'),T('#d8c080'),T('#888888'),T('#f4f4f4')]);
// die shapes
const n=s=>api.diePts(s,0,0,7).length;
ok(n(4)===3&&n(6)===4&&n(8)===4&&n(10)===4&&n(12)===5&&n(20)===6,'die shapes: '+[4,6,8,10,12,20].map(n));
// roll boxes use them
G().units=G().units.filter(u=>u.def==='castle'||u.owner===9);
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},400);
