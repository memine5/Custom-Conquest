// Wording sweep: keyword/unit ability texts, Treasure texts and lobby setting descriptions follow docs/WORDING.md.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const BAN=/\b(friendly|opponents?|lvl ?\d|hp\b|hit points|move score|territor\w*|attach\w*|events? cards?\b|for one turn|until the end of the (turn|round))/;
const texts=[];
const R=w.RealmRoster();
R.forEach(u=>(u.kw||[]).forEach(k=>{if(k&&k.d)texts.push(['unit '+u.id+' '+k.n,k.d])}));
const KW=w.RealmKW;const kwl=typeof KW==='function'?KW():KW;
(kwl||[]).forEach(k=>{if(k&&k[1])texts.push(['keyword '+k[0],k[1]])});
ok(texts.length>40,'keyword and unit ability texts found: '+texts.length);
const bad=(re,why,list)=>{const l=list.filter(t=>re.test(t[1])).map(t=>t[0]+': '+t[1].slice(0,60));ok(!l.length,why+(l.length?' -> '+l.slice(0,4).join(' | '):''))};
bad(/[^.)]$/,'keyword and ability texts end with a full stop',texts);
bad(BAN,'no banned terms in keyword and ability texts',texts);
const tr=w.RealmIllusion().TDEF||[];
const tt=tr.map(c=>['treasure '+c.k,c.t]);
ok(tt.length>20,'Treasure texts found: '+tt.length);
bad(/[^.]$/,'Treasure texts end with a full stop',tt);
bad(BAN,'no banned terms in Treasure texts',tt);
const I=w.RealmIllusion();
const st=[].concat(I.LSET.map(o=>['modifier '+o.k,o.d]),I.WSET.map(o=>['win '+o.k,o.d]),I.CUSET.map(o=>['catch-up '+o.k,o.d]));
ok(st.length>=15,'lobby and rules settings found: '+st.length);
bad(/[^.]$/,'setting descriptions end with a full stop',st);
bad(BAN,'no banned terms in setting descriptions',st);
const gl=I.GTERMS.map(g=>['glossary '+g[0],g[1]]);
ok(gl.length>20,'Glossary entries found: '+gl.length);
bad(/[^.]$/,'Glossary entries end with a full stop',gl);
bad(BAN,'no banned terms in Glossary entries',gl);
bad(BAN,'no banned terms in the short definitions',I.BDEFS.map(g=>['term '+g[0],g[1]]));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
