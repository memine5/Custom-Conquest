// Map edge: the dark border sits under tokens/effects; dice boxes near the edge are kept inside the map.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const D=()=>w.RealmDebug();const d=w.document;
const svg=d.getElementById('map');const kids=[...svg.children];
const idx=f=>kids.findIndex(f);
const fr=idx(c=>c.classList&&c.classList.contains('maframe')),pf=idx(c=>c.id==='pfx'),tk=idx(c=>c.querySelector&&c.querySelector('[data-tok]'));
ok(fr>=0&&tk>=0,'frame and token layer exist ('+fr+','+tk+')');
ok(fr<tk,'border is drawn under the tokens');
ok(pf<0||fr<pf,'border is drawn under the effects layer');
// force a re-render and check again (frame must not climb back on top)
D().perform&&D().api;w.dispatchEvent(new w.Event('resize'));
const kids2=[...svg.children];const fr2=kids2.findIndex(c=>c.classList&&c.classList.contains('maframe')),tk2=kids2.findIndex(c=>c.querySelector&&c.querySelector('[data-tok]'));
ok(fr2<tk2,'still under the tokens after redraw');
// dice boxes
const B=D().api.rollBoxPos;const MAI=12,H=640,W=1000;
const inMap=(p,rows)=>{const lo=MAI,hi=H-MAI;const y2=p.y+p.dir*(rows-1)*15;return Math.min(p.y,y2)-8>=lo&&Math.max(p.y,y2)+4<=hi&&p.x>=MAI&&p.x<=W-MAI};
let p=B(500,300,-1,5);ok(p.dir===-1&&p.y===261&&inMap(p,5),'middle of the map: unchanged (above the token)');
p=B(500,300,1,3);ok(p.dir===1&&p.y===320,'middle of the map: below stays below');
p=B(500,30,-1,3);ok(p.dir===1&&inMap(p,3),'near the top edge: boxes move below the token '+JSON.stringify(p));
p=B(500,620,1,3);ok(p.dir===-1&&inMap(p,3),'near the bottom edge: boxes move above the token '+JSON.stringify(p));
p=B(3,300,-1,3);ok(p.x>=MAI+10,'near the left edge: boxes pulled inside '+p.x);
p=B(998,300,-1,3);ok(p.x<=W-MAI-10,'near the right edge: boxes pulled inside '+p.x);
p=B(500,330,-1,5);ok(inMap(p,5),'tall stack in the middle still inside '+JSON.stringify(p));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log('fails',fails);process.exit(fails?1:0)},500);
