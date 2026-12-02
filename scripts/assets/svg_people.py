import asyncio, re
from playwright.async_api import async_playwright
exec(open('/tmp/svg/scene.py').read().split('def svg(')[0].split('HEAD=')[0])  # nothing
src=open('/tmp/svg/scene.py').read()
ns={}
exec(src.split("def svg(")[0].replace("import asyncio\nfrom playwright.async_api import async_playwright",""),ns)
HEAD,BODY,BG,PODIUM=ns['HEAD'],ns['BODY'],ns['BG'],ns['PODIUM']
FONT='font-family="Liberation Sans, Arial" font-weight="700"'
HANA='''
<path d="M340 1080 C340 660 390 545 540 530 C690 545 740 660 740 1080 Z" fill="#c9a24a"/>
<path d="M470 535 Q540 640 610 535 L600 530 Q540 600 480 530 Z" fill="#efe6d6"/>
<path d="M480 540 L455 700 L540 640 Z M600 540 L625 700 L540 640 Z" fill="#b38c3a"/>
<rect x="508" y="455" width="64" height="85" fill="#e0b18c"/>
<path d="M430 330 C420 210 480 190 545 190 C620 192 668 230 655 340 L665 470 C640 500 610 470 612 420 L470 420 C472 470 440 500 415 470 Z" fill="#2b1d1a"/>
<ellipse cx="540" cy="345" rx="80" ry="104" fill="#f0c7a4"/>
<path d="M462 320 C470 250 520 228 560 232 C610 236 630 270 622 318 C600 280 560 262 520 268 C495 272 475 292 462 320 Z" fill="#2b1d1a"/>
<path d="M492 318 q20 -10 40 0" stroke="#3a2a25" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M550 318 q20 -10 40 0" stroke="#3a2a25" stroke-width="6" fill="none" stroke-linecap="round"/>
<ellipse cx="512" cy="343" rx="8" ry="7" fill="#2a2422"/><ellipse cx="570" cy="343" rx="8" ry="7" fill="#2a2422"/>
<path d="M541 350 q-7 26 -2 36 q7 4 12 -2" stroke="#cf9873" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M510 408 q31 20 62 0" stroke="#b5524c" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="462" cy="380" r="7" fill="#e8c35a"/><circle cx="618" cy="380" r="7" fill="#e8c35a"/>'''
RYU=BODY+HEAD
def page(inner,w,h,vb=None,transparent=False):
    vb=vb or f'0 0 {w} {h}'
    return f'<html><body style="margin:0;background:{"transparent" if transparent else "#fff"}"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{inner}</svg></body></html>'
