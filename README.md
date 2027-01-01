# Mendja

[iPhone und Android mit optionaler Supabase-Anmeldung](MOBILE.md)

Eigenständiger Nachbau der albanischen Mendja-Webanwendung. Keine Base44-Abhängigkeit, keine npm-Installation.

## Start

1. Python 3.9 oder neuer installieren.
2. Terminal in diesem Ordner öffnen.
3. `python3 server.py` ausführen.
4. Im Browser `http://127.0.0.1:8000` öffnen.
5. Mit „Create one“ ein neues lokales Konto erstellen oder ohne Konto im Demo-Modus testen.

## Funktionen

- Elf Kategorien mit je zehn Titeln, darunter Pohime pozitive und Meditime të udhëhequra.
- Dunkle Oberfläche mit eigenem Mendja-Logo, Tagesempfehlung und eigenen botanischen SVG-Illustrationen. Die fünf Tabs sind Sot, Qetësi, SOS, Tema und Profili. SOS öffnet eine Liste mit Übungen und tätigt keinen Anruf.
- Stimmungsauswahl mit lokal gespeicherter Historie; Empfehlungen, Atemtimer, Meditationszeitgeber und Lesestatus.
- Tagebuch mit Erstellen, Ändern und Löschen.
- Lokale Konten mit SQLite, PBKDF2-Passworthashes, zufälligen serverseitigen Sitzungen und HttpOnly-Cookies. Demo-Daten liegen ausschließlich im Browser.
- Albanische Texte mit ElevenLabs und der lokalen Begleitmusik „Rainfall Serenity“ aus `static/qetesi.mp3`. Mit Muzika ein- und ausschaltbar.

## Grenzen dieser Version

Dieses Projekt ist ein neu entwickelter, visuell originalgetreuer Nachbau der beobachteten Oberfläche, keine Kopie des Base44-Quellcodes oder der Datenbank. Die tatsächliche Nutzerbasis, Google-Anmeldung, Base44-Daten, ursprüngliche Audiofiles und die vollständigen nicht sichtbaren Meditationsskripte sind nicht enthalten. Das Design nutzt die beobachteten Fonts Inter/Poppins über Google Fonts und lokale SVG-Illustrationen; ohne Internet werden Ersatzschriften bzw. der Farbverlauf angezeigt. Die Tagesempfehlung ist vereinfacht.

Der Server bindet bewusst ausschließlich an localhost. Die Datenbank ist nicht verschlüsselt, enthält sensible Tagebuchdaten und ist nicht für öffentliche Nutzung freigegeben. Vor einer echten Veröffentlichung: HTTPS und Secure-Cookies, zuverlässige Rate Limits, sichere Passwortrücksetzung, verschlüsselte Speicherung/Backups, Nutzerverwaltung sowie Datenschutz- und fachliche Prüfung der Inhalte ergänzen. Keine vorhandenen Base44-Konten werden automatisch übernommen.

## Struktur

- server.py: lokaler HTTP- und API-Server
- static/index.html: Dokument
- static/style.css: Design
- static/data.js: Inhalte
- static/explore.js: Tageskarten, Illustrationen, Menüs und durchsuchbare Wiedergabelisten
- static/app.js: UI, Navigation, Wiedergabe, Timer und Formulare
- mendja.sqlite3: wird erst beim Start lokal erstellt, ist nicht Teil des Archivs

## ElevenLabs (optional)

Die API wird serverseitig angesprochen. Nur die fest hinterlegten öffentlichen Texte werden übertragen, niemals Tagebucheinträge, Stimmung oder Benutzerdaten. **Shqiponja** verwendet die bisherige Lauren Voice ID und die bestehenden Cache-Schlüssel.

Auf macOS im Terminal im Projektordner:

```zsh
read -s "ELEVENLABS_API_KEY?ElevenLabs API key: "
export ELEVENLABS_API_KEY
python3 server.py --audio-status --intros
```

