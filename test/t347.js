// Request KT: every Event card, every deck and Treasure has its high quality sound with a measured loudness, and the recordings they need are in the page
const {JSDOM}=require('jsdom');
const w=new JSDOM(require('./lib').html(process.argv[2]),{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{console.log(c?'ok':'FAIL',m);if(!c)fails++};
setTimeout(()=>{try{
const K=w.RealmSoundKit(),D=K.SDECK,lib=w.RealmCards.get();
const cards=(lib.cards||[]).filter(c=>!c.kind&&D[c.deck]),decks=(lib.decks||[]).filter(d=>!d.kind&&!/^(none|chaos)$/.test(d.id));
ok(cards.length>=270,'cards '+cards.length);
const no=cards.filter(c=>!D[c.deck].cards[c.id]).map(c=>c.id);ok(!no.length,'every card has a sound '+no);
const nd=decks.filter(d=>!D[d.id]||!D[d.id].draw||!D[d.id].disc||!D[d.id].pick).map(d=>d.id);ok(decks.length===19&&!nd.length,'every deck: draw, discard, picked '+decks.length+' '+nd);ok(D.treasure.draw&&D.treasure.disc,'Treasure too');
const g=[],c=[];let n=0;for(const d in D)for(const k of [...Object.keys(D[d].cards),'draw','disc','pick']){for(let v=0;v<4;v++){const E0=D[d].cards[k]||D[d][k];if(!E0||(v&&!E0['v'+v]))continue;const E=K.sdEntry(d,k,v);n++;if(!K.SDGAIN[d+'/'+k+(v||'')])g.push(d+'/'+k+v);K.sdNeeds(E).forEach(x=>{if(!K.CLIPS[x])c.push(k+':'+x)});if(!(E.h>=0&&E.h<5))c.push(k+' has no hit')}}
ok(n>400&&!g.length,n+' sounds, all measured (scripts/make-sound-gains.js) '+g.slice(0,5));ok(!c.length,'all recordings are there '+c.slice(0,5));
// without sound in the browser nothing breaks and today's sound is used
ok(!w.RealmHQ.can()&&w.RealmHQ.play('spark','draw',0,{})===null&&!w.RealmHQ.pick('spark'),'no sound engine: the caller plays the sound of before');
}catch(e){fails++;console.log('FAIL',e.stack)}console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)},900);