STAGE='''<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1430"/><stop offset="1" stop-color="#3a2346"/></linearGradient><filter id="bl"><feGaussianBlur stdDeviation="22"/></filter></defs>
<rect width="1080" height="1080" fill="url(#s)"/>
<g filter="url(#bl)"><circle cx="180" cy="160" r="90" fill="#f2b84b" opacity=".8"/><circle cx="900" cy="140" r="110" fill="#d9577a" opacity=".7"/><circle cx="540" cy="80" r="80" fill="#7fb1ef" opacity=".6"/><circle cx="90" cy="520" r="70" fill="#d9577a" opacity=".6"/><circle cx="1000" cy="560" r="80" fill="#f2b84b" opacity=".6"/></g>
<path d="M0 60 L420 1080 L0 1080 Z" fill="#fff" opacity=".06"/><path d="M1080 40 L640 1080 L1080 1080 Z" fill="#fff" opacity=".06"/>'''
CROWDHEADS=''.join(f'<ellipse cx="{x}" cy="{1000+((x*37)%60)}" rx="46" ry="56" fill="#0d0a16"/>' for x in range(0,1120,85))
AD_BG='<rect width="1080" height="1080" fill="#f4efe6"/><rect x="0" y="0" width="1080" height="1080" fill="#0f2a4a" opacity="0"/>'
jobs={}
jobs['hana_portrait']=(page('<rect width="1080" height="1080" fill="#e7ecf3"/>'+HANA,640,640,'220 160 640 640'),640,640,False)
jobs['identity_attempt']=(page(STAGE+'<g transform="translate(0,40)">'+HANA+'</g>'+CROWDHEADS+f'<text x="40" y="70" {FONT} font-size="30" fill="#fff" opacity=".85">DAEBONG SOUND FESTIVAL · MAIN STAGE</text>',1080,1080),1080,1080,False)
jobs['fraud_ad']=(page('''<rect width="1080" height="1080" fill="#0f2747"/>
<rect x="0" y="0" width="560" height="1080" fill="#e7ecf3"/>'''+'<g transform="translate(-260,140)">'+HANA+'</g>'+f'''
<rect x="560" y="0" width="520" height="1080" fill="#0f2747"/>
<text x="600" y="120" {FONT} font-size="30" fill="#8fb3e3">QUANTUMYIELD · SPONSORED</text>
<text x="600" y="230" {FONT} font-size="58" fill="#fff">“I doubled my</text>
<text x="600" y="300" {FONT} font-size="58" fill="#fff">savings in 30</text>
<text x="600" y="370" {FONT} font-size="58" fill="#fff">days.”</text>
<text x="600" y="440" font-family="Liberation Sans, Arial" font-size="32" fill="#c9d6e8">— Hana Lim, news anchor</text>
<rect x="600" y="520" width="420" height="150" rx="18" fill="#f2c14e"/>
<text x="630" y="590" {FONT} font-size="46" fill="#0f2747">30% / month</text>
<text x="630" y="640" font-family="Liberation Sans, Arial" font-size="30" fill="#0f2747">guaranteed returns</text>
<rect x="600" y="740" width="420" height="96" rx="48" fill="#fff"/>
<text x="810" y="802" text-anchor="middle" {FONT} font-size="38" fill="#0f2747">Invest now →</text>
<text x="600" y="1030" font-family="Liberation Sans, Arial" font-size="24" fill="#8fb3e3">Fictional ad for a university prototype</text>''',1080,1080),1080,1080,False)
LOWER_STATEMENT=f'''<rect x="0" y="870" width="1080" height="64" fill="#b91c26"/><text x="40" y="915" {FONT} font-size="40" fill="#fff">BREAKING</text>
<rect x="0" y="934" width="1080" height="106" fill="#fff"/><text x="40" y="1000" {FONT} font-size="36" fill="#16181f">Councillor Ryu: “Transit fares will triple next month”</text>
<rect x="40" y="40" width="210" height="52" fill="#0e1a33"/><text x="145" y="77" text-anchor="middle" {FONT} font-size="30" fill="#fff">DBC NEWS</text>'''
jobs['politician_statement']=(page(BG+RYU+PODIUM+LOWER_STATEMENT,1080,1080),1080,1080,False)
SATIRE=f'''<rect x="0" y="0" width="1080" height="1080" fill="#ffd34d" opacity=".12"/>
<g transform="translate(540,250) rotate(-8)"><rect x="-120" y="-70" width="240" height="70" rx="10" fill="#e8402f"/><path d="M-90 -70 L0 -170 L90 -70 Z" fill="#ffd34d"/><circle cx="0" cy="-175" r="16" fill="#e8402f"/></g>
<rect x="0" y="860" width="1080" height="180" fill="#ffd34d"/>
<text x="40" y="925" {FONT} font-size="40" fill="#1b1b1b">THE LATE SHOW DAEBONG · SATIRE</text>
<text x="40" y="995" {FONT} font-size="36" fill="#1b1b1b">“Councillor Ryu” promises free naps for everyone 😴</text>
<rect x="830" y="40" width="210" height="60" rx="30" fill="#1b1b1b"/><text x="935" y="81" text-anchor="middle" {FONT} font-size="30" fill="#ffd34d">PARODY</text>'''
jobs['politician_satire']=(page(BG+RYU+PODIUM+SATIRE,1080,1080),1080,1080,False)
jobs['ryu_cutout']=(page(RYU,1080,1080,transparent=True),1080,1080,True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for name,(html,w,h,tr) in jobs.items():
            pg=await b.new_page(viewport={'width':w,'height':h})
            await pg.set_content(html); await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'/tmp/svg/{name}.png',clip={'x':0,'y':0,'width':w,'height':h},omit_background=tr)
        await b.close()
asyncio.run(main())
