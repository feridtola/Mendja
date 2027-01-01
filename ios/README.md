# Mendja für iPhone

Eigenständiges SwiftUI-Projekt für iOS ab 17.0, mit lokalem Gastmodus und optionaler Anmeldung über Supabase. Siehe [Mobile Einrichtung](../MOBILE.md). Die Webversion bleibt separat. Tagebuch, Einstellungen und Favoriten werden nicht mit der Webversion synchronisiert. Die Stimmung bleibt nur in der laufenden Ansicht. Version 1.0, Build 1, vorgeschlagene Bundle-ID `com.feridtola.mendja`.

## Auf dem eigenen iPhone testen

Im Mac-Projekt mit dem vorhandenen lokalen audio_cache ausführen.

```sh
cd ~/Desktop/Mendja-Git
git pull --ff-only
python3 ios/prepare.py
open ios/Mendja.xcodeproj
```

Die untere Leiste zeigt Sot, Favoritet, SOS, Kategoritë und Profili. Die Atemübungen findest du unter Kategoritë → Frymëmarrja → Qetësi. Beim Update vor Cmd+R unbedingt erneut python3 ios/prepare.py ausführen. Der Import benötigt macOS mit Xcode und rendert die Landschaften und Menüzeichen aus dem Webprojekt für die Offline-App. Artwork.swift wird nur auf dem Mac ausgeführt. Ein abweichender Cache lässt sich mit MENDJA_AUDIO_CACHE auswählen. Die Ausgabe ios/Content wird beim nächsten Lauf ersetzt. Dort keine Originale ablegen. Nach jeder Änderung an Texten oder Audios erneut vorbereiten und die Anzahl prüfen. Ein frischer Clone enthält die öffentliche Hintergrundmusik, aber keine privaten Sprachaufnahmen. Der Import kopiert `static/qetesi.mp3` in die App. Unter „Profili“ lässt sich „Muzika në sfond“ dauerhaft abschalten. Die Kacheln folgen der Reihenfolge von static/series.json. Bei neuen Kategorien auch Bildzuordnung und Sollzahlen in verify.py anpassen.

1. In Xcode unter Settings, Accounts den eigenen Apple Account hinzufügen.
2. Unter Targets, Mendja, Signing & Capabilities das eigene Team wählen. Automatic Signing aktiv lassen. Bundle-ID vor der ersten Registrierung auf Verfügbarkeit und Zugehörigkeit prüfen. Für Test und Veröffentlichung möglichst dasselbe Team und dieselbe Kennung verwenden.
3. iPhone per Kabel verbinden, entsperren, dem Mac vertrauen, bei Aufforderung Entwicklermodus aktivieren. Gerät oben in Xcode auswählen und mit Cmd+R starten.
4. Signaturdaten, private Schlüssel und Aufnahmen nicht ins öffentliche Repository übernehmen.

## Release technisch prüfen

```sh
export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
python3 ios/prepare.py
xcodebuild -project ios/Mendja.xcodeproj -scheme Mendja -configuration Release -destination 'generic/platform=iOS' -derivedDataPath "$PWD/ios/build" CODE_SIGNING_ALLOWED=NO build
python3 ios/verify.py ios/build/Build/Products/Release-iphoneos/Mendja.app
```

Optional mit `--all-audio` alle 130 Titel mit mindestens einer Stimme verlangen. Ohne diesen Schalter sind reine Lesetexte zulässig. Die Prüfung kontrolliert das Dateiinventar und Audioformate, keine inhaltliche Übereinstimmung. Den signierten Archivinhalt mit demselben Skript unter ARCHIV.xcarchive/Products/Applications/Mendja.app prüfen.

## Checkliste vor der Freigabe

