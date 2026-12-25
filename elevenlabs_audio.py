"""Opt-in ElevenLabs TTS for fixed Mendja content only, with local MP3 cache."""
import hashlib
import json
import os
import re
import threading
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parent
CATALOG = json.loads((ROOT / "audio_catalog.json").read_text(encoding="utf-8"))
LOCK = threading.Lock()
MAX_AUDIO = 24 * 1024 * 1024

class TTSError(Exception):
    def __init__(self,status,message):
        super().__init__(message)
        self.status=status

def find_voice(key,name):
    matches={}
    token=None
    for _ in range(10):
        params={"search":name,"page_size":100}
        if token: params["next_page_token"]=token
        request=Request("https://api.elevenlabs.io/v2/voices?"+urlencode(params),headers={"xi-api-key":key,"Accept":"application/json"})
        try:
            with urlopen(request,timeout=30) as response:
                result=json.loads(response.read(4*1024*1024))
        except (HTTPError,URLError,TimeoutError,OSError,ValueError):
            raise TTSError(502,"ElevenLabs: kontrollo API key dhe lejen Voices Read.") from None
        for v in result.get("voices",[]):
            if v.get("name","").casefold()==name.casefold():
                matches[v["voice_id"]]=v
        token=result.get("next_page_token")
        if not result.get("has_more") or not token: break
    if len(matches)!=1:
        raise TTSError(503,"Zëri "+name+" nuk u gjet në mënyrë unike. Vendos Voice ID në konfigurim.")
    return next(iter(matches))

def config(voice):
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_FEMALE" if voice == "Grua" else "ELEVENLABS_VOICE_MALE", "DODLEQrClDo8wCz460ld" if voice == "Grua" else "CwhRBWXzGAHq8TQ4Fs17").strip()
    model = os.environ.get("ELEVENLABS_MODEL", "eleven_v3").strip()
    if not key:
        raise TTSError(503, "ElevenLabs nuk është konfiguruar.")
    if not voice_id: voice_id=find_voice(key,"Lauren" if voice=="Grua" else "Roger")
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

def prepare_audio(kind, item, voice):
    if not isinstance(kind,str) or not isinstance(item,str) or voice not in ("Grua", "Burrë") or kind not in CATALOG or item not in CATALOG[kind]:
        raise TTSError(400,"Audioja nuk u gjet.")
    text=CATALOG[kind][item]
    key,voice_id,model=config(voice)
    # No diary data, mood data, name, or arbitrary text leaves the server.
    # Albanian is not officially listed as supported: omit language_code for an experimental test.
    payload={"text":text,"model_id":model}
    body=json.dumps(payload,ensure_ascii=False).encode("utf-8")
    digest=hashlib.sha256(voice_id.encode()+b"\0"+body).hexdigest()
    directory=cache_directory()
    file=directory/(digest+".mp3")
    with LOCK:
        if file.is_file() and 0<file.stat().st_size<=MAX_AUDIO:
            return file
        request=Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
            data=body,headers={"xi-api-key":key,"Content-Type":"application/json","Accept":"audio/mpeg"},method="POST")
        try:
            with urlopen(request,timeout=120) as response:
                if not response.headers.get("Content-Type","").lower().startswith("audio/"):
                    raise TTSError(502,"ElevenLabs nuk ktheu audio.")
                audio=response.read(MAX_AUDIO+1)
        except HTTPError as error:
            if error.code in (401,403): raise TTSError(502,"Kontrollo API key dhe lejet e ElevenLabs.") from None
            if error.code==429: raise TTSError(429,"Kufiri i ElevenLabs është arritur. Provo më vonë.") from None
            if error.code in (400,422): raise TTSError(502,"ElevenLabs nuk pranoi tekstin, modelin ose zërin.") from None
            raise TTSError(502,"ElevenLabs nuk mundi të krijojë audion.") from None
        except (URLError,TimeoutError,OSError):
            raise TTSError(502,"Lidhja me ElevenLabs dështoi.") from None
        if not audio or len(audio)>MAX_AUDIO:
            raise TTSError(502,"Audioja e marrë është e pavlefshme.")
        directory.mkdir(mode=0o700,parents=True,exist_ok=True)
        temp=file.with_suffix(".tmp")
        temp.write_bytes(audio)
        os.chmod(temp,0o600)
        temp.replace(file)
        return file

def get_audio(kind,item,voice):
    return prepare_audio(kind,item,voice).read_bytes()
