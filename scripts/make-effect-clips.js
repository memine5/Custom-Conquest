// Builds docs/effect-clips.html: every card of the polished decks loops its real map effect at each size it plays.
// The effect code is sliced from the game's own source files (929 kit, 942 tiers, the deck polish modules).
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const src=f=>fs.readFileSync(path.join(root,'src/js',f),'utf8');
const h=require(path.join(root,'test/lib')).html();
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new (require('jsdom').VirtualConsole)()}).window;
const DONE=['spark','sleet','smoke','stone','nature'];
setTimeout(()=>{
 const L=w.RealmSpark.LIB,P=w.RealmSparkPolish;
 const kit=src('929-fx-kit.js'),k0=kit.indexOf('var FXRUNES'),k1=kit.indexOf('function fxCardBurst');
 const tier=src('942-fx-tier.js'),t0=tier.indexOf('var FXTIERS'),t1=tier.indexOf('function fxShake');
 const mods=['944-spark-polish.js','949-smoke-polish.js','953-nature-polish.js'].map(src).join('\n').replace(/window\.RealmSparkPolish[^\n]*/,'').replace(/window\.RealmSmokePolish[^\n]*/,'').replace(/window\.RealmNaturePolish[^\n]*/,'');
 const fnSrc=(file,name)=>{const s=src(file),i=s.indexOf('function '+name+'(');const j=s.indexOf('\n}\n',i);return s.slice(i,j+3)};
 const fns=['spFlameSvg','sparkMark','sparkWallLine'].map(n=>fnSrc('917-spark-anims.js',n)).join('\n')+'\n'+fnSrc('929-fx-kit.js','bzTrail')+'\n'+fnSrc('925-nature-previews.js','natureNewBurst');
 const css020=fs.readFileSync(path.join(root,'src/css/020-turn-ui.css'),'utf8').split('\n').filter(l=>/sp-fl|sp-em|sl-eye|sl-tip|sleye|sltip|spflick|spember|bztok|bzshake|bzglow|prefers-reduced-motion:reduce\)\{\.sp-fl|\.bztok\{animation:none/.test(l)).join('\n');
 const snd=['945-sound-kit.js','946-spark-sound.js','948-salt-sound.js','950-smoke-sound.js','952-stone-sound.js','954-nature-sound.js'].map(src).join('\n').replace(/^window\.RealmSound.*$/m,'');
 const salt=src('938-salt-fx.js'),sa=salt.slice(0,salt.indexOf('/* ---------- the evolution queue')),theme=src('939-salt-theme.js').replace(/^window\.RealmSaltTheme.*$/m,''),pol=src('947-salt-polish.js').replace(/^window\.RealmSaltPolish.*$/m,'');
 const runes=src('921-sleet-anims.js').split('\n').slice(3,7).join('\n');
 const st520=src('520-stone-deck.js'),sh=st520.slice(st520.indexOf('/* --- Stone visuals --- */'),st520.indexOf('function stoneSpecial(')).replace(/^DRAWDUR\.stone.*$/m,'').replace(/^DFX\.stone.*$/m,''),sb=src('935-stone-build-fx.js'),sbh=sb.slice(0,sb.indexOf('/* the map effects of the four builds')),sp=src('951-stone-polish.js'),sph=sp.slice(0,sp.indexOf('/*WRAP*/'));
 const sfn=(f,n)=>fnSrc(f,n);
 const sext=[['510-stars-deck.js','sAn'],['510-stars-deck.js','sStarP'],['510-stars-deck.js','sStar'],['510-stars-deck.js','sTwinkle'],['510-stars-deck.js','sPulse'],['380-greed-deck-r2.js','gCoin'],['510-stars-deck.js','sRm'],['510-stars-deck.js','sLine'],['510-stars-deck.js','magicCircle'],['440-lasting-effects.js','bannerG'],['440-lasting-effects.js','emojiBadge'],['420-nature-misc-r3.js','cardG'],['420-nature-misc-r3.js','flyArc'],['380-greed-deck-r2.js','coinFlight'],['430-momentum-fate-plague-fx.js','eyeFx']].map(a=>sfn(a[0],a[1])).join('\n');
 const stone='var STONEC="#e67e22";\n'+sext+'\n'+sh+'\n'+sbh+'\n'+sph;
 const code=snd+'\n'+runes+'\n'+kit.slice(k0,k1)+'\n'+tier.slice(t0,t1)+'\n'+mods+'\n'+sa+'\n'+theme+'\n'+pol+'\n'+fns+'\n'+stone;
 const cards=L.cards.filter(c=>DONE.includes(c.deck)).map(c=>({id:c.id,deck:c.deck,name:c.name,phase:c.phase,text:c.text,plays:c.id==='sleet-abyssal-ascension'?[3]:P.plays(c.id),
   note:{1:'',2:'',3:''}}));
 if(DONE.includes('stone'))[['fort','Build: Fortification','A Fortification stands on an allied space.'],['wall','Build: Rampart','A wall runs along the borders of the picked space.'],['shield','Build: Bulwark Dome','A dome covers the picked space.'],['pontoon','Build: Causeway','A Causeway links the shores.']].forEach(a=>cards.push({id:'stone-build-'+a[0],deck:'stone',name:a[1],phase:'Recruit',text:a[2]+' Costs 10g with Master Builder.',plays:[2],note:{1:'',2:'',3:''}}));
 const decks=L.decks.filter(d=>DONE.includes(d.id)).map(d=>({id:d.id,name:d.name}));
 const NOTES={'sleet-tentacle-snare':'when the trap is triggered','sleet-iceberg':'when the trap is triggered','sleet-sea-monster':'when the trap is triggered','spark-ember-trap':'when the trap is triggered','spark-volcanic-fumes':'when the trap is triggered','smoke-watching-eyes':'when the trap is triggered','nature-sinkhole':'when the trap is triggered','nature-brambles':'when the trap is triggered','nature-ambush':'when the trap is triggered','nature-hunted':'when the trap is triggered','spark-blaze-of-glory':'when played; the explosion comes at the start of Combat'};
 cards.forEach(c=>{c.cond=NOTES[c.id]||''});
 let t=fs.readFileSync(path.join(__dirname,'effect-clips.tpl.html'),'utf8');
 t=t.replace('/*CARDS*/[]',()=>JSON.stringify(cards).replace(/</g,'\\u003c')).replace('/*DECKS*/[]',()=>JSON.stringify(decks)).replace('/*CSS*/',()=>css020).replace('/*CODE*/',()=>code.replace(/<\/script>/g,'<\\/script>'));
 fs.writeFileSync(path.join(root,'docs/effect-clips.html'),t);
 console.log('docs/effect-clips.html',cards.length,'cards');process.exit(0);
},400);
