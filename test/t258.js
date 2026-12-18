// Request HN: Oath draw (card floats down a beam of light) and discard (ribbon of Faith to the Faith bar).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await sleep(200);
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
const O=w.RealmOathFx;
ok(O&&typeof O.oathDrawFx==='function'&&typeof O.oathDisc==='function'&&O.OATHKF.length>=4,'Oath animation module is loaded');
ok(O.OATHKF[0].opacity===0&&O.OATHKF[O.OATHKF.length-1].transform==='none','the card starts hidden above and ends in place');
function dl(){const L=w.document.createElement('div');L.className='dfx';w.document.body.appendChild(L);const c=w.document.createElement('div');L.appendChild(c);return [L,c]}
const calls=[];const A2=(e,kf,o)=>{calls.push({e,kf,o});return {cancel(){}}},E2=(cl,css)=>{const e=w.document.createElement('i');e.className=cl;e.style.cssText=css;calls.L.appendChild(e);return e};
{const [L,c]=dl();calls.L=L;const T=O.oathDisc(c,L,130,150,A2,E2);ok(T===1500,'discard lasts 1500 ms (no bar)');ok(L.querySelectorAll('i').length>=9,'the ribbon dots are built')}
{const ob=w.document.createElement('div');ob.id='oathbar';w.document.body.appendChild(ob);
 ob.getBoundingClientRect=()=>({left:600,top:500,width:200,height:20,right:800,bottom:520});
 const [L,c]=dl();L.getBoundingClientRect=()=>({left:100,top:100,width:130,height:150,right:230,bottom:250});calls.length=0;calls.L=L;
 O.oathDisc(c,L,130,150,A2,E2);
 const fl=calls.filter(x=>Array.isArray(x.kf)&&x.kf.length>=5);
 ok(fl.length>=9&&/translate/.test(String(fl[0].kf[fl[0].kf.length-1].transform)),'the ribbon flies to the Faith bar');
}
{const [L]=dl();let n=0;const old=w.Element.prototype.animate;w.Element.prototype.animate=function(){n++;return {cancel(){}}};
 try{O.oathDrawFx(L,130,150,2100)}catch(e){errs.push(e.message)}w.Element.prototype.animate=old;ok(n>=10&&L.children.length>=10,'the beam and its motes are drawn ('+n+')')}
ok(errs.length===0,'no script errors '+errs.join('|'));
console.log(fails?'FAILS '+fails:'ALL OK');process.exit(fails?1:0)})();
