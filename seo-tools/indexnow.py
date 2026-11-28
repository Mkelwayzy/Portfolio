# usage: python3 seo-tools/indexnow.py URL [URL...]   (no args = all urls.txt)
import json,sys,urllib.request
key=open('indexnow.key').read().strip()
urls=sys.argv[1:] or [u for u in open('urls.txt').read().split() if u]
body=json.dumps({"host":"mkelwayzy.vercel.app","key":key,"keyLocation":f"https://mkelwayzy.vercel.app/{key}.txt","urlList":urls}).encode()
for ep in ["https://api.indexnow.org/indexnow","https://www.bing.com/indexnow"]:
    try: print(ep,urllib.request.urlopen(urllib.request.Request(ep,body,{"Content-Type":"application/json; charset=utf-8"}),timeout=20).status)
    except Exception as e: print(ep,getattr(e,'code',e))
print(len(urls),"urls submitted")
