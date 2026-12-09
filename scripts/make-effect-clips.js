// Builds docs/effect-clips.html: every card of the polished decks loops its real map effect at each size it plays.
// The effect code is sliced from the game's own source files (929 kit, 942 tiers, the deck polish modules).
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const src=f=>fs.readFileSync(path.join(root,'src/js',f),'utf8');
const h=require(path.join(root,'test/lib')).html();
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new (require('jsdom').VirtualConsole)()}).window;
const DONE=['spark'];
setTimeout(()=>{
 const L=w.RealmSpark.LIB,P=w.RealmSparkPolish;
 const kit=src('929-fx-kit.js'),k0=kit.indexOf('var FXRUNES'),k1=kit.indexOf('function fxCardBurst');
 const tier=src('942-fx-tier.js'),t0=tier.indexOf('var FXTIERS'),t1=tier.indexOf('function fxShake');
 const mods=['944-spark-polish.js'].map(src).join('\n').replace(/window\.RealmSparkPolish[^\n]*/,'');
 const fnSrc=(file,name)=>{const s=src(file),i=s.indexOf('function '+name+'(');const j=s.indexOf('\n}\n',i);return s.slice(i,j+3)};
 const fns=['spFlameSvg','sparkMark','sparkWallLine'].map(n=>fnSrc('917-spark-anims.js',n)).join('\n')+'\n'+fnSrc('929-fx-kit.js','bzTrail');
 const css020=fs.readFileSync(path.join(root,'src/css/020-turn-ui.css'),'utf8').split('\n').filter(l=>/sp-fl|sp-em|spflick|spember|bztok|bzshake|bzglow|prefers-reduced-motion:reduce\)\{\.sp-fl|\.bztok\{animation:none/.test(l)).join('\n');
 const snd=['945-sound-kit.js','946-spark-sound.js'].map(src).join('\n').replace(/^window\.RealmSound.*$/m,'');
 const code=snd+'\n'+kit.slice(k0,k1)+'\n'+tier.slice(t0,t1)+'\n'+mods+'\n'+fns;
 const cards=L.cards.filter(c=>DONE.includes(c.deck)).map(c=>({id:c.id,deck:c.deck,name:c.name,phase:c.phase,text:c.text,plays:P.plays(c.id),
   note:{1:'',2:'',3:''}}));
 const decks=L.decks.filter(d=>DONE.includes(d.id)).map(d=>({id:d.id,name:d.name}));
 const NOTES={'spark-ember-trap':'when the trap is triggered','spark-volcanic-fumes':'when the trap is triggered','spark-blaze-of-glory':'when played; the explosion comes at the start of Combat'};
 cards.forEach(c=>{c.cond=NOTES[c.id]||''});
 let t=fs.readFileSync(path.join(__dirname,'effect-clips.tpl.html'),'utf8');
 t=t.replace('/*CARDS*/[]',()=>JSON.stringify(cards).replace(/</g,'\\u003c')).replace('/*DECKS*/[]',()=>JSON.stringify(decks)).replace('/*CSS*/',()=>css020).replace('/*CODE*/',()=>code.replace(/<\/script>/g,'<\\/script>'));
 fs.writeFileSync(path.join(root,'docs/effect-clips.html'),t);
 console.log('docs/effect-clips.html',cards.length,'cards');process.exit(0);
},400);
