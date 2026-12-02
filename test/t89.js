// Short card wording, Surprise badge, bold-only glossary words.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(async()=>{try{
const d=w.document;const D=w.RealmDebug(),api=D.api;api.showScreen('game');
const lib=w.RealmCards.get();const CS=api.cardShort();const ids=Object.keys(CS);
ok(ids.length===30,'30 cards have a short version: '+ids.length);
const long=ids.filter(id=>CS[id].length>105);
ok(!long.length,'every short version is 105 characters or less '+long);
const missing=ids.filter(id=>!lib.cards.some(c=>c.id===id));ok(!missing.length,'every id is a real card '+missing);
const shorter=ids.filter(id=>{const c=lib.cards.find(c=>c.id===id);return CS[id].length>=c.text.length});ok(!shorter.length,'each short text is shorter than the full one '+shorter);
// the blurb helper: unedited -> short; edited -> as written
const c=lib.cards.find(c=>c.id==='illusion-stunt-double');
ok(api.cardBlurb('illusion-stunt-double',c.text)===CS['illusion-stunt-double'],'an unedited card shows the short wording');
ok(api.cardBlurb('illusion-stunt-double','my own words that are rather long and I wrote them myself ok')==='my own words that are rather long and I wrote them myself ok','an edited text is shown as written');
// surprise badge
const sc=id=>api.cardSeals(id,'lib').join();
const surprise=['stone-unyielding','fate-counterspell','stars-counterspell','nature-sinkhole','nature-brambles','nature-ambush','undead-noxious-gas','undead-rot'];
ok(surprise.every(id=>/surprise/.test(sc(id))),'Surprise is on the counterspells, Unyielding and all traps: '+surprise.map(sc).join(' | '));
ok(surprise.every(id=>!/secret/.test(sc(id))),'those cards no longer say Secret');
ok(['illusion-stunt-double','illusion-sleight-of-hand','momentum-bullet-time'].every(id=>/secret/.test(sc(id))&&!/surprise/.test(sc(id))),'Stunt Double, Sleight of Hand, Bullet Time stay Secret');
ok(/reaction/.test(sc('stars-counterspell'))&&/trap/.test(sc('nature-sinkhole')),'Reaction and Trap seals are kept');
const un=lib.cards.find(c=>c.id==='stone-unyielding').text, sk=lib.cards.find(c=>c.id==='nature-sinkhole').text;
ok(!/only revealed/.test(un)&&!/hidden trap/.test(sk),'the "revealed" / "hidden trap" wording is gone from the built-in text: '+un.slice(-40)+' / '+sk.slice(0,30));
// bold-only glossary word: same font size as its sentence
const dv=d.createElement('div');dv.className='hcard';dv.innerHTML='<b>Title</b>';const sp=d.createElement('span');sp.className='ht';sp.textContent='Gives a unit Flying for the turn.';dv.appendChild(sp);d.body.appendChild(dv);
await new Promise(r=>setTimeout(r,200));
const g=sp.querySelector('b.gterm');ok(!!g,'glossary word wrapped');
const cs=getComputedStyle=>0;
const fs=e=>w.getComputedStyle(e).fontSize,ff=e=>w.getComputedStyle(e).fontFamily;
ok(g&&fs(g)===fs(sp)&&ff(g)===ff(sp),'glossary word has the same size and font as its sentence: '+(g&&fs(g)+' vs '+fs(sp)));
ok(g&&/700|bold/.test(w.getComputedStyle(g).fontWeight),'and is bold: '+(g&&w.getComputedStyle(g).fontWeight));
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},2500);
