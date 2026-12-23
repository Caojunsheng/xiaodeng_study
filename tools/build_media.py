"""Export individual game assets from the gallery sheets and original recordings."""
import base64
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
images = root / 'images'
cards = images / 'cards'
cards.mkdir(exist_ok=True)
audio = root / 'audio'
clips = audio / 'clips'
clips.mkdir(exist_ok=True)

# Retain the exact tile order used by the SVG gallery. Dashes denote unused cells.
html = (root / 'index.html').read_text(encoding='utf-8')
for sheet, columns, keys in re.findall(r"sheet\('([^']+)',(\d+),'([^']+)'\);", html):
    with TemporaryDirectory() as tmp:
        subprocess.run(['convert', str(images / sheet), '-crop', '288x288', '+repage',
                        '-resize', '224x224', '-quality', '76', f'{tmp}/%d.webp'], check=True)
        for k, name in enumerate(keys.split()):
            if name != '-':
                (cards / f'{name}.webp').write_bytes((Path(tmp) / f'{k}.webp').read_bytes())

# Split losslessly. Old clients can still fetch the original paired JSON.
for source in audio.glob('*.json'):
    word, question = json.loads(source.read_text())
    for prefix, uri in [('', word), ('find-', question)]:
        assert uri.startswith('data:audio/mpeg;base64,')
        (clips / f'{prefix}{source.stem}.mp3').write_bytes(base64.b64decode(uri.split(',')[1], validate=True))

# Smaller sheets preserve the grid and SVG crop coordinates in the word list.
thumbs = images / 'thumbs'
thumbs.mkdir(exist_ok=True)
for sheet in images.glob('words-*.webp'):
    subprocess.run(['convert', str(sheet), '-resize', '50%', '-quality', '75',
                    str(thumbs / sheet.name)], check=True)
