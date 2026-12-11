# FrostPass – Abgabe für Hackstead: Winterfest

**Deadline: So 20.12.2026, 16:00 CST = 23:00 Uhr deutsche Zeit.** Plan: am Samstag abgeben, nicht am letzten Abend.

## Checkliste (was Devpost verlangt)

- [ ] Devpost-Account deines Sohnes, beim Hackathon angemeldet (13–18 Jahre, Team 1–4 Personen, Solo erlaubt)
- [ ] Projekt während des Hackathons gebaut (Bau-Start nach Beginn, Ideen vorher sind erlaubt) ✅ Start 11.12.
- [ ] **Demo-Video 3–5 Minuten** (Bildschirmaufnahme reicht), auf YouTube oder Vimeo hochladen
- [ ] **Code-Link:** github.com/swulfen13/frostpass → vor der Abgabe auf **Public** stellen
- [ ] **Live-Link:** App auf Vercel veröffentlichen (kostenlos), Demo-Link testen auf Handy + PC
- [ ] **Beschreibung:** was es macht, welche Tools, **was er selbst geschrieben hat**, was er gelernt hat
- [ ] Screenshots (3–5 Stück) in die Galerie
- [ ] Optional: kostenlose .xyz-Domain einlösen (unter 18: Eltern müssen sie registrieren, Code gilt bis 31.01.2027)

## Bewertung und was das für uns heißt

| Kriterium | Was die Jury will | Was wir zeigen |
|---|---|---|
| Kreativität | originell, überraschend | Türschild + Abkühlkurve + Einsatzroute in einem System. Insider-Fakt: Gasheizung fällt bei Stromausfall auch aus |
| Funktioniert es? | Jury muss es laufen sehen | Live-Link mit Demo-Wegweiser (3 Schritte, Code PFD-2), alles im Video live geklickt |
| Erklärung | klares Video, klare Beschreibung, ehrlich was selbst gemacht und welche Tools | Story statt Feature-Liste. Ehrlicher Abschnitt „What I built / what AI built“ |

## Ehrlichkeit bei KI (wichtig!)

KI ist erlaubt. Die Jury fragt aber ausdrücklich, *was selbst geschrieben* wurde. Ein sehr poliertes Projekt
von einem 15-Jährigen ohne ehrliche Erklärung wirkt unglaubwürdig und kostet Punkte bei „Erklärung“.

Darum: Dein Sohn sollte bis zur Abgabe **selbst echte Teile machen** und genau die nennen, z. B.
- eine eigene Funktion (z. B. das Vorlesen für Einsatzkräfte, ca. 30 Zeilen)
- die Demo-Daten / Stadt selbst umschreiben, eigene Texte
- Vercel-Veröffentlichung, Testen am Handy, Bugs finden
- Video, Sprecher-Stimme, Story, Beschreibung **selbst**
- Rechenmodell erklären können (Newtonsches Abkühlungsgesetz) – das ist ein starkes Lern-Thema

## Video-Skript (ca. 4 Minuten, Englisch)

| Zeit | Bild | Sprechtext (Idee, in eigenen Worten sprechen) |
|---|---|---|
| 0:00–0:20 | Schnee, Stromausfall-Nachrichten oder schwarzer Bildschirm | "Ice storm. Power's out. Inside one house: a grandpa on an oxygen machine. Does anyone outside know?" |
| 0:20–0:40 | Titel FrostPass | "FrostPass: one household profile, three moments – prepare, endure, rescue." |
| 0:40–1:20 | Profil + Türschild | Profil ausfüllen, Türschild mit QR, Checkliste, Druck als PDF (zweisprachig) |
| 1:20–2:10 | Stromausfall-Modus | Kurve erklären, Gasheizung-Fakt, „Oxygen battery empty in 1 h“, Check anfordern |
| 2:10–3:10 | Einsatzboard | Login PFD-2, „Uhr laufen lassen“ → Häuser werden rot, Liste sortiert sich, Reiter Route |
| 3:10–3:40 | QR scannen | Handy scannt Türschild → Infos in Sekunden |
| 3:40–4:10 | Extras schnell | 4 Sprachen, Offline-App, „We're OK“-Knopf, Nachbarschafts-Pate |
| 4:10–4:30 | Abschluss | was er gelernt hat, was als Nächstes kommt. "Nobody forgotten." |

## Beschreibung für Devpost (Entwurf, Englisch)

> Teile in [eckigen Klammern] muss dein Sohn selbst und ehrlich ausfüllen.

**Inspiration**
In a winter blackout, firefighters often don't know who is inside a house: a baby, a grandparent on oxygen,
a dog in the basement, where the gas valve is. In Germany many older people keep an "emergency tin" in the fridge
with a sticker on the door. FrostPass is the digital version of that idea, built for winter emergencies.

**What it does**
- **Prepare:** a household fills in one profile and gets a QR door pass (printable, bilingual) plus a winter checklist.
- **Endure:** blackout mode estimates how fast the home cools down (Newton's law of cooling, insulation, building type)
  and when it becomes dangerous: below 18 °C for vulnerable people, below 12 °C for everyone, oxygen batteries running out,
  the fridge warming up. Most heating systems (gas, oil, heat pumps) stop without electricity, which many people don't know.
  One tap asks responders for a check, another says "we're OK".
- **Rescue:** fire and ambulance units get a dispatch board with a town map, a list sorted by hours until danger,
  and a suggested route. Scanning the door pass shows everything in seconds, even without a server.
- Works in English, German, Spanish and French, on phone and desktop, and offline as an installable web app.

**How I built it**
React + Vite, plain CSS, the `qrcode` library, Open-Meteo for live weather. No backend: the demo stores data in the browser,
and the QR code carries the profile itself. AI tools: [Claude – what exactly it did, e.g. first version of the code and design].

**What I built myself**
[Ehrlich auflisten, z. B. eigene Funktion X, Tests, Video, Veröffentlichung, Texte …]

**Challenges**
[z. B. das Abkühlmodell verstehen, QR-Code mit vielen Daten scanbar halten, App in 4 Sprachen]

**What I learned**
[eigene Worte]

**What's next**
A real backend so households and units share data across devices, verified accounts for responders,
encrypted QR data with a PIN, and testing with a local fire brigade.

## Preise

| Platz | Preis |
|---|---|
| 1. | 400 $ + 1 Jahr Arcway Pro (300 $) + 3 Monate SigIQ.ai-Tutor + Zertifikat |
| 2. | 100 $ + 1 Jahr Arcway Core (100 $) + Zertifikat |
| 3. | 30 $ + 1 Monat Arcway Pro + Zertifikat |
| Extra | „Join a Hackstead Project“ (Mitarbeit an Open Source) und „Thin Air flight“ (je 1 Gewinner) |
| Alle | kostenlose .xyz-Domain für ein Jahr |

Keine Sonderkategorien (kein „Best Beginner“ o. Ä.) – es zählt nur die Gesamtwertung. Ziel: Platz 1.
