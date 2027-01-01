"""Opt-in ElevenLabs TTS for fixed Mendja content only, with local MP3 cache."""
import hashlib
from contextlib import contextmanager
import json
import os
import re
import threading
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parent
CATALOG = json.loads((ROOT / "audio_catalog.json").read_text(encoding="utf-8"))
PHYSIOLOGY_CATALOG = json.loads((ROOT / "physiology_catalog.json").read_text(encoding="utf-8"))
SERIES = json.loads((ROOT / "static" / "series.json").read_text(encoding="utf-8"))
# Only fixed catalogue strings can be requested, never journal entries.
SEGMENTS = {
    row["id"]: [f'{row["id"]}.{i}' for i in range(len(row["parts"]))]
    for row in SERIES
}
for row in SERIES:
    CATALOG["meditimi"][row["id"]] = " ".join(row["parts"])
    CATALOG["meditimi"].update(zip(SEGMENTS[row["id"]], row["parts"]))
LOCK = threading.Lock()
MAX_AUDIO = 24 * 1024 * 1024

class TTSError(Exception):
    def __init__(self,status,message):
        super().__init__(message)
        self.status=status

def provider_error(error, key):
    """Expose the provider's reason without echoing credentials or request bodies."""
    try:
        body = json.loads(error.read(16384))
    except (ValueError, OSError):
        body = {}
    detail = body.get("detail", body) if isinstance(body, dict) else {}
    if isinstance(detail, list):
        detail = detail[0] if detail else {}
    if isinstance(detail, str):
        detail = {"message": detail}
    if not isinstance(detail, dict):
        detail = {}
    code = detail.get("status") or detail.get("code") or detail.get("type")
    message = detail.get("message") or detail.get("msg")
    loc = detail.get("loc")
    if isinstance(loc, list):
        loc = ".".join(str(k) for k in loc if isinstance(k, (str, int)))
    parts = [v for v in (code, loc, message) if isinstance(v, str) and v]
    reason = " · ".join(parts) or "Kërkesa për audio dështoi."
    if key:
        reason = reason.replace(key, "[redacted]")
    reason = re.sub(r"(?i)(?:sk_|[a-f0-9]{32})[a-z0-9_-]*", "[redacted]", reason)
    reason = " ".join(reason.split())[:350]
    return TTSError(429 if error.code == 429 else 502, f"ElevenLabs HTTP {error.code}: {reason}")

def config(voice):
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if voice != "Grua":
        raise TTSError(400,"Zëri nuk u gjet.")
    voice_id = os.environ.get("ELEVENLABS_VOICE_FEMALE","").strip() or "DODLEQrClDo8wCz460ld"
    model = os.environ.get("ELEVENLABS_MODEL", "").strip() or "eleven_v4"

    if not re.fullmatch(r"[A-Za-z0-9_-]{1,100}", voice_id) or not re.fullmatch(r"[A-Za-z0-9_-]{1,100}", model):
        raise TTSError(503, "Konfigurimi i ElevenLabs është i pavlefshëm.")
    return key,voice_id,model

def cache_directory():
    return Path(os.environ.get("MENDJA_AUDIO_CACHE", str(ROOT/"audio_cache")))

def cached_audio(filename):
    if not re.fullmatch(r"[a-f0-9]{64}\.mp3", filename):
        return None
    path=cache_directory()/filename
    return path if path.is_file() and 0<path.stat().st_size<=MAX_AUDIO else None

def script_text(kind, item, voice):
    if not isinstance(kind,str) or not isinstance(item,str) or voice != "Grua":
        raise TTSError(400,"Audioja nuk u gjet.")
    if kind == "meditimi" and item in PHYSIOLOGY_CATALOG:
        text = PHYSIOLOGY_CATALOG[item]["body"]
    elif kind in CATALOG and item in CATALOG[kind]:
        text = CATALOG[kind][item]
    else:
        raise TTSError(400,"Audioja nuk u gjet.")
    return text


def audio_request(kind, item, voice):
    text=script_text(kind,item,voice)
    key,voice_id,model=config(voice)
    # No diary data, mood data, name, or arbitrary text leaves the server.
    # Albanian is not officially listed as supported: omit language_code for an experimental test.
    meditation = kind == "meditimi"
    # Give the whole meditation a single delivery cue, outside the visible transcript.
    if meditation and model in ("eleven_v4", "eleven_v4_turbo", "eleven_v3"):
        text = "[soft, relaxed, slightly lower register] " + text
    payload={"text":text,"model_id":model,"voice_settings":{"speed":0.75}}
    body=json.dumps(payload,ensure_ascii=False).encode("utf-8")
    directory=cache_directory()
    digest=hashlib.sha256(voice_id.encode()+b"\0"+body).hexdigest()
    return directory/(digest+".mp3"), key, voice_id, body


