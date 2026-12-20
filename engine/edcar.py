"""Editorial light carousel engine. Usage: python3 edcar.py spec.json outdir"""
import sys, json, os, html
from playwright.sync_api import sync_playwright
A = os.path.dirname(os.path.abspath(__file__)) + '/assets/'
CSS = """
@font-face{font-family:Anton;src:url('file://__A__anton.woff')}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:Inter,sans-serif;color:#0b1417;background:#f2efe6}
body:before{content:'';position:absolute;inset:0;background:radial-gradient(900px 700px at 100% 0,rgba(231,253,46,.35),transparent 60%),radial-gradient(700px 600px at 0 100%,rgba(113,133,169,.18),transparent 60%)}
.grain{position:absolute;inset:0;opacity:.09;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
.top{position:absolute;left:68px;right:68px;top:56px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:22px;letter-spacing:3px}
.brand{display:flex;align-items:center;gap:12px}.brand i{width:0;height:0;border-left:13px solid transparent;border-right:13px solid transparent;border-bottom:24px solid #0b1417}
.num{font-weight:800;color:#0b1417;opacity:.55}
.bar{position:absolute;left:68px;right:68px;bottom:62px;height:8px;border-radius:4px;background:rgba(11,20,23,.14)}
.bar b{display:block;height:100%;border-radius:4px;background:#0b1417}
.swipe{position:absolute;right:68px;bottom:92px;font-weight:900;font-size:24px;letter-spacing:3px}
.chip{display:inline-block;background:#0b1417;color:#e7fd2e;font-weight:900;font-size:26px;letter-spacing:4px;padding:14px 26px;border-radius:40px}
.h{font-family:Anton;text-transform:uppercase;line-height:.96}
.mk{display:inline-block;background:#e7fd2e;padding:0 18px;margin-left:-18px;transform:rotate(-1.5deg)}
.cover .chip{position:absolute;left:68px;top:150px}
.cover .h{position:absolute;left:68px;right:40px;top:245px;font-size:150px}
.cover .sub{position:absolute;left:68px;width:700px;bottom:170px;width:540px;font-size:36px;font-weight:700;line-height:1.3}
.win{position:absolute;right:-50px;bottom:250px;width:500px;height:350px;border-radius:26px;background:#fff;border:4px solid #0b1417;transform:rotate(7deg);box-shadow:16px 16px 0 #0b1417;overflow:hidden}
.win .tb{height:46px;background:#0b1417;display:flex;gap:8px;align-items:center;padding-left:18px}.win .tb s{width:14px;height:14px;border-radius:50%;background:#e7fd2e}
.win .l{margin:22px 24px 0;height:26px;border-radius:8px;background:#0b1417}.win .l2{margin:12px 24px 0;height:14px;width:60%;border-radius:7px;background:#c9ccc4}
.win .bt{margin:26px 24px 0;width:170px;height:48px;border-radius:24px;background:#e7fd2e;border:3px solid #0b1417}
.tip .big{position:absolute;left:62px;top:96px;font:400 290px/1 Anton;color:transparent;-webkit-text-stroke:3px #0b1417;opacity:.9}
.tip .h{position:absolute;left:68px;right:68px;top:440px;font-size:104px}
.tip .why{position:absolute;left:68px;right:90px;top:700px;font-size:40px;font-weight:600;line-height:1.35;color:#2b373b}
.card{position:absolute;left:68px;right:68px;border-radius:30px;padding:28px 34px;display:flex;gap:26px;align-items:center;border:3px solid #0b1417}
.card.b{top:830px;background:#fff;box-shadow:8px 8px 0 #0b1417}
.card.g{top:1020px;background:#e7fd2e;box-shadow:8px 8px 0 #0b1417}
.ic{flex:none;width:62px;height:62px;border-radius:50%;display:grid;place-items:center;font:900 32px 'DejaVu Sans',sans-serif}
.b .ic{background:#ff4848;color:#fff}.g .ic{background:#0b1417;color:#e7fd2e}
.lab{font-weight:900;font-size:19px;letter-spacing:3px;opacity:.6;margin-bottom:6px}
.tx{font-size:38px;font-weight:800;line-height:1.2}.b .tx{text-decoration:line-through;text-decoration-thickness:3px;color:#5d676a}
.cta{background:#0b1417;color:#f2efe6}.cta:before{background:radial-gradient(800px 700px at 100% 0,rgba(231,253,46,.28),transparent 60%)}
.cta .brand i{border-bottom-color:#e7fd2e}.cta .grain{mix-blend-mode:screen;opacity:.05}
.cta .h{position:absolute;left:68px;right:68px;top:160px;font-size:130px;color:#f2efe6}.cta .h em{font-style:normal;color:#e7fd2e}
.shot{position:absolute;left:68px;right:68px;top:600px;height:330px;border-radius:26px;overflow:hidden;border:3px solid #e7fd2e;box-shadow:0 0 70px rgba(231,253,46,.25)}
.shot .tb{height:44px;background:#1b2a30;display:flex;gap:8px;align-items:center;padding-left:18px}.shot .tb s{width:13px;height:13px;border-radius:50%;background:#e7fd2e}
.shot img{width:100%;display:block;margin-top:-260px}
.pill{position:absolute;left:68px;top:990px;background:#e7fd2e;color:#0b1417;font:400 78px Anton;letter-spacing:2px;padding:20px 52px;border-radius:70px;text-transform:uppercase}
.fine{position:absolute;left:68px;top:1160px;font-size:34px;font-weight:700;opacity:.85}
.handle{position:absolute;left:68px;top:1220px;font-size:28px;font-weight:800;color:#e7fd2e;letter-spacing:2px}
""".replace("__A__", A)
def esc(s): return html.escape(s)
def top(i, n): return f'<div class="top"><div class="brand"><i></i>APEXNOVA</div><div class="num">{i:02d} / {n:02d}</div></div>'
def bar(i, n): return f'<div class="bar"><b style="width:{int(100*i/n)}%"></b></div>'
def cover(sp, n):
    lines = ''.join(f'<span class="mk">{esc(l)}</span><br>' if sp['hl'] == l else f'{esc(l)}<br>' for l in sp['title'])
    return f'<body class="cover"><div class="grain"></div>{top(1,n)}<div class="chip">{esc(sp["kicker"])}</div><div class="h">{lines}</div><div class="win"><div class="tb"><s></s><s></s><s></s></div><div class="l"></div><div class="l2"></div><div class="l2"></div><div class="bt"></div></div><div class="sub">{esc(sp["sub"])}</div><div class="swipe">SWIPE &#8594;</div>{bar(1,n)}</body>'
def tip(sp, k, n, i):
    t = sp['tips'][k]
    return f'<body class="tip"><div class="grain"></div>{top(i,n)}<div class="big">{k+1:02d}</div><div class="h">{esc(t["title"])}</div><div class="why">{esc(t["why"])}</div><div class="card b"><div class="ic">&#10005;</div><div><div class="lab">{esc(sp.get("badlab","INSTEAD OF"))}</div><div class="tx">{esc(t["bad"])}</div></div></div><div class="card g"><div class="ic">&#10003;</div><div><div class="lab">{esc(sp.get("goodlab","TRY THIS"))}</div><div class="tx">{esc(t["good"])}</div></div></div><div class="swipe">SWIPE &#8594;</div>{bar(i,n)}</body>'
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
            pg.set_content(f'<!doctype html><meta charset=utf-8><style>{CSS}</style>{h}'); pg.wait_for_timeout(250)
            pg.screenshot(path=f'{out}/{sp["slug"]}-{i}.jpg', type='jpeg', quality=92)
        b.close()
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
