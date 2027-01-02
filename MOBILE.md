# Mendja auf iOS und Android

Ohne gespeicherte Sitzung zeigen beide Apps beim Kaltstart die Anmeldeseite. „Vazhdo si vizitor“ öffnet Sot offline ohne Cloudkonto. Über Profili lässt sich die Anmeldung erneut öffnen. Bestehende Sitzungen überspringen die Auswahl. Abmelden führt zur Anmeldung zurück. Die Webversion am Python-Server bleibt getrennt.

## Einrichtung

1. Im Projektstamm mobile.example.json nach mobile.local.json kopieren. Die URL ohne abschließenden Schrägstrich und den Publishable Key aus dem Supabase-Dialog Connect einsetzen. Die Datei bleibt außerhalb von Git. Ohne Datei oder mit leerem Schlüssel bleibt die Anmeldung deaktiviert. Keine privaten Schlüssel in Apps einbauen.
2. Unter Authentication → URL Configuration exakt `com.feridtola.mendja://auth/callback` für die mobile Rückkehr erlauben. Die Clients verwenden PKCE und tauschen den Code direkt mit Supabase aus.
3. Unter Authentication → Providers E-Mail und Registrierungen erlauben. Die Registrierung nutzt E-Mail und Passwort mit der Standardvorlage „Confirm signup“ und Bestätigungslink. Bei Bestätigung auf einem anderen Gerät anschließend manuell mit dem Passwort anmelden. Für externe Nutzer eigenen SMTP-Versand konfigurieren und Zustellung testen.
4. Google als OAuth-Anbieter einrichten. Apple ist mit „Së shpejti“ gekennzeichnet und deaktiviert. „Vazhdo me Email“ öffnet und schließt die Felder für Anmeldung und Registrierung. Beim Schließen wird das Passwort verworfen. Bei beiden Anbietern die im Supabase-Dashboard angezeigte Callback-URL `https://PROJECT.supabase.co/auth/v1/callback` registrieren. Apple benötigt eine Services ID mit zugehöriger App ID, Google eine Webclient-ID. Die Anbieter-Secrets gehören nur in Supabase. Apple-Secret rechtzeitig vor Ablauf erneuern.
5. Die SQL-Migration in einem neuen Projekt einmal per SQL Editor oder CLI anwenden. Für die Kontolöschung zusätzlich die Edge Function aus dem Repository mit der Supabase CLI bereitstellen. Bei CLI-Nutzung im Projektstamm ausführen.

```sh
supabase login
supabase link --project-ref PROJECT
supabase db push
supabase functions deploy delete-account
```

PROJECT ist die Projekt-ID. Vor db push die Zielumgebung und die angezeigten Migrationen prüfen. Die Löschfunktion validiert das Benutzer-Token selbst über Auth. Sie nimmt keine fremde Benutzer-ID entgegen. Vor Veröffentlichung auch Widerruf von Apple-Autorisierungen und externe Löschseite für Google Play einrichten und testen.

## Geräte

iPhone wie in [ios/README.md](ios/README.md) vorbereiten. Nach jeder Konfigurationsänderung erneut importieren.

```sh
python3 ios/prepare.py
open ios/Mendja.xcodeproj
```

Android verwendet die lokale Weboberfläche in einer WebView mit gesperrten externen Seiten. Die Anmeldung läuft in einer separaten nativen Activity. Android Studio mit JDK 17 oder 18 und SDK 35 verwenden. Den Ordner android öffnen oder auf dem Mac im Projektstamm ausführen.

```sh
cd android
./gradlew assembleDebug
```

Python 3 und der lokale audio_cache werden beim Build verwendet. Alternativ MENDJA_AUDIO_CACHE auf den eigenen Cache setzen. Die Testdatei liegt unter android/build/outputs/apk/debug/Mendja-debug.apk. Kein Play-Store-Release. Vor Veröffentlichung Android-Zielversion, Gerätesicherung, Tagebuchsperre, Benachrichtigungen, Hintergrundwiedergabe und Store-Datenschutz prüfen. Diese Funktionen sind noch nicht mit iOS gleichgezogen.

