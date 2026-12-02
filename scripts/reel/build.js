// Builds the Recent Changes Reel page from captured clips: node scripts/reel/build.js <reel.json> <out.html> [extra.json ...]
const fs=require('fs');
const [,, inp, outp, ...extra]=process.argv;
const clips=Object.assign({},JSON.parse(fs.readFileSync(inp,'utf8')),...extra.map(f=>JSON.parse(fs.readFileSync(f,'utf8'))));
const order=['battle','discard','surge','roads','town','regions'];
const data=order.filter(k=>clips[k]).map(k=>{const c=clips[k],th=c.frames.length>40?2:1;return{title:c.title,text:c.text,ms:c.ms*th,frames:c.frames.filter((_,i)=>i%th===0)}});
const html=`<title>Recent Changes Reel</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: grid of clips captured from the running game, each looping with a Replay button. Dark single look by choice. */
:root{--bg:#10151c;--panel:#18202b;--line:#2b3747;--fg:#e9e3d2;--mut:#9aa6b4;--gold:#e0b25a;color-scheme:dark;--disp:"Cinzel","Georgia",serif}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding-block:28px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1100px;margin:0 auto}h1{font:700 26px var(--disp);margin:0 0 4px}.sub{color:var(--mut);margin:0 0 22px;max-width:64ch}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr));gap:16px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;min-width:0}
.card h2{font:700 15px var(--disp);margin:0;color:var(--gold)}.card p{margin:0;color:var(--mut);font-size:13.5px}
.card img{width:100%;height:auto;border-radius:6px;display:block;background:#000}
button{align-self:flex-start;background:transparent;color:var(--fg);border:1px solid var(--line);border-radius:6px;padding:6px 12px;font:600 13px system-ui;cursor:pointer}
button:hover{border-color:var(--gold)}button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
</style>
<div class="wrap"><h1>Recent Changes Reel</h1><p class="sub">Clips captured from the running game, showing only the newest visual changes. Each one loops; press Replay to restart it.</p><div class="grid" id="g"></div></div>
<script>
const D=${JSON.stringify(data)};
const g=document.getElementById("g");
D.forEach(c=>{const d=document.createElement("div");d.className="card";const h=document.createElement("h2");h.textContent=c.title;const im=document.createElement("img");im.alt=c.title;im.src="data:image/jpeg;base64,"+c.frames[0];const p=document.createElement("p");p.textContent=c.text;d.append(h,im,p);
 if(c.frames.length>1){const b=document.createElement("button");b.type="button";b.textContent="Replay";d.appendChild(b);let i=0,t;const run=()=>{clearInterval(t);i=0;t=setInterval(()=>{i++;if(i>=c.frames.length){clearInterval(t);setTimeout(run,1200);return}im.src="data:image/jpeg;base64,"+c.frames[i]},Math.max(60,c.ms))};b.onclick=run;run()}
 g.appendChild(d)});
</script>`;
fs.writeFileSync(outp,html);console.log('wrote',outp,(html.length/1e6).toFixed(1)+'MB',data.map(d=>d.title+':'+d.frames.length).join(', '));
