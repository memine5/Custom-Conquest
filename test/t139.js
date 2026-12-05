// Request AU: the round menu always lists every human side; Retreat/Reinforce are greyed out when impossible; retreat needs no move left.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{try{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
w.document.getElementById('m-sand').click();const D=w.RealmDebug(),C=D.cells,P=D.perform,G=()=>w.RealmDebug().G,PH=w.RealmSim().PH;
const land=n=>!C[n].sea&&!C[n].dungeon;const empty=n=>!G().units.some(u=>u.at===n)&&!C[n].cap;
const spawn=(d,o,n,at)=>P({a:'sbspawn',def:d,o,n,at,as:o});
const g=G();g.units=g.units.filter(u=>u.def==='castle'||u.owner===9);g.battles=[];
const X=C.findIndex((c,i)=>land(i)&&empty(i)&&c.nb.filter(n=>land(n)&&empty(n)).length>=1);
C[X].nb.forEach(n=>{if(land(n)&&empty(n)){C[n].owner=0;C[n].own2=0}});spawn('foot',1,2,X);spawn('foot',2,2,X);
const us=G().units.filter(u=>u.at===X&&u.owner===1);us.forEach(u=>u.left=0);
const b={at:X,att:{1:1},round:1,log:[],done:false,sides:[1,2],remote:{},assist:{}};G().battles=[b];
G().turn=1;G().ph=PH.indexOf('Combat');G().cs='strike';G().csT=1;
const api=w.RealmIllusion();
ok(api.retreatOptions(b,1).length>0,'units with no move left can still retreat');
const dummy={at:X,att:{},round:1,log:[],done:false,sides:[1,3],remote:{},assist:{}};
spawn('castle',3,1,X);
ok(api.retreatOptions(dummy,3).length===0,'a base move of 0 cannot retreat');
// both seats are listed for the round menu even when only one can choose
const need=api.rwNeed(b);
ok(need.indexOf(1)>=0&&need.indexOf(2)>=0,'both sides get the round menu ('+need+')');
// buttons exist and are greyed out when impossible
const row=w.document.createElement('div');api.rwSideBtns(row,dummy,3,true);
const bt=[...row.querySelectorAll('button')];
ok(bt.length===2&&bt.every(x=>x.disabled&&x.title),'Retreat and Reinforce are greyed out with a reason');
const row2=w.document.createElement('div');api.rwSideBtns(row2,b,1,true);
ok([...row2.querySelectorAll('button')][0].disabled===false,'Retreat is enabled when a safe space exists');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
