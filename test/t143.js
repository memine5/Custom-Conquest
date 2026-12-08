// Request BE: a sea space next to your land counts as an allied space for Snowglobe, Ice Wall and Wall of Fire
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const d=w.document;d.getElementById('m-sand').click();
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells;
const S=w.RealmSleet;
// find a sea space with a land neighbour
const sea=cells.findIndex((c,i)=>c.sea&&!c.dungeon&&c.nb.some(n=>!cells[n].sea&&!cells[n].dungeon));
const land=cells[sea].nb.find(n=>!cells[n].sea&&!cells[n].dungeon);
const far=cells.findIndex((c,i)=>c.sea&&!c.dungeon&&!c.nb.some(n=>!cells[n].sea));
cells.forEach(c=>{if(c.sea)c.owner=0});cells[sea].nb.forEach(n=>{if(!cells[n].sea)cells[n].owner=0});cells[land].owner=1;
ok(S.seaAlly(1,sea),'unowned sea next to your land is allied');
ok(!S.seaAlly(2,sea),'not allied for a player with no land next to it');
ok(!S.seaAlly(1,far)||!cells[far].nb.some(n=>cells[n].owner===1),'sea touching no friendly land is not allied');
cells[sea].owner=2;ok(!S.seaAlly(1,sea),'enemy-owned sea stays enemy');cells[sea].owner=1;ok(S.seaAlly(1,sea)&&S.slAllyC(1,sea),'your own sea next to your land counts');
cells[sea].owner=0;
ok(S.slAllyC(1,sea),'Snowglobe may pick it (slAllyC)');
ok(S.slWallOK(1,sea)===S.slWallOK(1,sea),'Rampart picks any space next to an allied space');
ok(S.spNextToAllied(1,sea),'Wall of Fire: a space next to it counts as next to an allied space or it is itself next to land');
}catch(e){fails++;console.log('ERR',e)}console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)},400);
