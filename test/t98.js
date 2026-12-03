// Scans every player-facing string in src/js for banned wording (docs/WORDING.md). Add to ALLOWED only with a reason.
const fs=require('fs'),path=require('path'),acorn=require('acorn');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const dir=path.join(__dirname,'..','src','js');
const BAN=[
 [/\bfriendly\b/i,'friendly -> allied'],[/\bopponents?\b/i,'opponent -> enemy / another player'],[/\blvl ?\d/i,'lvl N -> level N'],
 [/\bhit points\b/i,'hit points -> HP'],[/\bmove score\b/i,'move score -> move'],[/\b(territor(y|ies)|tiles?)\b/i,'territory/tile -> space'],
 [/\bevent cards?\b/,'event card -> Event card'],[/\btreasure cards?\b/,'treasure card -> Treasure card'],[/\btrap cards?\b/,'trap card -> Trap card'],
 [/\battach(ed|ment|ments)?\b/i,'attach -> Equip / equipment'],[/until the end of the (turn|round)/i,'until the end of the turn -> this turn'],[/\bfor one turn\b/i,'for one turn -> this turn'],
];
/* files that only hold older card text or flavour (kept for saved-library updates), plus strings allowed on purpose: [file, text fragment, reason] */
const SKIP_FILES=/^(340-flavour-quotes|810-changelog|896-card-wording)\.js$/;
const PROTECTED=['NEWTXT','TEXTFIX','CARDWORDS','CARDSHORT','builtinLib','BUILTIN_LIB','BC','loadLib','fixTexts']; /* older card text kept for saved-library updates */
const ALLOWED=[
 /* [fragment, reason] */
 ['attachEvent','browser API'],['.attach','code'],
];
const hits=[];
fs.readdirSync(dir).filter(f=>f.endsWith('.js')&&!SKIP_FILES.test(f)).forEach(f=>{
 const src=fs.readFileSync(path.join(dir,f),'utf8');let ast;try{ast=acorn.parse(src,{ecmaVersion:2022,locations:true,allowReturnOutsideFunction:true})}catch(e){return}
 (function walk(n,prot){if(!n||typeof n.type!=='string')return;let p=prot;
  if(n.type==='VariableDeclarator'&&n.id&&PROTECTED.includes(n.id.name))p=true;
  if(n.type==='FunctionDeclaration'&&n.id&&PROTECTED.includes(n.id.name))p=true;
  if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.property.name==='assign'&&n.arguments[0]&&n.arguments[0].name==='TEXTFIX')p=true;
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&n.left.object&&n.left.object.name==='BC')p=true;
  if(!p&&n.type==='Literal'&&typeof n.value==='string'&&n.value.length>4&&/\s/.test(n.value)&&!/^[\w .#:>,\[\]="'()*-]+\{/.test(n.value)){
   BAN.forEach(([re,why])=>{if(re.test(n.value)&&!ALLOWED.some(a=>n.value.includes(a[0])))hits.push(f+':'+n.loc.start.line+' ['+why+'] '+n.value.slice(0,70))})}
  for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(c=>walk(c,p));else if(v&&typeof v.type==='string')walk(v,p)}})(ast,false)});
ok(!hits.length,'no banned wording in player-facing strings'+(hits.length?'\n  '+hits.slice(0,25).join('\n  '):''));
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0);