Der Schlüssel bleibt in der aktuellen Terminal-Sitzung, die Eingabe wird nicht angezeigt. Verwende einen neuen API-Key mit minimalen Berechtigungen (Text to Speech für die voreingestellten IDs) und einem Kreditlimit. Optional kannst du die ID vor dem Serverstart über `ELEVENLABS_VOICE_FEMALE` setzen. Das Modell ist für alle gesprochenen Inhalte standardmäßig `eleven_v4` und mit `ELEVENLABS_MODEL` konfigurierbar.

Mit `unset ELEVENLABS_MODEL` vor dem Serverstart gilt wieder der Standard. Gespeicherte Aufnahmen von v3 bleiben erhalten. 

Der Player lädt ausschließlich lokale MP3s. Die Hintergrundmusik läuft als separate Schleife. Beim Öffnen der mobilen App wird sie im normalen Tonmodus mit 24 % eingeblendet. Bei gestarteten Sprachaufnahmen läuft sie mit 14 %. Im Web beginnt sie mit der Wiedergabe. Die geschätzte Dauer wird nach der ersten Wiedergabe pro Stimme durch die gemessene Dauer ersetzt.

Die Live-API wurde ohne echte Zugangsdaten nicht geprüft. Der Player braucht keinen Schlüssel. Der Server bleibt ausschließlich für lokale Nutzung gedacht.


## Updates über Git

Im geklonten Ordner den Server mit Ctrl+C beenden und im selben Terminal ausführen:

```sh
git pull --ff-only
python3 server.py --port 8001
```

Datenbank und audio_cache bleiben lokal. Für bestehende Installationen diese beiden Elemente bei gestopptem Server einmalig in den neuen Klon kopieren. Keine Schlüssel in Git speichern.

## Audioplayer

Bei den Reden erscheint nach einem Tipp auf Play der Browserplayer. Bei blockiertem Autostart ▶ drücken. Hap MP3 öffnet die Datei direkt. Shkarko MP3 lädt sie herunter. Der lokale Server unterstützt Teilabrufe der MP3-Dateien.

## Texte und Ton

Die 130 Einträge aus den PDFs vom 30.12.2026 sind lesbar. Im lokalen Web erhält jede Folge einen Playbutton, sobald eine vollständige MP3 zum aktuellen Text vorliegt. Die mobilen Builds übernehmen vorhandene kostenlose Folgen 01 bis 07; Folgen 08 bis 10 bleiben gemäß der Premium-Regel lesbar.

1. `python3 lauren.py --intros --status` prüft die fehlenden ersten Folgen offline.
2. `python3 lauren.py --intros` fragt bei Bedarf verdeckt nach dem ElevenLabs-Schlüssel. Maximal 30.767 Zeichen, keine weiteren Folgen. Fertige MP3s bleiben im lokalen `audio_cache` und werden bei Wiederholung übersprungen.
3. `python3 ios/prepare.py` übernimmt die Aufnahmen für Xcode. Android übernimmt sie beim nächsten Build. Die Web-App nach dem Lauf neu laden.

Die Wiedergabe verwendet ausschließlich lokale MP3s. Die Sekundenwerte sind Schätzungen aus den PDFs. Die Begleitmusik und die sieben Naturklänge bleiben verfügbar. Die Anleitungen zur Sprachgenerierung unten sind optional und kostenpflichtig.

