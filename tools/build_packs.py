"""Build the optional play-only packs, independent of study records."""
import json, re
from pathlib import Path

root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
words=re.findall(r'\["([^"]+)", "[^"]+", "[^"]+"\]',html)
common=['index.html','images/home.webp','images/icon.png','pack.json']
packs=[]
for group,name,files in [
    (words[:24],'动物朋友',['friends.js?v=9','images/meadow.webp']),
    (words[85:109],'交通工具',['park.js?media=7','park.css?v=7','stories.js?v=2'])]:
    if group[0]=='cat':files.extend('images/book/'+k+suffix+'.webp' for k in ['cat','dog','duck'] for suffix in ['', '-cover'])
    files+=common
    for word in group:
        files.extend([f'images/cards/{word}.webp',f'audio/clips/{word}.mp3'])
        for k in ['',1,2,3]:
            action=f'audio/actions/{word}{k}.mp3'
            if (root/action).exists():
                files.append(action+('?v=2' if not k and group[0]=='cat' else ''))
    sounds='cat dog crunch roar chatter trumpet cow sheep pig quack hen frog' if group[0]=='cat' else 'sand lift engine airplane helicopter train'
    files.extend('audio/nature/'+s+'.mp3' for s in sounds.split())
    size=sum((root/f.split('?')[0]).stat().st_size for f in files if f!='pack.json')
    packs.append(dict(name=name,files=files,mb=round(size/1000000,2)))
(root/'pack.json').write_text(json.dumps(packs,ensure_ascii=False,indent=2)+'\n')
