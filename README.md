# Mendja

Eigenständiger Nachbau der albanischen Mendja-Webanwendung. Keine Base44-Abhängigkeit, keine npm-Installation.

## Start

1. Python 3.9 oder neuer installieren.
2. Terminal in diesem Ordner öffnen.
3. `python3 server.py` ausführen.
4. Im Browser `http://127.0.0.1:8000` öffnen.
5. Mit „Create one“ ein neues lokales Konto erstellen oder ohne Konto im Demo-Modus testen.

## Funktionen

- Fünf Hauptseiten und alle Unterseiten: acht Kategorien mit insgesamt 41 Praktiken, sechs Meditationen und sechs Reden.
- Albanische Oberfläche, responsive Karten, Navigation und Original-Startbild über Unsplash.
- Stimmungsauswahl mit lokal gespeicherter Historie; Empfehlungen, Atemtimer, Meditationszeitgeber und Lesestatus.
- Tagebuch mit Erstellen, Ändern und Löschen.
- Lokale Konten mit SQLite, PBKDF2-Passworthashes, zufälligen serverseitigen Sitzungen und HttpOnly-Cookies. Demo-Daten liegen ausschließlich im Browser.
- Albanische Vorlesefunktion via Web Speech API, falls ein albanischer System-/Browser-Zeichensatz bzw. eine albanische Stimme verfügbar ist.

## Grenzen dieser Version

Dieses Projekt ist ein neu entwickelter, visuell originalgetreuer Nachbau der beobachteten Oberfläche, keine Kopie des Base44-Quellcodes oder der Datenbank. Die tatsächliche Nutzerbasis, Google-Anmeldung, Base44-Daten, ursprüngliche Audiofiles und die vollständigen nicht sichtbaren Meditationsskripte sind nicht enthalten. Die geführten Meditationen verwenden ergänzte, kurze Texte; die Musik-Schaltfläche informiert darüber, dass originale Tondateien noch fehlen. Speech Synthesis ist abhängig vom Gerät und garantiert keine natürliche Stimme. Das Design nutzt die beobachteten Fonts Inter/Poppins über Google Fonts und das Originalbild über Unsplash; ohne Internet werden Ersatzschriften bzw. der Farbverlauf angezeigt. Die Tagesempfehlung ist vereinfacht.

Der Server bindet bewusst ausschließlich an localhost. Die Datenbank ist nicht verschlüsselt, enthält sensible Tagebuchdaten und ist nicht für öffentliche Nutzung freigegeben. Vor einer echten Veröffentlichung: HTTPS und Secure-Cookies, zuverlässige Rate Limits, sichere Passwortrücksetzung, verschlüsselte Speicherung/Backups, Nutzerverwaltung sowie Datenschutz- und fachliche Prüfung der Inhalte ergänzen. Keine vorhandenen Base44-Konten werden automatisch übernommen.

## Struktur

- server.py: lokaler HTTP- und API-Server
- static/index.html: Dokument
- static/style.css: Design
- static/data.js: Inhalte
- static/app.js: UI, Navigation, Wiedergabe, Timer und Formulare
- mendja.sqlite3: wird erst beim Start lokal erstellt, ist nicht Teil des Archivs

## ElevenLabs (optional)

Die API wird serverseitig angesprochen. Nur die 12 fest hinterlegten öffentlichen Inhalte werden übertragen, niemals Tagebucheinträge, Stimmung oder Benutzerdaten. Stimmen: **Lauren (Grua)** und **Roger (Burrë)**. Die Voice IDs sind voreingestellt.

Auf macOS im Terminal im Projektordner:

```zsh
read -s "ELEVENLABS_API_KEY?ElevenLabs API key: "
export ELEVENLABS_API_KEY
python3 server.py
```

Der Schlüssel bleibt in der aktuellen Terminal-Sitzung, die Eingabe wird nicht angezeigt. Verwende einen neuen API-Key mit minimalen Berechtigungen (Text to Speech für die voreingestellten IDs) und einem Kreditlimit. Optional kannst du die beiden IDs vor dem Serverstart über `ELEVENLABS_VOICE_FEMALE` und `ELEVENLABS_VOICE_MALE` setzen. Das Modell ist standardmäßig `eleven_v3` und mit `ELEVENLABS_MODEL` konfigurierbar.

Albanisch ist in der offiziellen Modell-Sprachliste nicht enthalten. Die Integration ist daher experimentell und nutzt automatische Spracherkennung ohne language_code. Bitte prüfe zunächst eine kurze Meditation mit beiden Stimmen. Erst bei Klick auf Dëgjo wird eine MP3 erzeugt; bereits erzeugte MP3s werden lokal im Ordner audio_cache gespeichert. Eine einmal erfolgreich erzeugte Aufnahme mit derselben Stimme, demselben Text und Modell wird wiederverwendet. API-Generierung kann Credits verbrauchen. Die Originalmusik ist weiterhin nicht enthalten. Die Meditationsskripte sind kurz und füllen nicht die komplette Timer-Dauer.

Die Live-API wurde ohne echte Zugangsdaten nicht geprüft. Bei fehlendem Schlüssel zeigt der Player eine Fehlermeldung. Der Server bleibt ausschließlich für lokale Nutzung gedacht.


## Updates über Git

Im geklonten Ordner den Server mit Ctrl+C beenden und im selben Terminal ausführen:

```sh
git pull --ff-only
python3 server.py --port 8001
```

Datenbank und audio_cache bleiben lokal. Für bestehende Installationen diese beiden Elemente bei gestopptem Server einmalig in den neuen Klon kopieren. Keine Schlüssel in Git speichern.

## Audioplayer

Nach Dëgjo erscheint der Browserplayer. Bei blockiertem Autostart ▶ drücken. Hap MP3 öffnet die Datei direkt. Shkarko MP3 lädt sie herunter. Der lokale Server unterstützt Teilabrufe der MP3-Dateien.
