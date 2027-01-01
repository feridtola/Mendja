"""Inspect a built device app on macOS, before signing or after archiving."""
import json
import plistlib
import subprocess
import sys
from pathlib import Path

app = Path(sys.argv[1])
def check(test, name):
    if not test:
        raise SystemExit("Failed: " + str(name))

info = plistlib.loads((app / 'Info.plist').read_bytes())
privacy = plistlib.loads((app / 'PrivacyInfo.xcprivacy').read_bytes())
check(not privacy['NSPrivacyTracking'], 'tracking')
check(info['CFBundleIcons']['CFBundlePrimaryIcon']['CFBundleIconName'] == 'AppIcon', 'icon')
check(info['UIBackgroundModes'] == ['audio'], 'background')
check(info['NSFaceIDUsageDescription'], 'Face ID')
check(info['CFBundleSupportedPlatforms'] == ['iPhoneOS'], 'platform')
folder = app / 'Content'
rows = json.loads((folder / 'catalog.json').read_text(encoding='utf8'))
check(len(rows) == len({row['id'] for row in rows}) == 130, 'catalog')
check(len({row['topic'] for row in rows}) == 13, 'topics')
quotes = (folder / 'motivations.sq.txt').read_text(encoding='utf8').splitlines()
check(len(quotes) == len(set(quotes)) == 300 and all(quotes), 'daily messages')
allowed = {'qetesi.mp3','mobile.json','motivations.sq.txt','hero.png','tiles.png','body-mind.png','catalog.json','in.wav','out.wav'}
nature = json.loads((folder/'nature.json').read_text())
check(len(nature['sounds']) == 7 and len(nature['days']) == 14 and all(len(day)==5 for day in nature['days']), 'nature catalog')
allowed.update(['nature.json','nature.jpg']+[f'nature{i}.mp3' for i in range(7)])
allowed.update('nav-' + k + '.png' for k in ('sun','heart','buoy','compass','profile'))
for topic in {r['topic'] for r in rows}:
    covers = [r['cover'] for r in rows if r['topic'] == topic]
    check(len(set(covers)) == len(covers), topic)
    allowed.update(covers)
for row in rows:
    check(row['quote'] and row['title'] and all(row['parts']), row['id'])
    check(int(row['num']) <= 7 or not row['audio'], 'premium bundled')
    for voice, files in row['audio'].items():
        check(voice == 'Shqiponja' and files, voice)
        check(len(files) == 1, row['id'])
        allowed.update(files)
check(allowed == {file.name for file in folder.iterdir()}, 'missing or unexpected content')
for file in app.rglob('*'):
    check(not file.is_symlink() and file.suffix not in
          {'.py','.env','.sqlite','.db','.pem','.p12','.p8','.key','.js'} and
          file.name not in {'state.json','.env','audio_cache'}, file)
    if file.suffix in {'.mp3','.wav'}:
        subprocess.run(['afinfo', str(file)],check=True,stdout=subprocess.DEVNULL)
count = sum(bool(r['audio']) for r in rows)
print(info['CFBundleIdentifier'], info['CFBundleShortVersionString'], info['CFBundleVersion'])
print(f'{count}/{len(rows)} titles playable. {len(rows)-count} text only.')
check(all(not r['audio'] for r in rows if r.get('textOnly')), 'unexpected narration')
if any(not r.get('textOnly') for r in rows):
    check(count > 0, 'no recordings available, check MENDJA_AUDIO_CACHE')
if '--all-audio' in sys.argv:
    check(count == sum(int(r['num']) <= 7 for r in rows), 'incomplete audio library')
