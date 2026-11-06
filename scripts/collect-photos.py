"""Download free-license search candidates; metadata is retained for attribution."""
import concurrent.futures, html, json, re, subprocess
from pathlib import Path
queries = ['earbuds','wallet','tote-bag','umbrella','notebook','reusable-water-bottle','hoodie-product']
def collect(query):
    url='https://unsplash.com/s/photos/'+query
    source=subprocess.check_output(['curl','-fsSL','--max-time','30',url]).decode()
    records=[]
    for fig in re.findall(r'<figure\b.*?</figure>',source,re.S):
        if 'href="https://unsplash.com/license"' not in fig: continue
        def meta(name):
            match=re.search(r'(?:itemProp|itemprop)="'+name+r'" (?:content|href)="([^"]+)"',fig)
            return html.unescape(match[1]) if match else ''
        image=re.search(r'https://images.unsplash.com/photo-[^?"&\s]+',fig)
        if not image: continue
        records.append({'query':query,'image':image[0]+'?auto=format&fit=max&w=900&q=82','source':meta('acquireLicensePage'),'author':meta('creditText'),'description':meta('description'),'license':'https://unsplash.com/license'})
    return records
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    records=[r for group in pool.map(collect,queries) for r in group]
Path('/tmp/findit-photo-candidates.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
for n,r in enumerate(records): print(n,r['query'],r['description'])
