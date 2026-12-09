// Request U: Sleet card effects (map burst + Codex preview clips for the Sleet cards).
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
(async()=>{const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;await new Promise(r=>setTimeout(r,150));
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
w.document.getElementById('m-sand').click();const F=w.RealmSleetFx2;
let n=0;w.Element.prototype.animate=function(){n++;return {cancel(){},finished:Promise.resolve()}};
const ids=['abyssal-aid','deep-ones-landing','rime-of-r-lyeh','ice-wall','tsunami','tentacle-snare','frozen-gaze','whispering-blizzard','snowglobe','iceberg','shatter','defrost','gift-of-the-deep','trawl','spreading-madness'];
ok(ids.every(i=>F.PREVS['sleet-'+i]&&F.PREVS['sleet-'+i].cap2&&F.PREVS['sleet-'+i].run),'all 14 Sleet cards have a preview with a caption');
const NS='http://www.w3.org/2000/svg';
for(const i of ids){const P=F.PREVS['sleet-'+i];const svg=w.document.createElementNS(NS,'svg'),fx=w.document.createElementNS(NS,'g'),toks=w.document.createElementNS(NS,'g');svg.appendChild(fx);svg.appendChild(toks);w.document.body.appendChild(svg);
const S={svg,fx,toks,tok:{},tmp:[]};const C={A:[42,60],B:[110,60],C:[178,60]};
Object.keys(P.toks||{}).forEach(k=>{S.tok[k]=P.toks[k].map((t,j)=>F.pvTok(S,C[k][0]+(j?16:0),C[k][1]+4,t[0],t[1],'#4a7dff'))});
const before=n;let T=0,err=null;try{T=P.run(S)}catch(e){err=e.message}
ok(!err&&T>=2000&&n>before,'sleet-'+i+' runs, animates and returns '+T+(err?' '+err:''))}
const gg=w.document.createElementNS(NS,'g');w.document.body.appendChild(gg);let k=0;F.sleetMapBurst(gg,50,50,()=>{k++});ok(k>=10&&gg.querySelectorAll('ellipse').length>=6,'map burst animates ring, eyes and tentacles ('+k+')');
ok(errs.length===0,'no page errors '+errs.join('|'));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
