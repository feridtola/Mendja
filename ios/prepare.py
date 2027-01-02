"""Create an offline bundle without calling a speech provider."""
import json
import re
import shutil
import sys
import subprocess
import os
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent
sys.path.insert(0, str(root))
import elevenlabs_audio as lib
from mobile_config import settings, free

source = root / 'static'
lines = json.loads((source / 'daily.js').read_text(encoding='utf8')
                   .split('const dailyLines=', 1)[1].split(';', 1)[0])
out = here / 'Content'
seen = set()
total = 0
with tempfile.TemporaryDirectory(dir=here, prefix='.build') as temp:
    stage = Path(temp) / 'Content'
    stage.mkdir()
    (stage / "mobile.json").write_text(json.dumps(settings(root)))
    for name in ['qetesi.mp3', 'mendja-lake.jpg', 'tiles.png', 'body-mind.png']:
        shutil.copyfile(source / name, stage / name)
    nature = json.loads((source/'nature.js').read_text().split('const natureData = ',1)[1].split('};',1)[0]+'}')
    (stage/'nature.json').write_text(json.dumps(nature))
    shutil.copyfile(source/'nature.jpg',stage/'nature.jpg')
    for i in range(len(nature['sounds'])):
        shutil.copyfile(source/f'nature{i}.mp3',stage/f'nature{i}.mp3')
    messages = here / 'motivations.sq.txt'
    quotes = messages.read_text(encoding='utf8').splitlines()
    if len(quotes) != 300 or len(set(quotes)) != 300 or not all(q.strip() for q in quotes):
        raise ValueError('Expected 300 distinct daily messages')
    shutil.copyfile(messages, stage / messages.name)
    import math, struct, wave
    for cue, base, shift in [('in', 330, 110), ('out', 440, -110)]:
        with wave.open(str(stage / (cue + '.wav')), 'wb') as sound:
            sound.setparams((1, 2, 22050, 0, 'NONE', 'NONE'))
            sound.writeframes(b''.join(struct.pack('<h', int(3500 * math.sin(math.pi*t)**2 *
                math.sin(math.tau*(base*t + shift*t*t/2)))) for t in (i/22050 for i in range(22050))))
    # Reuse the web artwork at build time. No web runtime or network on iOS.
    env = os.environ.copy()
    if Path('/Applications/Xcode.app/Contents/Developer').exists():
        env.setdefault('DEVELOPER_DIR', '/Applications/Xcode.app/Contents/Developer')
    subprocess.run(['xcrun', 'swift', str(here / 'Artwork.swift'), str(source), str(stage)],
                   env=env, check=True)
    mapping = json.loads((stage / 'mapping.json').read_text())
    (stage / 'mapping.json').unlink()
    for row in lib.SERIES:
        row['cover'] = mapping[row['id']]
        key = row['id']
        if not re.fullmatch('[a-z0-9-]+', key) or key in seen or not row['parts']:
            raise ValueError(key)
        seen.add(key)
        row['quote'] = lines[row['topic']][int(row['num']) - 1]
        row['audio'] = {}
        row['textOnly'] = True
        for voice, name in [('Grua', 'Shqiponja')]:
            if not free(row):
                continue
            files = [lib.local_recording('meditimi', item, voice)
                     for item in lib.recording_ids(row, voice)]
            if not files or not all(files):
                continue
            tracks = []
            for n, file in enumerate(files):
                filename = f'{key}-{name}-{n}.mp3'
                shutil.copyfile(file, stage / filename)
                tracks.append(filename)
            row['audio'][name] = tracks
            row['textOnly'] = False
            total += 1
    if not seen:
        raise ValueError('Empty catalog')
    (stage / 'catalog.json').write_text(json.dumps(lib.SERIES, ensure_ascii=False), encoding='utf8')
    if out.exists():
        if not (out / 'catalog.json').is_file():
            raise ValueError('Unknown Content directory')
        out.rename(Path(temp) / 'old')
    stage.rename(out)
print(f'{len(seen)} texts, {total} complete voice tracks, {sum(bool(r["audio"]) for r in lib.SERIES)} playable titles')
