// Clicking a unit stack: left = whole stack, right = one (then one more each time), Shift = half, Shift+right = all but one.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug(),G=()=>D().G,cells=D().cells;
G().units=G().units.filter(u=>u.owner===9||u.def==='castle');G().ph=2;
const at=cells.findIndex((c,i)=>!c.sea&&!c.dungeon&&!G().units.some(u=>u.at===i));
const mk=n=>{for(let i=0;i<n;i++)G().units.push({id:G().nid++,def:'foot',owner:1,at,hp:1,left:3})};
const stack=()=>G().units.filter(u=>u.at===at&&u.owner===1&&u.def==='foot').map(u=>u.id);
const sel=()=>D().api.moveSelIds().filter(i=>stack().includes(i)).length;
const fire=(type,o)=>{w.RealmSim().render();const t=w.document.querySelector('[data-tok="'+at+'|1|foot"]');if(!t)throw new Error('no token');t.dispatchEvent(new w.MouseEvent(type,Object.assign({bubbles:true,cancelable:true},o||{})))};
const L=()=>fire('click'),R=sh=>fire('contextmenu',{button:2,shiftKey:!!sh}),SL=()=>fire('click',{shiftKey:true});
for(const N of [10,7]){
  G().units=G().units.filter(u=>!(u.at===at&&u.def==='foot'));mk(N);D().api.moveSelIds().length&&0;
  // fresh selection state
  L();if(sel()!==0)L();   // whole stack on then off
  L();ok(sel()===N,N+': left click selects the whole stack ('+sel()+')');
  L();ok(sel()===0,N+': left click again clears it');
  R();ok(sel()===1,N+': right click selects one ('+sel()+')');
  R();ok(sel()===2,N+': right click again adds one more ('+sel()+')');
  R();ok(sel()===3,N+': and again ('+sel()+')');
  L();L();   // reset: toggles to all then none
  if(sel()!==0)L();
  SL();ok(sel()===Math.ceil(N/2),N+': Shift+click selects half, rounded up ('+sel()+')');
  SL();ok(sel()===0,N+': Shift+click again clears it');
  R(true);ok(sel()===N-1,N+': Shift+right click selects all but one ('+sel()+')');
  R(true);ok(sel()===0,N+': Shift+right click again clears it');
}
// a single unit: right click selects it, Shift+right keeps at least one
G().units=G().units.filter(u=>!(u.at===at&&u.def==='foot'));mk(1);R(true);ok(sel()===1,'a stack of 1: Shift+right still selects that one');
// the browser menu is suppressed on a token
w.RealmSim().render();const t=w.document.querySelector('[data-tok="'+at+'|1|foot"]');const ev=new w.MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2});t.dispatchEvent(ev);ok(ev.defaultPrevented,'the browser right-click menu is switched off on unit tokens');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},400);
