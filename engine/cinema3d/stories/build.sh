# builds page.html (all story sets) or test.html
cat core_a.js core_b.js > core.js
for n in ${1:-main}; do /home/claude/street/node_modules/.bin/esbuild $n.js --bundle --minify --format=iife --loader:.ttf=binary --outfile=/tmp/b_$n.js --log-level=error || exit 1
python3 - $n <<'P'
import sys;n=sys.argv[1]
b=open(f'/tmp/b_{n}.js').read().replace('</script','<\\/script')
I='/usr/share/fonts/opentype/inter/Inter-'
ff=''.join('@font-face{font-family:Inter;font-weight:%d;src:url(file://%s%s.otf)}'%(w,I,f) for w,f in((900,'Black'),(800,'ExtraBold'),(600,'SemiBold')))
open(n+'.html','w').write('<!DOCTYPE html><html><head><meta charset="utf-8"><style>@font-face{font-family:Anton;src:url(anton.ttf)}'+ff+'html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style></head><body><div id="v"></div><script>Promise.all(["40px Anton","900 40px Inter","800 40px Inter","600 40px Inter"].map(f=>document.fonts.load(f))).then(function(){'+b+'})</script></body></html>')
P
done
