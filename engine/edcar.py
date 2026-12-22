"""Editorial light carousel engine. Usage: python3 edcar.py spec.json outdir"""
import sys, json, os, html
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)) + '/assets/'
CSS = """
@font-face{font-family:Anton;src:url('file://__A__anton.woff')}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Inter,sans-serif;color:#eef3f6;background:#001820}
body:before{content:'';position:absolute;inset:0;background:radial-gradient(850px 700px at 8% 0,rgba(0,100,122,.75),transparent 62%),radial-gradient(760px 620px at 105% 102%,rgba(231,253,46,.16),transparent 60%)}
body:after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(113,133,169,.28) 2.2px,transparent 2.8px);background-size:48px 48px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 90%)}
.grain{position:absolute;inset:0;z-index:3;opacity:.07;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
.top{position:absolute;z-index:4;left:68px;right:68px;top:56px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:22px;letter-spacing:3px}
.brand{display:flex;align-items:center;gap:12px}.brand i{width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-bottom:24px solid #e7fd2e}
.num{font-weight:800;color:#7185a9}
.bar{position:absolute;z-index:4;left:68px;right:68px;bottom:62px;height:8px;border-radius:4px;background:rgba(113,133,169,.3)}
.bar b{display:block;height:100%;border-radius:4px;background:#e7fd2e}
.swipe{position:absolute;z-index:4;right:68px;bottom:92px;font-weight:900;font-size:24px;letter-spacing:3px;color:#e7fd2e}
.chip{display:inline-block;background:#e7fd2e;color:#001820;font-weight:900;font-size:26px;letter-spacing:4px;padding:14px 28px;border-radius:40px}
.h{font-family:Anton;text-transform:uppercase;line-height:.96;z-index:4}
.mk{display:inline-block;background:#e7fd2e;color:#001820;padding:0 18px;margin-left:-18px;transform:rotate(-1.5deg)}
.cover .chip{position:absolute;z-index:4;left:68px;top:150px}
.cover .h{position:absolute;left:68px;right:40px;top:245px;font-size:150px}
.cover .sub{position:absolute;z-index:4;left:68px;width:540px;bottom:170px;font-size:36px;font-weight:700;line-height:1.3;color:#c9d6e0}
.win{position:absolute;z-index:2;right:-50px;bottom:250px;width:500px;height:350px;border-radius:30px;background:rgba(14,44,56,.9);border:2px solid rgba(231,253,46,.7);transform:rotate(7deg);box-shadow:0 0 80px rgba(231,253,46,.22),0 30px 60px rgba(0,0,0,.5);overflow:hidden}
.win .tb{height:46px;background:rgba(0,24,32,.9);display:flex;gap:8px;align-items:center;padding-left:18px}.win .tb s{width:14px;height:14px;border-radius:50%;background:#e7fd2e}
.win .l{margin:24px 26px 0;height:28px;border-radius:8px;background:#eef3f6}.win .l2{margin:14px 26px 0;height:14px;width:60%;border-radius:7px;background:#3d5864}
.win .bt{margin:28px 26px 0;width:180px;height:50px;border-radius:25px;background:#e7fd2e}
.tip .big{position:absolute;z-index:4;left:62px;top:96px;font:400 290px/1 Anton;color:transparent;-webkit-text-stroke:3px #e7fd2e}
.tip .h{position:absolute;left:68px;right:68px;top:440px;font-size:104px}
.tip .why{position:absolute;z-index:4;left:68px;right:90px;top:700px;font-size:40px;font-weight:600;line-height:1.35;color:#c9d6e0}
.bub{position:absolute;z-index:4;padding:30px 38px;display:flex;gap:24px;align-items:center;max-width:860px}
.bub.b{left:68px;top:885px;border-radius:40px 40px 40px 8px;background:#12303b;border:2px solid #3c5a68}
.bub.g{right:68px;top:1070px;border-radius:40px 40px 8px 40px;background:#e7fd2e;color:#001820;box-shadow:0 0 70px rgba(231,253,46,.25)}
.ic{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font:900 30px 'DejaVu Sans',sans-serif}
.b .ic{background:#ff4848;color:#fff}.g .ic{background:#001820;color:#e7fd2e}
.lab{font-weight:900;font-size:19px;letter-spacing:3px;opacity:.65;margin-bottom:6px}
.tx{font-size:40px;font-weight:800;line-height:1.2}.b .tx{text-decoration:line-through;text-decoration-thickness:3px;color:#9fb1bd}
.cta .h{position:absolute;left:68px;right:68px;top:160px;font-size:130px;color:#eef3f6}.cta .h em{font-style:normal;color:#e7fd2e}
.shot{position:absolute;z-index:4;left:68px;right:68px;top:600px;height:330px;border-radius:26px;overflow:hidden;border:3px solid #e7fd2e;box-shadow:0 0 70px rgba(231,253,46,.25)}
.shot .tb{height:44px;background:#1b2a30;display:flex;gap:8px;align-items:center;padding-left:18px}.shot .tb s{width:13px;height:13px;border-radius:50%;background:#e7fd2e}
.shot img{width:100%;display:block;margin-top:-260px}
.pill{position:absolute;z-index:4;left:68px;top:990px;background:#e7fd2e;color:#001820;font:400 78px Anton;letter-spacing:2px;padding:20px 52px;border-radius:70px;text-transform:uppercase}
.fine{position:absolute;z-index:4;left:68px;top:1160px;font-size:34px;font-weight:700;color:#c9d6e0}
.handle{position:absolute;z-index:4;left:68px;top:1220px;font-size:28px;font-weight:800;color:#e7fd2e;letter-spacing:2px}
""".replace("__A__", A)
def esc(s): return html.escape(s)
def top(i, n): return f'<div class="top"><div class="brand"><i></i>APEXNOVA</div><div class="num">{i:02d} / {n:02d}</div></div>'
def bar(i, n): return f'<div class="bar"><b style="width:{int(100*i/n)}%"></b></div>'
def cover(sp, n):
    lines = ''.join(f'<span class="mk">{esc(l)}</span><br>' if sp['hl'] == l else f'{esc(l)}<br>' for l in sp['title'])
    return f'<body class="cover"><div class="grain"></div>{top(1,n)}<div class="chip">{esc(sp["kicker"])}</div><div class="h">{lines}</div><div class="win"><div class="tb"><s></s><s></s><s></s></div><div class="l"></div><div class="l2"></div><div class="l2"></div><div class="bt"></div></div><div class="sub">{esc(sp["sub"])}</div><div class="swipe">SWIPE &#8594;</div>{bar(1,n)}</body>'
