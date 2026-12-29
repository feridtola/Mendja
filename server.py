"""Local Mendja development server. Python 3.9+, no dependencies."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse
from http.cookies import SimpleCookie
import threading
import hashlib, hmac, json, os, re, secrets, sqlite3, time, argparse, mimetypes
from elevenlabs_audio import SERIES, prepare_meditations, local_recording, cached_audio, TTSError

ROOT=Path(__file__).resolve().parent
DB=Path(os.environ.get("MENDJA_DB", str(ROOT/"mendja.sqlite3")))
EMPTY={"listens":[],"favorites":[],"moods":[],"notes":[],"read":[]}
def db():
    c=sqlite3.connect(DB, timeout=10)
    c.row_factory=sqlite3.Row
    return c
def init():
    DB.parent.mkdir(parents=True,exist_ok=True)
    with db() as c:
        c.executescript("""CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,salt TEXT NOT NULL,password TEXT NOT NULL,state TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id INTEGER NOT NULL,expires INTEGER NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id));""")
    os.chmod(DB,0o600)
def password_hash(password,salt):
    return hashlib.pbkdf2_hmac("sha256",password.encode(),bytes.fromhex(salt),310000).hex()
def token_hash(token): return hashlib.sha256(token.encode()).hexdigest()
def available_tracks(voice):
    """Match the player's whole-file and segmented paths without generating audio."""
    def present(item):
        try:
            return bool(local_recording("meditimi",item,voice))
        except (OSError, UnicodeError, TTSError):
            return False
    result=[]
    for row in SERIES:
        item=row["id"]
        if (voice=="Grua" and present(item)) or (
            row["parts"] and all(present(f"{item}.{i}") for i in range(len(row["parts"])))
        ):
            result.append(item)
    return result


