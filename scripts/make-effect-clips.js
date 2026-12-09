// Builds docs/effect-clips.html: every card of the polished decks loops its real map effect at each size it plays.
// The effect code is sliced from the game's own source files (929 kit, 942 tiers, the deck polish modules).
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const root=path.resolve(__dirname,'..');
const src=f=>fs.readFileSync(path.join(root,'src/js',f),'utf8');
const h=require(path.join(root,'test/lib')).html();
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,virtualConsole:new (require('jsdom').VirtualConsole)()}).window;
const DONE=['spark','sleet','smoke','stone','nature','stars','forge','illusion','fate','momentum','blood','greed','undead'];
setTimeout(()=>{
 const L=w.RealmSpark.LIB,P=w.RealmSparkPolish;
 const kit=src('929-fx-kit.js'),k0=kit.indexOf('var FXRUNES'),k1=kit.indexOf('function fxCardBurst');
 const tier=src('942-fx-tier.js'),t0=tier.indexOf('var FXTIERS'),t1=tier.indexOf('function fxShake');
 const mods=['944-spark-polish.js','949-smoke-polish.js','953-nature-polish.js'].map(src).join('\n').replace(/window\.RealmSparkPolish[^\n]*/,'').replace(/window\.RealmSmokePolish[^\n]*/,'').replace(/window\.RealmNaturePolish[^\n]*/,'');
 const fnSrc=(file,name)=>{const s=src(file),i=s.indexOf('function '+name+'(');const j=s.indexOf('\n}\n',i);return s.slice(i,j+3)};
 const fns=['spFlameSvg','sparkMark','sparkWallLine'].map(n=>fnSrc('917-spark-anims.js',n)).join('\n')+'\n'+fnSrc('929-fx-kit.js','bzTrail')+'\n'+fnSrc('925-nature-previews.js','natureNewBurst');
 const css020=fs.readFileSync(path.join(root,'src/css/020-turn-ui.css'),'utf8').split('\n').filter(l=>/sp-fl|sp-em|sl-eye|sl-tip|sleye|sltip|spflick|spember|bztok|bzshake|bzglow|prefers-reduced-motion:reduce\)\{\.sp-fl|\.bztok\{animation:none/.test(l)).join('\n');
 const snd=['945-sound-kit.js','946-spark-sound.js','948-salt-sound.js','950-smoke-sound.js','952-stone-sound.js','954-nature-sound.js','957-stars-sound.js','959-forge-sound.js','961-illusion-sound.js','963-fate-sound.js','965-momentum-sound.js','967-blood-sound.js','969-greed-sound.js','971-undead-sound.js'].map(src).join('\n').replace(/^window\.RealmSound.*$/m,'');
 const salt=src('938-salt-fx.js'),sa=salt.slice(0,salt.indexOf('/* ---------- the evolution queue')),theme=src('939-salt-theme.js').replace(/^window\.RealmSaltTheme.*$/m,''),pol=src('947-salt-polish.js').replace(/^window\.RealmSaltPolish.*$/m,'');
 const runes=src('921-sleet-anims.js').split('\n').slice(3,7).join('\n');
 const st520=src('520-stone-deck.js'),sh=st520.slice(st520.indexOf('/* --- Stone visuals --- */'),st520.indexOf('function stoneSpecial(')).replace(/^DRAWDUR\.stone.*$/m,'').replace(/^DFX\.stone.*$/m,''),sb=src('935-stone-build-fx.js'),sbh=sb.slice(0,sb.indexOf('/* the map effects of the four builds')),sp=src('951-stone-polish.js'),sph=sp.slice(0,sp.indexOf('/*WRAP*/'));
 const sfn=(f,n)=>fnSrc(f,n);
 const sext=[['510-stars-deck.js','sAn'],['510-stars-deck.js','sStarP'],['510-stars-deck.js','sStar'],['510-stars-deck.js','sTwinkle'],['510-stars-deck.js','sPulse'],['380-greed-deck-r2.js','gCoin'],['510-stars-deck.js','sRm'],['510-stars-deck.js','sLine'],['510-stars-deck.js','magicCircle'],['440-lasting-effects.js','bannerG'],['440-lasting-effects.js','emojiBadge'],['420-nature-misc-r3.js','cardG'],['420-nature-misc-r3.js','flyArc'],['380-greed-deck-r2.js','coinFlight'],['430-momentum-fate-plague-fx.js','eyeFx']].map(a=>sfn(a[0],a[1])).join('\n');
 const stone='var STONEC="#e67e22";\n'+sext+'\n'+sh+'\n'+sbh+'\n'+sph;
 /* Stars and Forge (request BW): their own helper blocks + the starSpecial/forgeSpecial functions, then the polish wrappers */
 const s510=src('510-stars-deck.js'),forge540=src('540-forge-deck.js');
 const starsH=s510.slice(s510.indexOf('var STARC ='),s510.indexOf('\n',s510.indexOf('var STARC ='))+1)+s510.slice(s510.indexOf('var SPK = '),s510.indexOf('/* --- lasting markers: constellation lines')).replace(/^DRAWDUR\.stars.*$/m,'');
 const forgeH=forge540.slice(forge540.indexOf('var FORGEC ='),forge540.indexOf('\n',forge540.indexOf('var FORGEC ='))+1)+forge540.slice(forge540.indexOf('var FO_PLATE'),forge540.indexOf('var FOSRC'))+forge540.slice(forge540.indexOf('var FOI = '),forge540.indexOf('/* lasting markers: equipment')).replace(/^DRAWDUR\.forge.*$/m,'');
 const olderPol=['956-stars-polish.js','958-forge-polish.js'].map(src).join('\n').replace(/^window\.Realm(Stars|Forge)Polish.*$/mg,'');
 const s550=src('550-illusion-deck.js'),illH=s550.slice(s550.indexOf('var ILLC ='),s550.indexOf('\n',s550.indexOf('var ILLC '))+1)+s550.slice(s550.indexOf('var ILV = '),s550.indexOf('/* lasting markers: your phantoms')).replace(/^DRAWDUR\.illusion.*$/m,'');
 const fateH=[['290-visual-polish-diff.js','glitchBurst'],['430-momentum-fate-plague-fx.js','eyeFx'],['430-momentum-fate-plague-fx.js','flipNum'],['460-map-anims-draw-style.js','rerollFx']].map(a=>fnSrc(a[0],a[1])).join('\n');
 const olderPol2=['960-illusion-polish.js','962-fate-polish.js'].map(src).join('\n').replace(/^window\.Realm(Illusion|Fate)Polish.*$/mg,'');
 const bl966=src('966-blood-polish.js'),momBld=src('964-momentum-polish.js').replace(/window\.RealmMomentumPolish[^\n]*/,'')+'\n'+bl966.slice(0,bl966.indexOf('(function () {\n  var m0 = mapFx;'))+'\n'+fnSrc('340-flavour-quotes.js','poolFx')+'\n'+fnSrc('340-flavour-quotes.js','blobPath')+'\n'+['968-greed-polish.js','970-undead-polish.js'].map(f=>{const t=src(f);return t.slice(0,t.indexOf('(function () {\n  var m0 = mapFx;'))}).join('\n')+'\nvar BPDL=780;\n'+fnSrc('530-blood-pentagrams.js','bloodPenta')+'\n'+[['380-greed-deck-r2.js','graphFx'],['380-greed-deck-r2.js','crateFx'],['380-greed-deck-r2.js','shakeAbove'],['390-greed-deck-r3.js','chestG'],['390-greed-deck-r3.js','chestFlight'],['350-card-effects-r2.js','zombieHands'],['430-momentum-fate-plague-fx.js','fliesFx'],['430-momentum-fate-plague-fx.js','coinDust'],['430-momentum-fate-plague-fx.js','skullBite'],['430-momentum-fate-plague-fx.js','cropsWither'],['430-momentum-fate-plague-fx.js','dustBits'],['430-momentum-fate-plague-fx.js','gasCloud']].map(a=>fnSrc(a[0],a[1])).join('\n')+'\nvar FXMOMPG=1;\n';
 const older=momBld+'\n'+starsH+'\n'+forgeH+'\n'+illH+'\n'+fateH+'\nfunction mfsSpecial(fx){if(typeof fatePic==="function")fatePic(fx)}\n'+olderPol+'\n'+olderPol2;
 const code=snd+'\n'+runes+'\n'+kit.slice(k0,k1)+'\n'+tier.slice(t0,t1)+'\n'+mods+'\n'+sa+'\n'+theme+'\n'+pol+'\n'+fns+'\n'+stone+older;

 /* draw and discard clips: the game's own DOM animation code */
 const varSrc=(file,name)=>{const s=src(file),i=s.indexOf('var '+name+' =');const j=s.indexOf('\n];',i);return s.slice(i,j+3)};
 const dd=[['500-draw-anims.js','dfxLayer'],['500-draw-anims.js','dfxEl'],['500-draw-anims.js','drawFx3'],['500-draw-anims.js','dfxFollow'],['500-draw-anims.js','drawCardAnim'],['490-discard-anims.js','dcSnap'],['490-discard-anims.js','dcPlay'],['350-card-effects-r2.js','stepK']].map(a=>fnSrc(a[0],a[1])).join('\n')+'\n'+[['917-spark-anims.js','var SPKFL','function spFlameSvg('],['920-smoke-anims.js','var SMOKEKF','window.RealmSmokeFx'],['921-sleet-anims.js','var SLRUNES','window.RealmSleetFx']].map(a=>{const t=src(a[0]);return t.slice(t.indexOf(a[1]),t.indexOf(a[2]))}).join('\n')+'\n'+[['520-stone-deck.js','STONEKF'],['917-spark-anims.js','SPARKKF'],['920-smoke-anims.js','SMOKEKF'],['921-sleet-anims.js','SLEETKF']].map(a=>varSrc(a[0],a[1])).join('\n')+'\n'+(()=>{const t=src('520-stone-deck.js'),a=t.indexOf('var STG ='),b=t.indexOf('DRAWDUR.stone');const c=t.indexOf('var STONEKF ='),d=t.indexOf('function stoneMapBurst(');return t.slice(a,b)+t.slice(c,d)})()+'\n'+s510.slice(s510.indexOf('var STARKF ='),s510.indexOf('function starMapBurst('))+'\n'+forge540.slice(forge540.indexOf('var FORGEKF ='),forge540.indexOf('\n}\n',forge540.indexOf('function forgeDisc('))+3)+'\n'+s550.slice(s550.indexOf('var ILLKF ='),s550.indexOf('\n}\n',s550.indexOf('function illusionDisc('))+3)+'\nvar DRAWDUR={nature:2000,spark:2300,smoke:1900,sleet:2300,stone:1800,stars:1500,forge:1900,illusion:1800,fate:1100,momentum:650,blood:2000,greed:1700,undead:2000};';
 const sndDeck=src('955-deck-sound.js').replace(/^window\.RealmSound.*$/m,'');
 const cls=new Set(['dfx','dcard','hcard','hph','ht','hb','hq']);
 (dd.match(/(?:dfxEl\([A-Za-z0-9_]+,\s*|\bE\(\s*)"([a-zA-Z0-9_ -]+)"/g)||[]).forEach(m=>m.match(/"([^"]+)"/)[1].split(' ').forEach(x=>cls.add(x)));
 (dd.match(/className\s*=\s*"([^"]+)"/g)||[]).forEach(m=>m.match(/"([^"]+)"/)[1].split(' ').forEach(x=>cls.add(x)));
 const cssAll=['010-base.css','020-turn-ui.css'].map(f=>fs.readFileSync(path.join(root,'src/css',f),'utf8')).join('\n');
 const rules=[];{let d=0,st=0;for(let i=0;i<cssAll.length;i++){const ch=cssAll[i];if(ch==='{')d++;else if(ch==='}'){d--;if(d===0){rules.push(cssAll.slice(st,i+1).trim());st=i+1}}}}
 const keep=rules.filter(r=>{if(r.startsWith('@'))return false;const sel=r.slice(0,r.indexOf('{'));if(/\.stage|\.handbar|\.side|\.mapwrap|body|html|\.cell|\.card\b|#/.test(sel))return false;return [...cls].some(c=>new RegExp('\\.'+c+'(?![a-zA-Z0-9_-])').test(sel))});
 const kfUsed=new Set();keep.forEach(r=>{(r.match(/animation(?:-name)?:\s*([a-zA-Z0-9_-]+)/g)||[]).forEach(m=>kfUsed.add(m.split(/:\s*/)[1]))});
 const kfRules=rules.filter(r=>/^@keyframes/.test(r)&&(()=>{const n=r.match(/^@keyframes\s+([A-Za-z0-9_-]+)/)[1];return kfUsed.has(n)||new RegExp('\\b'+n+'\\b').test(dd)})());
 const ddCss=keep.concat(kfRules).join('\n').replace(/position:fixed/g,'position:absolute');
 const sample={};['spark','sleet','smoke','stone','nature','stars','forge','illusion','fate','momentum','blood','greed','undead'].forEach(k=>{const c=L.cards.find(x=>x.deck===k);const d=L.decks.find(x=>x.id===k);sample[k]={name:c.name,phase:c.phase,text:c.text,deck:d.name,color:d.color||d.c||d.col||'#c9a24a'}});
 const cards=L.cards.filter(c=>DONE.includes(c.deck)&&c.id!=='illusion-encore').map(c=>({id:c.id,deck:c.deck,name:c.name,phase:c.phase,text:c.text,plays:c.id==='sleet-abyssal-ascension'?[3]:P.plays(c.id),
   note:{1:'',2:'',3:''}}));
 if(DONE.includes('stone'))[['fort','Build: Fortification','A Fortification stands on an allied space.'],['wall','Build: Rampart','A wall runs along the borders of the picked space.'],['shield','Build: Bulwark Dome','A dome covers the picked space.'],['pontoon','Build: Causeway','A Causeway links the shores.']].forEach(a=>cards.push({id:'stone-build-'+a[0],deck:'stone',name:a[1],phase:'Recruit',text:a[2]+' Costs 10g with Master Builder.',plays:[2],note:{1:'',2:'',3:''}}));
 const decks=L.decks.filter(d=>DONE.includes(d.id)).map(d=>({id:d.id,name:d.name}));
 const NOTES={'sleet-tentacle-snare':'when the trap is triggered','momentum-bullet-time':'when the trap is triggered','sleet-iceberg':'when the trap is triggered','sleet-sea-monster':'when the trap is triggered','spark-ember-trap':'when the trap is triggered','spark-volcanic-fumes':'when the trap is triggered','smoke-watching-eyes':'when the trap is triggered','nature-sinkhole':'when the trap is triggered','nature-brambles':'when the trap is triggered','nature-ambush':'when the trap is triggered','nature-hunted':'when the trap is triggered','spark-blaze-of-glory':'when played; the explosion comes at the start of Combat'};
 cards.forEach(c=>{c.cond=NOTES[c.id]||''});
 let t=fs.readFileSync(path.join(__dirname,'effect-clips.tpl.html'),'utf8');
 t=t.replace('/*CARDS*/[]',()=>JSON.stringify(cards).replace(/</g,'\\u003c')).replace('/*DECKS*/[]',()=>JSON.stringify(decks)).replace('/*CSS*/',()=>css020).replace('/*DDCSS*/',()=>ddCss).replace('/*SAMPLE*/{}',()=>JSON.stringify(sample)).replace('/*DDCODE*/',()=>(sndDeck+'\n'+dd).replace(/<\/script>/g,'<\\/script>')).replace('/*CODE*/',()=>code.replace(/<\/script>/g,'<\\/script>'));
 fs.writeFileSync(path.join(root,'docs/effect-clips.html'),t);
 console.log('docs/effect-clips.html',cards.length,'cards');process.exit(0);
},400);
