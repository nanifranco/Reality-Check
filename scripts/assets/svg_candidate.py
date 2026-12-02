import asyncio
from playwright.async_api import async_playwright
HEAD='''
<g id="head">
  <rect x="505" y="455" width="70" height="70" fill="#d9a77e"/>
  <ellipse cx="460" cy="360" rx="22" ry="34" fill="#e3b38a"/>
  <ellipse cx="620" cy="360" rx="22" ry="34" fill="#e3b38a"/>
  <ellipse cx="540" cy="350" rx="82" ry="108" fill="#ecc19a"/>
  <path d="M455 330 C450 240 500 215 545 218 C600 220 640 250 628 335 C620 300 600 272 560 268 C520 266 485 280 470 300 Z" fill="#1d1b1f"/>
  <path d="M458 330 C455 300 470 270 500 258 L470 320 Z" fill="#1d1b1f"/>
  <path d="M488 318 q22 -12 44 0" stroke="#2a2422" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M548 318 q22 -12 44 0" stroke="#2a2422" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="510" cy="345" rx="9" ry="7" fill="#2a2422"/>
  <ellipse cx="570" cy="345" rx="9" ry="7" fill="#2a2422"/>
  <path d="M540 350 q-8 30 -2 42 q8 4 14 -2" stroke="#c48f66" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M508 418 q32 18 64 0" stroke="#9b4a43" stroke-width="7" fill="none" stroke-linecap="round"/>
</g>'''
BODY='''
<path d="M330 1080 C330 640 380 540 540 525 C700 540 750 640 750 1080 Z" fill="#1f2a44"/>
<path d="M500 525 L540 600 L580 525 Z" fill="#f4f4f6"/>
<path d="M528 545 L540 700 L552 545 Z" fill="#b3262f"/>
<path d="M500 525 L470 640 L540 610 Z M580 525 L610 640 L540 610 Z" fill="#17203a"/>
<circle cx="640" cy="640" r="9" fill="#2868CE"/>'''
BG='''
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14203f"/><stop offset="1" stop-color="#28366a"/></linearGradient>
<filter id="b"><feGaussianBlur stdDeviation="16"/></filter></defs>
<rect width="1080" height="1080" fill="url(#g)"/>
<g filter="url(#b)" opacity=".8">
<circle cx="120" cy="150" r="45" fill="#4f6fc2"/><circle cx="260" cy="90" r="30" fill="#d9b36c"/><circle cx="880" cy="140" r="50" fill="#4f6fc2"/>
<circle cx="980" cy="300" r="35" fill="#d9b36c"/><circle cx="160" cy="420" r="40" fill="#6c8be0"/><circle cx="820" cy="420" r="30" fill="#6c8be0"/>
<circle cx="700" cy="80" r="26" fill="#d9b36c"/><circle cx="380" cy="200" r="22" fill="#6c8be0"/><circle cx="60" cy="600" r="34" fill="#d9b36c"/><circle cx="1010" cy="620" r="40" fill="#4f6fc2"/></g>
<rect x="0" y="560" width="1080" height="14" fill="#2868CE" opacity=".5"/>'''
PODIUM='''
<path d="M250 760 L830 760 L790 1080 L290 1080 Z" fill="#3a4152"/>
<rect x="250" y="745" width="580" height="26" fill="#525b70"/>
<circle cx="540" cy="880" r="44" fill="none" stroke="#8d96ad" stroke-width="6"/>
<g stroke="#15161a" stroke-width="8"><line x1="490" y1="760" x2="500" y2="650"/><line x1="540" y1="760" x2="540" y2="640"/><line x1="590" y1="760" x2="580" y2="650"/></g>
<g fill="#26272d"><ellipse cx="500" cy="636" rx="16" ry="22"/><ellipse cx="540" cy="626" rx="16" ry="22"/><ellipse cx="580" cy="636" rx="16" ry="22"/></g>'''
LOWER='''
<rect x="0" y="880" width="1080" height="62" fill="#c81e28"/><text x="40" y="923" font-family="Liberation Sans, Arial" font-weight="700" font-size="40" fill="#fff">LEAKED AUDIO</text>
<rect x="0" y="942" width="1080" height="100" fill="#fff"/><text x="40" y="1004" font-family="Liberation Sans, Arial" font-weight="700" font-size="35" fill="#16181f">Candidate Ryu: “The count is decided before Sunday”</text>
<rect x="930" y="30" width="120" height="50" fill="#c81e28"/><text x="990" y="66" text-anchor="middle" font-family="Liberation Sans, Arial" font-weight="700" font-size="30" fill="#fff">● LIVE</text>'''
def svg(inner,w=1080,h=1080,vb='0 0 1080 1080',bg=''):
    return f'<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{bg}{inner}</svg></body></html>'
jobs={
 'deepfake_still':(svg(BG+BODY+HEAD+PODIUM+LOWER),False),
 'deepfake_template':(svg(BG+BODY+PODIUM),False),
 'ryu_portrait':(svg('<rect width="1080" height="1080" fill="#dbe8fb"/>'+BODY+HEAD, 640,640,'220 180 640 640'),False),
}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for name,(html,_) in jobs.items():
            w=640 if name=='ryu_portrait' else 1080
            pg=await b.new_page(viewport={'width':w,'height':w})
            await pg.set_content(html); await pg.wait_for_timeout(200)
            await pg.screenshot(path=f'/tmp/svg/{name}.png',clip={'x':0,'y':0,'width':w,'height':w})
        await b.close()
asyncio.run(main())