def reference(kind, item, voice):
    # A model or speed change alone must not trigger a paid regeneration.
    text = script_text(kind,item,voice)
    digest = hashlib.sha256((kind+"\0"+voice+"\0"+text).encode()).hexdigest()
    return cache_directory()/"refs"/(digest+".txt")


def local_recording(kind, item, voice):
    ref = reference(kind,item,voice)
    if ref.is_file():
        path = cached_audio(ref.read_text().strip())
        if path:
            return path
    # Adopt existing MP3s made by earlier versions.
    return cached_audio(audio_request(kind,item,voice)[0].name)


def remember(kind,item,voice,path):
    ref = reference(kind,item,voice)
    ref.parent.mkdir(parents=True,exist_ok=True)
    temp = ref.with_suffix(".tmp")
    temp.write_text(path.name)
    temp.replace(ref)


@contextmanager
def generation_lock(directory):
    # Serialize separate CLI launches on macOS/Linux as well as worker threads.
    with LOCK:
        directory.mkdir(mode=0o700,parents=True,exist_ok=True)
        with (directory/".generation.lock").open("a") as handle:
            if os.name == "posix":
                import fcntl
                fcntl.flock(handle,fcntl.LOCK_EX)
            yield


def prepare_audio(kind, item, voice):
    existing=local_recording(kind,item,voice)
    if existing:return existing
    file,key,voice_id,body=audio_request(kind,item,voice)
    # Completed files appear atomically. Never queue a hit behind the provider.
    if cached_audio(file.name):
        return file
    directory=file.parent
    with generation_lock(directory):
        existing=local_recording(kind,item,voice)
        if existing:return existing
        if not key:
            raise TTSError(503,"Vendos ELEVENLABS_API_KEY dhe rinis serverin.")
        request=Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
            data=body,headers={"xi-api-key":key,"Content-Type":"application/json","Accept":"audio/mpeg"},method="POST")
        try:
            with urlopen(request,timeout=120) as response:
                if not response.headers.get("Content-Type","").lower().startswith("audio/"):
                    raise TTSError(502,"ElevenLabs nuk ktheu audio.")
                audio=response.read(MAX_AUDIO+1)
        except HTTPError as error:
            raise provider_error(error,key) from None
        except (URLError,TimeoutError,OSError):
            raise TTSError(502,"Lidhja me ElevenLabs dështoi.") from None
        if not audio or len(audio)>MAX_AUDIO:
            raise TTSError(502,"Audioja e marrë është e pavlefshme.")
        directory.mkdir(mode=0o700,parents=True,exist_ok=True)
        temp=file.with_suffix(".tmp")
        temp.write_bytes(audio)
        os.chmod(temp,0o600)
        temp.replace(file)
        remember(kind,item,voice,file)
        return file

def recording_ids(row, voice):
    if voice != "Grua": raise TTSError(400,"Zëri nuk u gjet.")
    return [row["id"]]


def prepare_meditations(check_only=False, voices=("Grua",), topics=(), intros=False, limit=None):
    rows = [r for r in SERIES if (not topics or r["topic"] in topics)
            and (not intros or r["num"] == "01")]
    rows.sort(key=lambda row: int(row["num"]))
    pending = {}
    ready = 0
    for row in rows:
        for voice in voices:
            complete = True
            for item in recording_ids(row, voice):
                args = ("meditimi",item,voice)
                existing = local_recording(*args)
                if existing:
                    if not check_only and not reference(*args).exists():
                        remember(*args, existing)
                    continue
                complete = False
                path, _, _, body = audio_request(*args)
                pending[path] = (item, voice, len(json.loads(body)["text"]))
            ready += int(complete)
    chars = sum(p[2] for p in pending.values())
    print(f"Serien: {ready}/{len(rows)*len(voices)} komplett. Fehlend: {len(pending)} MP3s, {chars} Zeichen inklusive Sprechhinweisen.", flush=True)
    if check_only:
        return True
    if limit is not None and chars > limit:
        print(f"Zeichenlimit {limit} überschritten. Kein API-Aufruf.", flush=True)
        return False
    for index, (item, voice, _) in enumerate(pending.values(), 1):
        try:
            prepare_audio("meditimi", item, voice)
        except (TTSError, OSError) as exc:
            print(f"Vorbereitung gestoppt bei {item} ({voice}): {exc}", flush=True)
            return False
        print(f"MP3 {index}/{len(pending)} bereit: {item} ({voice})", flush=True)
    print("Alle ausgewählten Aufnahmen sind lokal verfügbar.", flush=True)
    return True