## Datengrenze und Tests

* Lokal bleiben Tagebuch, Favoriten, Stimmung, Texte, Grafiken und Einstellungen. Sie gehören zum Gerät. Ein Kontowechsel trennt diese lokalen Daten nicht. Vor Weitergabe des Gerätes lokale Daten löschen. Abmelden entfernt den lokalen Anmeldenachweis. iOS verwendet die Keychain, Android verschlüsselt mit dem Keystore.
* In Supabase sind nur Auth einschließlich technischer Protokolle, ein privater MP3-Bucket und eine optionale Zugriffsfrist pro Benutzer vorgesehen. Keine Profilkopie. Der Gastmodus nutzt keine Supabase-Anmeldung.
* Beide Builds übernehmen ausschließlich vorhandene vollständige Aufnahmen auf den Plätzen 01 bis 07. 08 bis 10 bleiben lesbar. Die Migration erlaubt Premiumdateien nur bei gültiger serverseitiger Berechtigung. Für diese MP3-Dateien gibt es noch keine serverseitige Kaufprüfung, keinen automatischen Upload und keinen Premium-Download. Erst nach StoreKit- oder Play-Prüfung serverseitig eine Frist setzen. Keine Berechtigung aus frei editierbaren Benutzermetadaten übernehmen.
* Auf beiden Geräten im Flugmodus Gaststart und lokale Wiedergabe prüfen. Danach Registrierung mit Bestätigungslink, E-Mail-Anmeldung mit falschem und richtigem Passwort, OAuth-Abbruch, Rückkehr, Neustart, Abmeldung und Löschen eines Testkontos prüfen. Im Dashboard darf das Tagebuch nie erscheinen. Ohne Freigabe und nach Ablauf muss der Zugriff auf eine bekannte private Testdatei scheitern.

## Mendja Plus

Mit `freePreview: true` in `static/nature.js` sind alle 14 Karten auf „Sot“ für Gäste und angemeldete Nutzer kostenlos. Für den späteren Abo-Betrieb auf false setzen und die mobilen Pakete neu bauen. Dann zeigt „Sot“ heute und die nächsten sechs Tage. Die 14 albanischen Impulse
wiederholen sich nach zwei Wochen. Ein Tipp öffnet den vollständigen Text mit Bild und Quellenhinweis. Dabei startet kein Naturklang. Die sieben Klänge unter „Tingujt e natyrës“
bleiben kostenlos. Die App wiederholt lokale 60-Sekunden-Dateien für die
gewählte Dauer. Im Abo-Betrieb zeigt die Webversion nur die Vorschau der Plus-Karten.

| Laufzeit | App Store Connect | Google Play Console |
| --- | --- | --- |
| Monat | com.feridtola.mendja.monthly | mendja_monthly |
| Jahr | com.feridtola.mendja.yearly | mendja_yearly |

Beide Apple-Produkte in derselben Abogruppe auf gleicher Leistungsstufe
als automatisch verlängerbare Abos anlegen. Bei Google Play je Produkt
einen automatisch verlängerbaren Basisplan mit P1M bzw. P1Y aktivieren.
Preise, Länder und Beschreibung in den Stores pflegen. Vor Freigabe
Datenschutzlink und Vertragsangaben vervollständigen und Testkäufe mit
Sandbox bzw. Lizenztestern prüfen. Abbruch, ausstehende Zahlung,
Wiederherstellung, Verlängerung, Ablauf und Widerruf testen.

Diese erste Version prüft den Zugang lokal über StoreKit bzw. Google Play
und enthält die Texte im App-Paket. Die Inhalte sind im öffentlichen
Quellcode lesbar. Keine automatische Übertragung auf die andere Plattform.
Vor Verkauf die Play-Käufe serverseitig validieren und bei plattformübergreifendem
Zugriff beide Stores mit der Supabase-Berechtigung verknüpfen.
