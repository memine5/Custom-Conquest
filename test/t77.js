// Saved games and exported text remember the room code and who sat in which kingdom; old ones still load.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const enc=(api)=>new Promise(r=>api.exportGame((t,e)=>r({t,e})));
const dec=(api,t)=>new Promise(r=>api.decodeGame(t,(d,e)=>r({d,e})));
setTimeout(async()=>{try{
const D=()=>w.RealmDebug(),N=D().NET,api=D().api;
N.code='abcde';N.known=[null,{n:'Hostess',tok:null},{n:'Sam',tok:'secret-ticket'},null,null];
// 1. the export has the room code and names, but no tickets
const x=await enc(api);ok(!x.e&&/^CCQ[1J]:/.test(x.t),'export works');
const d=(await dec(api,x.t)).d;
ok(d.room==='abcde','export carries the room code ('+d.room+')');
ok(d.known&&d.known[2]&&d.known[2].n==='Sam','export carries who sat in kingdom 2 ('+JSON.stringify(d.known)+')');
ok(!/secret-ticket/.test(JSON.stringify(d)),'export does NOT carry anyone\'s rejoin ticket');
// 2. importing restores them (as a solo game: ready to be hosted online)
N.code='';N.known=[];N.savedRoom=null;N.name='Hostess';
ok(api.importGame(d)==='','import works');
ok(N.savedRoom==='abcde','import remembers the old room code for hosting');
ok(N.known[2]&&N.known[2].n==='Sam'&&!N.known[2].tok,'import restores the name of kingdom 2 (no ticket)');
ok(N.known[1]&&N.known[1].n==='Hostess','kingdom 1 is the current host');
// 3. an older export (no room/known, only the old seat list) still loads, names come from the seat list
const old=JSON.parse(JSON.stringify(d));delete old.room;delete old.known;old.seats=[null,{n:'Hostess',host:true},{n:'Ravi'},null,null];
N.known=[];N.savedRoom='stale';
ok(api.importGame(old)==='','an older export without room/known still loads');
ok(N.savedRoom===null,'no room code in an old export -> none remembered');
ok(N.known[2]&&N.known[2].n==='Ravi','names are taken from the old seat list ('+JSON.stringify(N.known[2])+')');
// 4. a very old export with nothing about players
const older=JSON.parse(JSON.stringify(old));delete older.seats;
ok(api.importGame(older)==='','an export with no player info still loads');
ok(N.known.filter(k=>k).length===1,'only the host is known then');
// 5. the browser save has them too
N.code='zzzzz';N.known=[null,{n:'Hostess',tok:null},{n:'Kim',tok:'tk'}];
D().perform({a:'ready',as:1});
const sv=JSON.parse(w.localStorage.getItem('realm-map20')||'null');
ok(sv&&sv.room==='zzzzz'&&sv.known&&sv.known[2].n==='Kim','the browser save has the room code and seat names '+(sv?JSON.stringify({room:sv.room,k2:sv.known&&sv.known[2]}):'no save'));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},500);
