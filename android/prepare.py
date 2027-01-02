"""Bundle only first-party UI and complete free recordings. No network or TTS."""
import json, re, shutil, sys
from pathlib import Path
here = Path(__file__).resolve().parent
root = here.parent
sys.path.insert(0,str(root))
import elevenlabs_audio as lib
from mobile_config import settings, free

out = here / 'build/mobileAssets'
if out.exists():
    shutil.rmtree(out)
static = out / 'static'
static.mkdir(parents=True)
icon = here / 'build/mobileRes/drawable-nodpi'
icon.mkdir(parents=True,exist_ok=True)
raw = icon.parent/'raw'
raw.mkdir(exist_ok=True)
shutil.copyfile(root/'static/qetesi.mp3',raw/'qetesi.mp3')
shutil.copyfile(root/'ios/Assets.xcassets/AppIcon.appiconset/Icon.png',icon/'mendja.png')
shutil.copyfile(root/'ios/Welcome.jpg',icon/'welcome.jpg')
shutil.copyfile(root/'ios/GoogleMark.png',icon/'google_mark.png')
(out/'mobile.json').write_text(json.dumps(settings(root)))
for src in (root/'static').iterdir():
    if src.name in ('nature.jpg','mendja-lake.jpg') or re.fullmatch(r'nature[0-6]\.mp3',src.name) or src.suffix in ('.html','.js','.css','.png','.svg','.json'):
        shutil.copyfile(src,static/src.name)
page = static/'index.html'
html = re.sub('<link [^>]*https://fonts[^>]*>', '',page.read_text())
page.write_text(html.replace('<head>', '''<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; form-action 'none'; base-uri 'none'"><script src="/static/device.js"></script>'''))
shutil.copyfile(here/'device.js',static/'device.js')
for row in lib.SERIES:
    row['textOnly'] = True
    if not free(row):
        continue
    for voice, label in [('Grua','lauren')]:
        ids = lib.recording_ids(row,voice)
        files = [lib.local_recording('meditimi',key,voice) for key in ids]
        if not files or not all(files):
            continue
        for key,file in zip(ids,files):
            if not re.fullmatch(r'[a-z0-9-]+(?:\.[0-9]+)?',key):
                raise ValueError(key)
            target = out/'audio/meditimi'/key
            target.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(file,target/(label+'.mp3'))
        row['textOnly'] = False
(static/'series.json').write_text(json.dumps(lib.SERIES,ensure_ascii=False),encoding='utf8')
