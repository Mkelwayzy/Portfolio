"""Mirror Supabase storage images into the repo as static webp variants (cuts Supabase egress).
Run from repo root: python3 seo-tools/mirror_images.py   (needs network, Pillow). Idempotent: skips done uuids.
Writes assets/cdn/<uuid>-<w>.webp and assets/cdn/map.json {uuid:[widths]}; build injects the map into index.html."""
import json,re,os,subprocess,sys,time,urllib.request
T0=time.time(); LIMIT=int(os.environ.get('LIMIT','80'))
from PIL import Image
W=[320,480,640,828,1080,1440]
HOST="https://anvadgrhanqewgxygisg.supabase.co"
KEY="sb_publishable_uBWbMeybcJej_nKI2MeYeg_DaE6Zc5T"
os.makedirs('assets/cdn',exist_ok=True); os.makedirs('/tmp/orig',exist_ok=True)
req=urllib.request.Request(HOST+"/rest/v1/portfolio_content?select=content&id=eq.1",headers={"apikey":KEY})
txt=urllib.request.urlopen(req).read().decode()
for f in ['src/seo/cms-snapshot.json','backups/content-latest.json']:
    if os.path.exists(f): txt+=open(f).read()
urls=sorted(set(re.findall(r'https://anvadgrhanqewgxygisg\.supabase\.co/storage/v1/object/public/portfolio-assets/([0-9a-f-]{36})\.(png|jpg|jpeg|webp)',txt)))
mp=json.load(open('assets/cdn/map.json')) if os.path.exists('assets/cdn/map.json') else {}
new=0
for uid,ext in urls:
    if uid in mp: continue
    p=f'/tmp/orig/{uid}.{ext}'
    if not os.path.exists(p):
        urllib.request.urlretrieve(f"{HOST}/storage/v1/object/public/portfolio-assets/{uid}.{ext}",p)
    im=Image.open(p); im.load()
    if im.mode not in('RGB','RGBA'): im=im.convert('RGBA' if 'A' in im.getbands() or im.mode=='P' else 'RGB')
    w0=im.width; ws=[w for w in W if w<=w0] or []
    if not ws or ws[-1]<min(w0,1440): ws.append(min(w0,1440))
    for w in ws:
        h=round(im.height*w/w0); r=im.resize((w,h),Image.LANCZOS) if w!=w0 else im
        r.save(f'assets/cdn/{uid}-{w}.webp','WEBP',quality=72,method=5)
    mp[uid]=ws; new+=1
    json.dump(mp,open('assets/cdn/map.json','w'),separators=(',',':'))
    if time.time()-T0>LIMIT: break
json.dump(mp,open('assets/cdn/map.json','w'),separators=(',',':'))
print('mirrored',new,'total',len(mp))