class Handler(BaseHTTPRequestHandler):
    def log_message(self,fmt,*args):
        # Do not log account or diary content.
        super().log_message(fmt,*args)
    def headers_common(self):
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com 'self'; img-src 'self' https://images.unsplash.com data:; script-src 'self'; connect-src 'self'; media-src 'self' blob:; frame-ancestors 'none'")
    def send_body(self, raw=None):
        # A browser can cancel while a clip is being generated or downloaded.
        # Limit handling to writes to this client, never to the TTS request.
        try:
            self.end_headers()
            if raw is not None:
                self.wfile.write(raw)
            return True
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
            return False

    def reply(self,status,data,cookie=None):
        raw=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status);self.headers_common()
        self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Cache-Control","no-store")
        if cookie:self.send_header("Set-Cookie",cookie)
        self.send_header("Content-Length",str(len(raw)));self.send_body(raw)
    def session_token(self):
        try:return SimpleCookie(self.headers.get("Cookie","")).get("mendja").value
        except (AttributeError,KeyError):return None
    def user(self):
        t=self.session_token()
        if not t:return None
        with db() as c:return c.execute("SELECT users.* FROM users JOIN sessions ON users.id=sessions.user_id WHERE token_hash=? AND expires>?",(token_hash(t),int(time.time()))).fetchone()
    def user_data(self,u):
        return {"user":{"name":u["name"],"email":u["email"]},"state":json.loads(u["state"])}
    def audio_response(self,filename,head=False):
        path=cached_audio(filename)
        if path is None:
            if head:
                self.send_response(404);self.send_body();return
            return self.reply(404,{"error":"Audioja nuk u gjet."})
        total=path.stat().st_size
        start,end=0,total-1
        status=200
        range_header=self.headers.get("Range")
        if range_header:
            match=re.fullmatch(r"bytes=(\d*)-(\d*)",range_header.strip())
            valid=bool(match and (match.group(1) or match.group(2)))
            if valid:
                if not match.group(1):
                    count=int(match.group(2))
                    start=max(0,total-count)
                    valid=count>0
                else:
                    start=int(match.group(1))
                    if match.group(2):end=min(end,int(match.group(2)))
                valid=valid and start<=end and start<total
            if not valid:
                self.send_response(416);self.headers_common()
                self.send_header("Content-Range",f"bytes */{total}")
                self.send_header("Content-Length","0");self.send_body();return
            status=206
        length=end-start+1
        self.send_response(status);self.headers_common()
        self.send_header("Content-Type","audio/mpeg")
        self.send_header("Accept-Ranges","bytes")
        self.send_header("Cache-Control","private, no-cache")
        self.send_header("Content-Length",str(length))
        if status==206:self.send_header("Content-Range",f"bytes {start}-{end}/{total}")
        if self.send_body() and not head:
            try:
                with path.open("rb") as f:
                    f.seek(start)
                    remaining=length
                    while remaining:
                        chunk=f.read(min(65536,remaining))
                        if not chunk:break
                        self.wfile.write(chunk);remaining-=len(chunk)
            except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                self.close_connection = True
    def local_mp3(self, p, head=False):
        match = re.fullmatch(r"/audio/(meditimi|fjalime)/([a-z0-9._-]+)/(lauren|roger)\.mp3", p)
        if match:
            kind, item, name = match.groups()
            try:
                path = local_recording(kind, item, "Grua" if name == "lauren" else "Burrë")
                if path:
                    return self.audio_response(path.name, head)
            except TTSError:
                pass
        self.send_response(404)
        self.headers_common()
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", "0")
        self.send_body()

    def do_HEAD(self):
        p=urlparse(self.path).path
        if p.startswith("/audio/"):return self.local_mp3(p, True)
        self.send_response(405);self.send_body()
    def do_GET(self):
        p=urlparse(self.path).path
        if p.startswith("/audio/"):return self.local_mp3(p)
        if p in ("/api/available/lauren","/api/available/roger"):
            voice="Grua" if p.endswith("/lauren") else "Burrë"
            return self.reply(200,{"ids":available_tracks(voice)})
        if p=="/api/session":
            u=self.user();return self.reply(200,self.user_data(u) if u else {"user":None,"state":EMPTY})
        if p.startswith("/api/"):return self.reply(404,{"error":"Nuk u gjet."})
        if p.startswith("/static/"):
            filename=(ROOT/p.lstrip("/")).resolve()
            if filename.parent!=ROOT/"static" or not filename.is_file():return self.reply(404,{"error":"Nuk u gjet."})
        else:filename=ROOT/"static/index.html"
        raw=filename.read_bytes();self.send_response(200);self.headers_common()
        self.send_header("Cache-Control","no-cache")
        self.send_header("Content-Type",(mimetypes.guess_type(str(filename))[0] or "application/octet-stream")+"; charset=utf-8");self.send_header("Content-Length",str(len(raw)));self.send_body(raw)
    def do_POST(self):
        p=urlparse(self.path).path
        origin=self.headers.get("Origin")
        if origin and urlparse(origin).netloc!=self.headers.get("Host"):return self.reply(403,{"error":"Kërkesë e palejuar."})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if n>1000000:return self.reply(413,{"error":"Shënimi është shumë i gjatë."})
            data=json.loads(self.rfile.read(n));assert isinstance(data,dict)
        except (ValueError,TypeError,AssertionError):return self.reply(400,{"error":"Kërkesë e pavlefshme."})
        if p=="/api/audio":return self.reply(410,{"error":"Rifresko faqen për të hapur MP3 lokale."})
        if p in ("/api/login","/api/register"):
            email=str(data.get("email","")).lower().strip();password=str(data.get("password",""))
            if len(email)>254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email) or len(password)>256:return self.reply(400,{"error":"Email ose fjalëkalim i pavlefshëm."})
            with db() as c:
                if p.endswith("register"):
                    name=str(data.get("name","")).strip()[:100]
                    if not name or len(password)<10:return self.reply(400,{"error":"Emri dhe të paktën 10 karaktere për fjalëkalimin."})
                    salt=secrets.token_hex(16)
                    try:c.execute("INSERT INTO users(email,name,salt,password,state) VALUES(?,?,?,?,?)",(email,name,salt,password_hash(password,salt),json.dumps(EMPTY)))
                    except sqlite3.IntegrityError:return self.reply(409,{"error":"Ky email është regjistruar."})
                u=c.execute("SELECT * FROM users WHERE email=?",(email,)).fetchone()
                if not u or not hmac.compare_digest(u["password"],password_hash(password,u["salt"])):return self.reply(401,{"error":"Email ose fjalëkalim i gabuar."})
                token=secrets.token_urlsafe(32)
                c.execute("DELETE FROM sessions WHERE expires<?",(int(time.time()),))
                c.execute("INSERT INTO sessions VALUES(?,?,?)",(token_hash(token),u["id"],int(time.time())+86400*7))
            return self.reply(200,self.user_data(u),"mendja="+token+"; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800")
        if p=="/api/logout":
            t=self.session_token()
            if t:
                with db() as c:c.execute("DELETE FROM sessions WHERE token_hash=?",(token_hash(t),))
            return self.reply(200,{"ok":True},"mendja=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0")
        u=self.user()
        if not u:return self.reply(401,{"error":"Hyr përsëri."})
        if p=="/api/state":
            try:
                if "favorites" not in data:
                    data["favorites"]=json.loads(u["state"]).get("favorites",[])
                if "listens" not in data:
                    data["listens"]=json.loads(u["state"]).get("listens",[])
                assert set(data)==set(EMPTY)
                assert isinstance(data["listens"],list) and len(data["listens"])<=500
                assert all(isinstance(x,dict) and isinstance(x.get("id"),str) and len(x["id"])<=160
                           and type(x.get("at")) is int and x["at"]>=0 for x in data["listens"])
                assert isinstance(data["favorites"],list) and len(data["favorites"])<=500
                assert all(isinstance(x,str) and len(x)<=160 for x in data["favorites"])
                assert all(isinstance(data[k],list) for k in EMPTY)
                assert len(data["notes"])<=500 and len(data["moods"])<=3650 and len(data["read"])<=100
                assert all(isinstance(x,dict) and isinstance(x.get("date"),str) and isinstance(x.get("value"),int) and 0<=x["value"]<=4 for x in data["moods"])
                assert all(isinstance(x,dict) and all(isinstance(x.get(k),str) for k in ["id","date","title","body"]) and len(x["body"])<=30000 and len(x["title"])<=120 for x in data["notes"])
                assert all(isinstance(x,str) and len(x)<=100 for x in data["read"])
            except (AssertionError,TypeError):return self.reply(400,{"error":"Të dhëna të pavlefshme."})
            with db() as c:c.execute("UPDATE users SET state=? WHERE id=?",(json.dumps(data,ensure_ascii=False),u["id"]))
            return self.reply(200,{"ok":True})
        return self.reply(404,{"error":"Nuk u gjet."})
