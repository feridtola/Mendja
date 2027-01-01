"""Generate complete Shqiponja tracks in rounds. Run locally with python3 lauren.py."""
import argparse
import getpass
import json
import os
import sys
from urllib.request import Request, urlopen
from urllib.error import URLError

from elevenlabs_audio import SERIES, TTSError, audio_request, local_recording, prepare_audio


def plan(topics=(), intros=False):
    for row in sorted(SERIES, key=lambda r: int(r["num"])):
        if intros and row["num"] != "01":
            continue
        if topics and row["topic"] not in topics:
            continue
        args = ("meditimi", row["id"], "Grua")
        if local_recording(*args):
            continue
        payload = json.loads(audio_request(*args)[3])
        yield row, len(payload["text"])


def balance():
    request = Request("https://api.elevenlabs.io/v1/user/subscription",
                      headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]})
    try:
        with urlopen(request, timeout=15) as response:
            data = json.load(response)
        return max(0, int(data["character_limit"]) - int(data["character_count"]))
    except (URLError, OSError, ValueError, TypeError, KeyError):
        return None


def render(jobs, budget):
    for row, cost in jobs:
        if cost > budget:
            print(f"Stopp vor {row['id']}. Benötigt: {cost}, Restbudget: {budget}.")
            return False
        print(f"{row['id']} · {cost} Zeichen", flush=True)
        prepare_audio("meditimi", row["id"], "Grua")
        budget -= cost
    print("Alle ausgewählten Shqiponja-Titel liegen als vollständige MP3s vor.")
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--intros", action="store_true", help="Nur Folge 01 jeder Kategorie, maximal 30.767 Zeichen")
    parser.add_argument("--status", action="store_true")
    parser.add_argument("--budget", type=int, help="Obergrenze in Zeichen für diesen Lauf")
    parser.add_argument("--topic", action="append", choices=sorted({r["topic"] for r in SERIES}), default=[])
    args = parser.parse_args()
    if args.intros:
        args.budget = min(30767, args.budget) if args.budget is not None else 30767
    jobs = list(plan(args.topic, args.intros))
    print(f"Noch {len(jobs)} Titel, {sum(n for _, n in jobs)} Zeichen.")
    if not args.intros: print("Davon Folgen 01 bis 03:", sum(n for r, n in jobs if int(r["num"]) <= 3))
    if args.status or not jobs:
        return 0
    if not os.environ.get("ELEVENLABS_API_KEY", "").strip():
        if not sys.stdin.isatty():
            raise SystemExit("ELEVENLABS_API_KEY fehlt.")
        os.environ["ELEVENLABS_API_KEY"] = getpass.getpass("ElevenLabs API-Schlüssel: ").strip()
    if not os.environ["ELEVENLABS_API_KEY"].strip():
        raise SystemExit("Kein Schlüssel eingegeben.")
    budget = balance()
    if budget is None:
        budget = args.budget
        if budget is None and sys.stdin.isatty():
            value = input("Guthaben nicht lesbar. Verfügbare Credits als ganze Zahl (leer = Abbruch): ").strip()
            budget = int(value) if value.isdecimal() else None
        if budget is None:
            raise SystemExit("Guthaben nicht lesbar. Bitte --budget angeben.")
    elif args.budget is not None:
        budget = min(budget, args.budget)
    print(f"Zeichenbudget für diesen Lauf: {budget}")
    if args.intros and sum(cost for _,cost in jobs) > budget:
        raise SystemExit("Das Budget reicht nicht für die fehlenden ersten Folgen. Keine Generierung gestartet.")
    return 0 if render(jobs, budget) else 2


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (TTSError, OSError) as exc:
        raise SystemExit(str(exc))
    except KeyboardInterrupt:
        raise SystemExit("Abgebrochen. Bereits fertige Titel bleiben gespeichert.")
