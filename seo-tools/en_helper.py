import json,os
def save(d):
    """Save English version to src/seo/articles-en/<slug>.json. Fields: slug,title,desc,kw,imgAlt,cat,lead,sections[{h,p,ul,ol}],faq,sources(same URLs as Arabic)."""
    d['words']=sum(len(x.split()) for x in [d['lead']]+[p for s in d['sections'] for p in s.get('p',[])+s.get('ul',[])+s.get('ol',[])])
    os.makedirs('src/seo/articles-en',exist_ok=True)
    json.dump(d,open('src/seo/articles-en/'+d['slug']+'.json','w'),ensure_ascii=False,indent=1)