if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--port",type=int,default=8000)
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument("--audio-status",action="store_true",help="Lokale MP3s ohne API-Aufruf prüfen")
    mode.add_argument("--prepare-audio",action="store_true",help="Fehlende Meditationen mit beiden Stimmen erzeugen (kostet ElevenLabs-Credits)")
    mode.add_argument("--sync-audio",action="store_true",help="Fehlende oder geänderte MP3s erstellen, dann beenden (verbraucht Credits)")
    parser.add_argument("--voice",choices=["lauren","roger","both"],default="both")
    parser.add_argument("--topic",action="append",choices=sorted({r["topic"] for r in SERIES}),default=[])
    parser.add_argument("--intros",action="store_true",help="Nur die erste Folge jeder ausgewählten Reihe")
    parser.add_argument("--max-characters",type=int,default=22000,help="Zeichenlimit vor dem ersten Aufruf, kein Credit-Limit")
    args=parser.parse_args()
    voices={"lauren":("Grua",),"roger":("Burrë",),"both":("Grua","Burrë")}[args.voice]
    options=dict(voices=voices,topics=args.topic,intros=args.intros,limit=args.max_characters)
    if args.sync_audio:
        raise SystemExit(0 if prepare_meditations(**options) else 1)
    if args.audio_status:
        prepare_meditations(check_only=True, **options)
        raise SystemExit
    init()
    server=ThreadingHTTPServer(("127.0.0.1",args.port),Handler)
    print(f"Mendja läuft auf http://127.0.0.1:{args.port}",flush=True)
    if args.prepare_audio:
        threading.Thread(target=prepare_meditations,kwargs=options,daemon=True).start()
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
