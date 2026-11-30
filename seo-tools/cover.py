import json,subprocess,sys,os
ART={
'portfolio-ranker-tool-best-6-projects-order':'<g><rect x="60" y="250" width="70" height="120" rx="8" fill="#f2b632" opacity=".5"/><rect x="140" y="200" width="70" height="170" rx="8" fill="#f2b632" opacity=".7"/><rect x="220" y="150" width="70" height="220" rx="8" fill="#f2b632" opacity=".85"/><rect x="300" y="100" width="70" height="270" rx="8" fill="#f2b632"/><path d="M335 60l8 18 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z" fill="#f4f4f1"/></g>',
'quote-link-tool-fixed-dated-quote-one-link':'<g><rect x="90" y="60" width="220" height="290" rx="12" fill="none" stroke="#f4f4f1" stroke-width="8"/><g stroke="#f4f4f1" stroke-width="6" opacity=".6"><line x1="120" y1="120" x2="280" y2="120"/><line x1="120" y1="160" x2="280" y2="160"/><line x1="120" y1="200" x2="240" y2="200"/></g><rect x="120" y="250" width="160" height="44" rx="22" fill="#4aa3df"/><path d="M158 273l14 14 30-30" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>',
'hyperallergic-redesign-partner-and-partners-commercial-type-2026':'<g><rect x="70" y="80" width="40" height="260" fill="#f4f4f1"/><rect x="190" y="80" width="40" height="260" fill="#f4f4f1"/><rect x="70" y="170" width="160" height="34" fill="#f4f4f1"/><rect x="260" y="200" width="30" height="140" fill="#f4f4f1"/><circle cx="275" cy="160" r="20" fill="#2fb4d6"/><rect x="310" y="200" width="30" height="140" fill="#f4f4f1"/></g>',
'subway-maps-signs-fonts-icons-of-graphic-design-2026':'<g fill="none" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"><path d="M40 330H170L250 250V90" stroke="#e32017"/><path d="M40 180H130L210 260H360" stroke="#4aa3df"/><path d="M360 110H280L210 180V400" stroke="#ffd23f"/></g><g fill="#141517" stroke="#fff" stroke-width="7"><circle cx="210" cy="260" r="16"/><circle cx="250" cy="250" r="12"/><circle cx="210" cy="180" r="12"/></g>',
'le-murmure-open-source-typeface-red-dot-grand-prix':'<g fill="none" stroke="#e8b923" stroke-width="10"><path d="M50 380V80l75 190 75-190v300M70 380V120M180 380V120"/><path d="M240 380V80l110 300V80M262 380V120M330 340V120"/></g>',
'105-victoria-street-identity-without-membership-2026':'<g><rect x="90" y="50" width="220" height="360" fill="none" stroke="#f4f4f1" stroke-width="8"/><g stroke="#f4f4f1" stroke-width="3" opacity=".5"><line x1="90" y1="130" x2="310" y2="130"/><line x1="90" y1="210" x2="310" y2="210"/><line x1="90" y1="290" x2="310" y2="290"/></g><text x="200" y="260" font-size="88" font-weight="800" fill="#c8553d" text-anchor="middle" font-family="Noto Serif">105</text></g>',
'spotify-sessions-identity-human-after-all-2026':'<g><circle cx="130" cy="150" r="70" fill="#1ed760"/><rect x="190" y="110" width="150" height="150" rx="40" fill="#ff5fa2" transform="rotate(12 265 185)"/><circle cx="260" cy="320" r="55" fill="#ffd23f"/><path d="M60 300h90m-30-30l30 30-30 30M60 360h90m-30-30l30 30-30 30" fill="none" stroke="#f4f4f1" stroke-width="12" stroke-linecap="round" transform="translate(0,20)"/></g>',
'byron-burgers-rebrand-interstate-blackletter-2026':'<g><path d="M110 70V390M110 70H210Q290 70 290 140Q290 205 210 205H110M210 205Q310 205 310 290Q310 390 210 390H110" fill="none" stroke="#2f6bff" stroke-width="40" stroke-linejoin="miter"/><rect x="80" y="40" width="50" height="50" fill="#2f6bff" transform="rotate(45 105 65)"/></g>',
'tendrel-heat-networks-identity-designhouse-2026':'<g fill="none" stroke="#ff6037" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M40 90H360M200 90V360"/><path d="M40 200H120L160 250H200M360 200H280L240 250H200"/><path d="M40 330H110L160 300M360 330H290L240 300"/></g>',
'denver-design-district-identity-wunder-werkz-2026':'<g fill="#c4573a"><rect x="30" y="110" width="150" height="180" rx="60"/><rect x="195" y="110" width="100" height="180" rx="40" opacity=".8"/><rect x="310" y="110" width="60" height="180" rx="25" opacity=".6"/></g>',
'sainsbury-museum-identity-north-design-2026':'<g fill="none" stroke="#8fa3b0" stroke-width="12"><path d="M80 340V120h240v220"/><path d="M120 340V160h160v180"/><path d="M160 340V200h80v140"/></g>',
'turners-house-identity-stop-look-and-listen-2026':'<g fill="none" stroke="#c9a24b" stroke-width="14"><rect x="100" y="60" width="200" height="280" rx="100"/><line x1="200" y1="60" x2="200" y2="340"/><line x1="100" y1="200" x2="300" y2="200"/></g>',
'design-museum-10-year-posters-calvert-ive':'<rect x="40" y="90" width="320" height="220" rx="22" fill="#f5c400" stroke="#111" stroke-width="10"/><path d="M110 200 H290 M240 160 L290 200 L240 240" stroke="#111" stroke-width="26" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="185" y="310" width="30" height="100" fill="#888"/>',
'cairo-arabic-typeface-ofl-review':'<text x="200" y="310" font-size="340" fill="#2fb4a0" text-anchor="middle" font-family="Noto Sans Arabic" font-weight="800">ق</text><rect x="60" y="360" width="280" height="14" fill="#fff" opacity=".5"/>',
'thmanyah-arabic-typeface-review-2026':'<text x="200" y="300" font-size="340" fill="#f2c230" text-anchor="middle" font-family="Noto Sans Arabic" font-weight="800">ث</text><rect x="60" y="350" width="280" height="14" fill="#fff" opacity=".5"/>',
'egyptian-museum-turin-new-identity-2026':'<g fill="none" stroke="#e8b923" stroke-width="30" stroke-linecap="round"><path d="M40 120 C110 40 170 200 240 120 S350 60 370 140"/><path d="M40 230 C110 150 170 310 240 230 S350 170 370 250" stroke="#1c9a82"/><path d="M40 340 C110 260 170 420 240 340 S350 280 370 360" stroke="#2b4cb3"/></g>',
'caixa-rebrand-tatil-design-2026':'<g><line x1="60" y1="60" x2="340" y2="340" stroke="#1b6dd8" stroke-width="46" stroke-linecap="round"/><line x1="340" y1="60" x2="60" y2="340" stroke="#ff8a1f" stroke-width="46" stroke-linecap="round" opacity=".92"/></g>',
'visa-logo-refresh-base-design-2026':'<g transform="translate(0,0)"><polygon points="40,40 130,40 200,230 270,40 360,40 240,330 160,330" fill="#fff"/><rect x="40" y="350" width="320" height="22" fill="#ffd23f"/><rect x="40" y="384" width="240" height="22" fill="#ff6b6b"/><rect x="40" y="418" width="160" height="22" fill="#4f6bff"/></g>',
'pantone-color-of-the-year-2027-what-we-know':'<g>'+''.join('<rect x="%d" y="%d" width="86" height="320" rx="10" fill="%s"/>'%(40+i*92,40+(i%2)*40,c) for i,c in enumerate(['#bfeee9','#6fd3c8','#19b5a5','#0e8c93','#0b5e7a']))+'<text x="400" y="420" font-size="90" fill="#fff" font-family="Noto Sans Arabic" opacity=".9">?</text></g>'}
def make(slug,w,h,lang='ar'):
    a=json.load(open('src/seo/articles/%s.json'%slug))
    en=lang=='en'
    if en:
        e=json.load(open('src/seo/articles-en/%s.json'%slug)); a=dict(a); a['cat']=e['cat']; a['titleAr']=e['title']
    pin=h>w
    svg=ART.get(slug,'')
    html='''<html dir="%s"><body style="margin:0;width:%dpx;height:%dpx;background:#141517;color:#f4f4f1;font-family:%s;display:flex;flex-direction:%s;overflow:hidden">
<div style="flex:%s;padding:%dpx;display:flex;flex-direction:column;justify-content:space-between">
<div style="font-size:%dpx;color:%s;font-weight:700">%s</div>
<div style="font-size:%dpx;line-height:1.45;font-weight:800">%s</div>
<div style="font-size:%dpx;color:#a9abb0">%s · mkelwayzy.vercel.app</div></div>
<div style="flex:%s;display:flex;align-items:center;justify-content:center"><svg viewBox="0 0 400 460" width="%d" height="%d" direction="ltr">%s</svg></div></body></html>'''%('ltr' if en else 'rtl',w,h,"'Noto Sans','DejaVu Sans',sans-serif" if en else "'Noto Sans Arabic'",'column' if pin else 'row','1.2' if pin else '1.3',70 if pin else 56,34 if pin else 28,a['accent'],a['cat'],(58 if pin else 38) if en else (72 if pin else 50),a['titleAr'],26 if pin else 22,('MK · Mostafa Khaled' if en else 'MK · مصطفى خالد'),'1' if pin else '0.8',560 if pin else 380,644 if pin else 437,svg)
    open('/tmp/c.html','w').write(html)
    out='assets/articles/%s%s%s.png'%(slug,'-en' if en else '','-pin' if pin else '')
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--window-size=%d,%d'%(w,h),'--screenshot='+out,'file:///tmp/c.html'],capture_output=True)
    from PIL import Image
    im=Image.open(out).convert('RGB'); im.save(out.replace('.png','.jpg'),quality=80,optimize=True); os.remove(out)
    print(out.replace('.png','.jpg'),os.path.getsize(out.replace('.png','.jpg')))
for s in sys.argv[1:]:
    make(s,1200,630); make(s,1000,1500)
    if os.path.exists('src/seo/articles-en/%s.json'%s): make(s,1200,630,'en'); make(s,1000,1500,'en')