def tip(sp, k, n, i):
    t = sp['tips'][k]
    return f'<body class="tip"><div class="grain"></div>{top(i,n)}<div class="big">{k+1:02d}</div><div class="h">{esc(t["title"])}</div><div class="why">{esc(t["why"])}</div><div class="bub b"><div class="ic">&#10005;</div><div><div class="lab">{esc(sp.get("badlab","INSTEAD OF"))}</div><div class="tx">{esc(t["bad"])}</div></div></div><div class="bub g"><div class="ic">&#10003;</div><div><div class="lab">{esc(sp.get("goodlab","TRY THIS"))}</div><div class="tx">{esc(t["good"])}</div></div></div><div class="swipe">SWIPE &#8594;</div>{bar(i,n)}</body>'
import base64
IMG='data:image/jpeg;base64,'+base64.b64encode(open(A+'site.jpg','rb').read()).decode()
def cta(sp, n):
    return f'<body class="cta"><div class="grain"></div>{top(n,n)}<div class="h">{sp["cta"]}</div><div class="shot"><div class="tb"><s></s><s></s><s></s></div><img src="{IMG}"></div><div class="pill">DM me {esc(sp["key"])}</div><div class="fine">Free quick review of your website</div><div class="handle">@APEXNOVA_FELIX</div>{bar(n,n)}</body>'
def main(spec, out):
    sp = json.load(open(spec)); n = len(sp['tips']) + 2; os.makedirs(out, exist_ok=True)
    pages = [cover(sp, n)] + [tip(sp, k, n, k + 2) for k in range(len(sp['tips']))] + [cta(sp, n)]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files', '--no-sandbox'])
        pg = b.new_page(viewport={'width': 1080, 'height': 1350})
        for i, h in enumerate(pages, 1):
            pg.set_content(f'<!doctype html><meta charset=utf-8><style>{CSS}{sp.get('css','')}</style>{h}'); pg.wait_for_timeout(250)
            pg.screenshot(path=f'{out}/{sp["slug"]}-{i}.jpg', type='jpeg', quality=92)
        b.close()
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
