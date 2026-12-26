npx esbuild main.js --bundle --minify --format=iife --outfile=b.js --log-level=error && python3 - <<'P'
b=open('b.js').read().replace('</script','<\\/script')
open('valley.html','w').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mountain valley at golden hour</title><style>html,body{margin:0;height:100%;background:#07141b;overflow:hidden}canvas{display:block;touch-action:none}#l{position:fixed;inset:0;display:grid;place-items:center;color:#e9d9bd;font:500 17px system-ui}</style></head><body><div id="l">Growing the valley...</div><div id="v"></div><script>setTimeout(function(){'+b+'},30)</script></body></html>')
P
