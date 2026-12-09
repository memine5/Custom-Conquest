// Units in a space with enemy units (a declared battle) cannot move away during the Move phase.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,A=(s,it)=>D().applyIntent(s,it),cells=D().cells;
const add=(def,a,o)=>{const u={id:G().nid++,def,owner:o,at:a,hp:def==='foot'?1:3,left:3};G().units.push(u);return u};
const clear=()=>{G().units=G().units.filter(u=>u.def==='castle'||u.owner===9)};
const land=n=>!cells[n].sea&&!cells[n].dungeon;
// three land spaces in a row X - Y - Z, nothing on them
let X=-1,Y=-1,Z=-1;
cells.forEach((c,x)=>{if(X>=0||!land(x)||G().units.some(u=>u.at===x))return;c.nb.forEach(y=>{if(X>=0||!land(y)||G().units.some(u=>u.at===y))return;cells[y].nb.forEach(z=>{if(X>=0||z===x||cells[x].nb.includes(z)||!land(z)||G().units.some(u=>u.at===z))return;X=x;Y=y;Z=z})})});
ok(X>=0,'found three land spaces '+[X,Y,Z]);
clear();G().ph=2;
const a=add('fighter',X,1),b=add('fighter',Y,2),b2=add('foot',Y,2);
let e=A(1,{a:'move',ids:{[a.id]:true},to:Y});
ok(e===''&&a.at===Y,'attacker moves into the enemy space '+e);
// the defenders are now in a declared battle: they cannot leave
e=A(2,{a:'move',ids:{[b.id]:true},to:Z});
ok(e!==''&&b.at===Y,'defender cannot walk out of the battle: "'+e+'"');
ok(/battle/i.test(e),'refusal explains why');
e=A(2,{a:'move',ids:{[b2.id]:true},to:Z});
ok(e!==''&&b2.at===Y,'second defender cannot leave either');
// the attacker is locked in too
a.left=3;
e=A(1,{a:'move',ids:{[a.id]:true},to:Z});
ok(e!==''&&a.at===Y,'attacker cannot move on once the battle is declared');
// a unit that is not in a battle still moves freely
clear();const c=add('fighter',X,1);e=A(1,{a:'move',ids:{[c.id]:true},to:Y});ok(e===''&&c.at===Y,'unit with no enemy in its space moves normally '+e);
// Clean break lets a group disengage
clear();const d=add('fighter',X,1),f=add('fighter',X,2);d.st={Slippery:{u:G().turn}};e=A(1,{a:'move',ids:{[d.id]:true},to:Y});ok(e===''&&d.at===Y,'Clean break unit can leave a shared space '+e);
// sandbox free-play keeps full freedom for testing
clear();G().sandbox=true;G().sbph=0;const g=add('fighter',X,1),i=add('fighter',X,2);e=A(1,{a:'move',ids:{[g.id]:true},to:Y});ok(e===''&&g.at===Y,'sandbox free mode can still move out '+e);
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