Die albanischen Texte sind eigenständig verfasst. Anregungen für die Übungen geben [WHO, Doing What Matters in Times of Stress](https://www.who.int/publications/i/item/9789240003927) und die NHS Beiträge zu [Sorgen](https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/), [Trauer](https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/grief-bereavement-loss/), [Ärger](https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anger/) und [Beziehungen](https://www.nhs.uk/every-mind-matters/lifes-challenges/maintaining-healthy-relationships-and-mental-wellbeing/).

Für Shqiponja gilt bei Meditationen und Reden das Tempo 0,75. Bei Eleven v4, v4 Turbo und v3 erhält jede Meditation zusätzlich die Anweisung, sanft, entspannt und in etwas tieferer Lage zu sprechen. Die tatsächliche Tonlage kann variieren.

Inhaltliche Anregungen für die eigenen albanischen Texte waren die Visualisierung bei [Jay Shetty](https://news.jayshetty.me/products/meditation-101), der Einstieg in kleinen Schritten bei [Mel Robbins](https://www.melrobbins.com/episode/episode-377/) und der lösungsorientierte Blick von [Les Brown](https://www.lesbrown.com/).

## Shqiponja als durchgehende MP3

Für die 20 neuen Texte aus „Simptomat“ und „Sistemi nervor“ prüft `python3 lauren.py --topic simptomat --topic sistemi-nervor --status` den Bedarf. Ohne `--status` werden nur die fehlenden Lauren-Aufnahmen dieser Auswahl mit ElevenLabs erstellt und lokal gespeichert. Das verbraucht Credits.

`python3 lauren.py --status` prüft die fehlenden Titel kostenlos. `python3 lauren.py` erstellt eine MP3 pro Titel in Reihenfolge der Folgennummern über alle 13 Kategorien. Der Lauf liest das verfügbare Kontingent oder fragt bei fehlendem Lesezugriff nach dem verfügbaren Zeichenbudget. Mit `--budget 5000` lässt sich dieser Lauf zusätzlich begrenzen. Der bisherige Grenzwert von 22.000 gilt nur für server.py. Das Zeichenbudget setzt einen Credit pro Zeichen voraus und berücksichtigt keine parallele Nutzung. Ein erneuter Start überspringt fertige Titel.

## Die 13 Audioserien lokal speichern

`python3 server.py --audio-status` zählt vorhandene und fehlende Aufnahmen für Shqiponja ohne Internetzugriff.

Vor dem Erzeugen die Auswahl ohne Kosten prüfen. Anschließend den gewünschten Auftrag mit gesetztem Schlüssel starten.

```sh
python3 server.py --audio-status --intros
python3 server.py --sync-audio --intros --max-characters 30767
python3 server.py --port 8001
```

`--intros` wählt die 13 ersten Beiträge. Alternativ z.B. `--topic ankthi --topic panika --voice lauren`. Ohne Filter sind alle 130 Titel ausgewählt. Nur explizite Aufträge mit `--sync-audio` oder dem bisherigen Hintergrundmodus `--prepare-audio` verwenden ElevenLabs. Bei mehr als 22.000 fehlenden Zeichen wird der gesamte Auftrag abgelehnt. `--max-characters` ändert die Grenze pro Auftrag. Sie ist kein Kontolimit. Bei Abbruch denselben Befehl wiederholen. Keine zwei Aufträge gleichzeitig starten.

Der Ordner `audio_cache/refs` ordnet Text und Stimme den fertigen Dateien zu. Bitte die gesamte Ablage sichern. Änderungen an Titel oder Reihenfolge benötigen keine Sprachgenerierung. Fehlende oder geänderte Abschnitte werden beim nächsten expliziten Abgleich erzeugt.

Der lokale Server spielt vorhandene Dateien auch ohne API-Schlüssel oder Internet ab. Behalte dafür dieselben Einstellungen für Stimme, Modell und Cache-Verzeichnis. Das Verzeichnis `audio_cache` liegt standardmäßig im Projekt und bleibt außerhalb von Git. Mit `MENDJA_AUDIO_CACHE` kannst du einen anderen lokalen Pfad festlegen. Das Klavier wird während der Wiedergabe im Browser erzeugt.

### Katalog

Die Startseite und die Themenübersicht verwenden die 13 Reihen aus `static/series.json`. Jeder Eintrag enthält die nummerierten Texte, die geschätzte Gesamtdauer in Sekunden. Für Shqiponja lädt der Browser die vollständige MP3 oder vorhandene Abschnitte. Beim normalen Start und beim Abspielen entstehen keine API-Kosten.

Unter Qetësi → Arkivi bleiben bisherige Beiträge verfügbar. Der Status und die Vorabgenerierung beziehen sich nur auf die neuen Reihen. Die alten MP3s bleiben erhalten.
