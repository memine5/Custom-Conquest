// Card wording follows docs/WORDING.md: Cost / Effect / Duration sentences, full stops, standard terms, Equip rename.
const {JSDOM}=require('jsdom');
let h=require('./lib').html(process.argv[2]);
const w=new JSDOM(h,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true}).window;let fails=0;
const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
setTimeout(()=>{try{
const cards=w.RealmCards.get().cards.concat(Object.keys(w.RealmCr.text.t).map(id=>({id:id+'#corruption',text:w.RealmCr.text.t[id]})),Object.keys(w.RealmCardTab.tab).map(id=>({id:id+'#tab',text:w.RealmCardTab.tab[id].x})));
ok(cards.length>=151,'all built-in cards present: '+cards.length);
const bad=(re,why)=>{const l=cards.filter(c=>re.test(c.text)).map(c=>c.id+': '+c.text.slice(0,70));ok(!l.length,why+(l.length?' -> '+l.slice(0,4).join(' | '):''))};
bad(/[^.)]$/,'every card text ends with a full stop (or a closing bracket after one)');
bad(/\.\)$/,'text does not end with a stray ")"');
bad(/\.\.|\s\./,'no doubled or spaced full stops');
bad(/[;:]/,'no colons or semicolons used as separators');
bad(/\bevent cards?\b/,'Event card is capitalised');
bad(/\btreasure\b/,'Treasure is capitalised');
bad(/\btrap\b/,'Trap is capitalised');
bad(/\b[Aa]ttach/,'Attach is now Equip');
bad(/\bmove score\b/i,'"+1 move", not "move score"');
bad(/\bopponent/i,'enemy / another player, not opponent');
bad(/\b[Pp]ermanent/,'"for the rest of the game", not permanently');
bad(/\b(hp|hit points)\b/,'HP is written in capitals');
bad(/\bstacks?\b/,'cards say group (all units in a space), not stack');
bad(/\b[Cc]hoose\b|\b[Ss]elect\b/,'Pick, not Choose or Select');
bad(/until the end of the (turn|round)|for one turn|for the rest of (this|the) turn/,'"this turn", not "until the end of the turn"');
bad(/\b(territor|tiles?\b)/i,'space, not territory or tile');
bad(/\b\d+ gold\b/,'5g, not "5 gold"');
bad(/(?<!combat )\brounds?\b(?! of combat)/i,'"turn" unless it is a combat round');
bad(/\b(foot soldier|storm elemental|siege engine|warship)s?\b/,'unit names are capitalised');
bad(/\b(alert|durable|first strike|arcane sight|powerful attack|storm surge|flying|fortress|run amok)\b/,'keywords are capitalised');
bad(/(?<!Event |Treasure |Trap |Fate |Blood |Equip )\bcards?\b(?! in your hand)/,'plain "card" only where it means either kind (none of the built-in cards do)');
const gl=[...w.document.querySelectorAll('*')].length;
const seal=w.document.body.innerHTML.length;ok(seal>0,'page loaded');
}catch(e){fails++;console.log('ERR',e.stack)}
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0)},500);
