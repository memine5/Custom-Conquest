#!/bin/bash
# Build: src/ parts -> build/realm-map.html -> dist/realm-map.min.html (minified, artifact-friendly)
#        and dist/index.html (online build: adds PeerJS, title "Custom Conquest"; deploy this to GitHub Pages)
set -e
cd "$(dirname "$0")/.."
mkdir -p dist
node scripts/assemble.js >/dev/null
node scripts/build.js build/realm-map.html dist/realm-map.min.html >/dev/null
python3 - <<'P'
import re
s=open('dist/realm-map.min.html').read()
j=s.find('d3');i=s.find('</script>',j)+9
s=s[:i]+'<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script>'+s[i:]
s=re.sub(r'<title>.*?</title>','<title>Custom Conquest</title>',s,count=1)
open('dist/index.html','w').write(s)
print('built dist/index.html',len(s),'bytes')
P
