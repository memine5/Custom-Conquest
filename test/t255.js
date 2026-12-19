// Request HG: pile pick tiles carry the card text; hand drop delay is 0.5 s; empty hand stays collapsed in the arena.
const fs=require('fs');let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const h=require('./lib').html(process.argv[2]);
ok(/tName\(e\), tText\(e\)\]/.test(h),'Tempering tile option has text');
ok(/F\[q\]\.name \+ ": " \+ tName\(e\), tText\(e\)\]/.test(h),'Treasure Broker tile option has text');
ok(/\(DRAWDUR\[dk\] \|\| 900\) \+ 500/.test(h)&&!/\(DRAWDUR\[dk\] \|\| 900\) \+ 2000/.test(h),'drawn-card hold is 500 ms');
ok(/body\.inarena \.handbar:not\(:has\(\.hcard\)\)\{position:absolute/.test(h),'arena empty-hand collapse rule');
console.log(fails?'FAILED '+fails:'PASS');process.exit(fails?1:0);
