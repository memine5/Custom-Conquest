// page.html + data.json + map.jpg -> docs/unit-menu.html (one file)
const fs=require('fs'),p=f=>require('path').join(__dirname,f),D=JSON.parse(fs.readFileSync(p('data.json')));
D.cells.forEach(c=>{delete c.nm0});
fs.writeFileSync(p('../unit-menu.html'),fs.readFileSync(p('page.html'),'utf8').replace('/*DATA*/null',()=>JSON.stringify(D).replace(/</g,'\\u003c')).replace('MAPJPG',()=>'data:image/jpeg;base64,'+fs.readFileSync(p('map.jpg')).toString('base64')));
console.log('docs/unit-menu.html',fs.statSync(p('../unit-menu.html')).size);