- [ ] Vertriebsrechte für alle Aufnahmen inklusive Tarif und Stimmrechte zum Erstellungszeitpunkt, Texte, Grafiken und Marken dokumentieren. Ungeklärte Medien vor dem Import aussortieren.
- [ ] Albanische Texte und tatsächliche Aufnahmen zu Panik, Symptomen, Nervensystem und Atemübungen fachlich gegenprüfen. Belege für gesundheitsbezogene Angaben in der App ergänzen. Keine Diagnose, Behandlung oder garantierte Wirkung versprechen. Notfallhinweise für Zielmärkte prüfen.
- [ ] Öffentliche HTTPS-Seiten für Datenschutz und Support mit echter verantwortlicher Person und Kontakt bereitstellen. Entwurf in STORE.md anpassen. In Profili den Datenschutztext um Betreiber, Kontakt und Link ergänzen. Datenschutzbericht im Xcode Organizer prüfen, App Privacy für die tatsächliche Releaseversion beantworten. Bei Analyse, Cloud, Login oder Drittanbietern neu bewerten.
- [ ] Auf kleinem und großem iPhone sowie im iPad-Kompatibilitätsmodus testen. Schriftvergrößerung, VoiceOver, Kontrast, Bildausschnitte und Navigation prüfen. Nach Neustart ist keine Stimmung vorausgewählt. Bei Shumë keq erscheinen Panika, Sistemi nervor und Pohime pozitive.
- [ ] Flugmodus, Wiedergabe beider Stimmen, Segmentwechsel, Titelende, Sperrbildschirm, Anruf, Kopfhörerwechsel, Atemrhythmus, Abbruch, Erinnerungen mit und ohne Erlaubnis, Gerätecode, Face ID, App-Wechsel, Löschen und Update mit Testdaten prüfen. Tagebuch hat eine lokale Zugriffssperre, keine separate Verschlüsselung mit eigenem Passwort.
- [ ] Apple Developer Program für Vertrieb, Verträge, EU-Händlerstatus, Zielmärkte, Altersfreigabe, Inhaltsrechte, Exportkontrolle und aktuelle SDK-Vorgaben prüfen. App in App Store Connect mit identischer Bundle-ID anlegen. Verfügbare Metadatensprache wählen. Support, Datenschutz, Screenshots echter Geräteansichten, Review-Kontakt und Beschreibung hinterlegen.
- [ ] Für jeden Upload Buildnummer erhöhen. In Xcode ein generisches iOS-Gerät auswählen, Product → Archive, Organizer → Validate App, Distribute App → App Store Connect. Erst intern in TestFlight testen. Abstürze, Datenschutz und Rückmeldungen prüfen. App Review und manuelle Veröffentlichung getrennt freigeben.

[Apple Review](https://developer.apple.com/app-store/review/guidelines/) · [SDK und Einreichung](https://developer.apple.com/app-store/submitting/) · [Datenschutz](https://developer.apple.com/app-store/app-privacy-details/) · [TestFlight](https://developer.apple.com/testflight/)

## Tagesnachrichten

Die 300 albanischen Sprüche stehen zeilenweise in `ios/motivations.sq.txt`. Nach Änderungen erneut `python3 ios/prepare.py` ausführen. Im Profil unter „Frymëzim ditor“ die Uhrzeit wählen und „Mesazhe motivuese“ aktivieren. Bei einer späteren Zeitänderung „Ruaj orën“ antippen. Die bisherige Erinnerung um 19 Uhr wird beim Öffnen ersetzt, wenn sie aktiviert war. Die App plant einmalige lokale Mitteilungen für 60 Tage, füllt sie beim Aktivieren der App auf und bestimmt den Spruch anhand des örtlichen Kalendertags. Ohne erneutes Öffnen endet der Versand nach dem letzten geplanten Tag.

Gerätetest mit einer Uhrzeit zwei Minuten in der Zukunft durchführen. Mitteilungen erlauben, Bildschirm sperren und den Text prüfen. Bei einem zweiten Test in der geöffneten App sollte das Banner erscheinen. Beim Verschieben einer bereits vergangenen Sendezeit wird erst am Folgetag wieder gesendet. Auch das Abschalten prüfen. Auf „Sot“ aus einer Detailseite, von „Kategoritë“ und bei bereits aktivem Starttab tippen. Die Startseite soll jeweils ohne offene Unterauswahl erscheinen.
