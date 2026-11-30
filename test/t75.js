// The menu must keep working even when the browser holds a saved game / card library the new version can't read.
const {JSDOM}=require('jsdom');
const html=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
function load(store){return new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,
  beforeParse(win){for(const k in store)win.localStorage.setItem(k,store[k]);win.__errs=[];win.addEventListener('error',e=>win.__errs.push(e.message))}}).window}
const cases=[
 ['clean browser',{}],
 ['stale saved game (units from an older version)',{'realm-map20':JSON.stringify({s:1234,o:[],g:{units:[{id:1,def:'nope',owner:1,at:99999}],turn:2,ph:2}})}],
 ['unreadable card library',{'realm-cards2':'{"decks":5,"cards":"x"}'}],
 ['garbage saved data',{'realm-map20':'not json{','realm-cards2':'}{','realm-modes':'[[['}],
];
let pending=cases.length;
for(const [name,store] of cases){
  const w=load(store);
  setTimeout(()=>{try{
    const d=w.document,menu=d.getElementById('menu'),loc=d.getElementById('m-local');
    ok(!!menu&&!menu.hidden,name+': menu is showing');
    if(loc){loc.click()}
    setTimeout(()=>{
      const m2=d.getElementById('menu');
      ok(m2.hidden===true,name+': the "Local game" button works (menu closes)');
      pending--;if(!pending){console.log('fails',fails);process.exit(fails?1:0)}
    },300);
  }catch(e){fails++;console.log('ERR',name,e.stack);pending--;if(!pending){console.log('fails',fails);process.exit(1)}}},600);
}
