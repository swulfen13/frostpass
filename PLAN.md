# FrostPass – Plan & Design-Grundidee

Hackathon: **Hackstead: Winterfest** (Devpost), Thema *Winter Emergency Services*.
Abgabe: **20.12.2026, 16:00 CST = 23:00 Uhr deutsche Zeit**.
Pflicht: laufendes Projekt, 3–5 Min. Demo-Video, GitHub-Repo, Live-Link, Beschreibung
(was gebaut, welche Tools, was selbst geschrieben, was gelernt).

## Die Idee in einem Satz

**Ein Haushaltsprofil, drei Momente:** Familien tragen einmal ein, wer bei ihnen wohnt und was er braucht.
Daraus entstehen ein QR-Notfallpass für die Haustür, ein Blackout-Rechner für den Stromausfall
und ein Einsatzboard, auf dem Feuerwehr und Rettungsdienst sehen, wo sie zuerst hinmüssen.

| Moment | Wer | Funktion |
|---|---|---|
| **Vorbereiten** | Haushalt | Profil anlegen → QR-Türschild (digitale „Notfalldose“) |
| **Durchhalten** | Haushalt | Blackout-Modus: Wie lange bleibt es warm? Wann wird es gefährlich? → „Check anfordern“ |
| **Retten** | Einsatzkräfte | Anmeldung als Einheit → Einsatzkarte + Prioritätenliste → QR scannen → alle Infos sofort |

## Roter Faden für die Demo (Video-Story)

1. Eisregen, Stromausfall in „Pinecrest“ (fiktive Stadt).
2. Familie Weber öffnet FrostPass → Blackout-Modus: Opa braucht ein Sauerstoffgerät, Akku hält 3 Std.,
   Wohnung fällt in 5 Std. unter 18 °C → App wird rot → „Check anfordern“.
3. Schnitt zur Feuerwehr: Einsatzboard, Uhr-Regler läuft vor, Häuser färben sich rot,
   Liste sortiert sich um. Weber steht oben.
4. Vor Ort: QR-Code an der Tür scannen → „3 Personen · 1 bettlägerig · Sauerstoff · Hund im Keller · Gashahn: Keller links“.
5. Abschluss: „One profile. Three moments. Nobody forgotten.“

## Design-Grundidee (warum es so aussieht)

**Vorbild aus der echten Welt:** die *Notfalldose* (gelbe Dose im Kühlschrank mit Aufkleber an der Tür)
und das *Einsatzleitstellen-Board*. FrostPass ist die digitale Version von beidem.

1. **Zwei Räume, eine Sprache.**
   - Haushalt = *Tag*: Schneeweiß, ruhige Typo, große Knöpfe. Menschen sind gestresst → eine Sache pro Bildschirm.
   - Einsatzkräfte = *Nacht*: dunkles Graphit, dicht, alles auf einen Blick. Profis wollen Dichte, keine Erklärungen.
2. **Ampel-Sprache überall gleich:** Blau = ok, Bernstein = beobachten, Rot = kritisch.
   Der Haushalt sieht dieselbe Farbe wie die Feuerwehr → beide reden über das Gleiche.
3. **Zeit statt Prozent.** Risiko wird immer als „noch X Stunden bis …“ gezeigt, nie als abstrakte Punktzahl.
   Zeit versteht jeder, und Einsatzkräfte planen in Zeit.
4. **Das Türschild ist das Herzstück.** Es ist das eine Objekt, das man sich merkt: groß, druckbar, mit QR.
5. **Signalfarbe Rot-Orange** (#e5482d) wie Rettungsfahrzeuge, nur für das, was zählt.
6. **Schrift:** Archivo (kräftig, wie Beschilderung) für Überschriften und Zahlen, Inter für Text.

## Technik

- Vite + React, eine Web-App (läuft am Handy und am PC, später als PWA installierbar).
- `src/store.js` = Datenschicht. Die Demo speichert bewusst nur im Browser (localStorage), kein Backend.
  Später kann man es gegen eine Datenbank tauschen, damit Haushalt und Feuerwehr auf verschiedenen
  Geräten dieselben Daten sehen.
- `src/i18n.js` = alle Texte in Englisch, Deutsch, Spanisch, Französisch. Neue Sprache = Block kopieren.
- `src/model.js` = Rechenlogik (Abkühlkurve, Risiko, Priorität). Gut testbar, gut erklärbar im Video.
- QR enthält das Profil direkt im Link → zum Lesen ist kein Server und keine Datenbank nötig.

## Rechenmodell (Blackout)

- Innentemperatur fällt nach Newtons Abkühlungsgesetz: `T(t) = T_außen + (T_start − T_außen) · e^(−t/τ)`
- τ (Zeitkonstante): schlecht gedämmt 10 h, mittel 20 h, gut 40 h; Wohnung ×1,4 (Nachbarn wärmen mit).
- Achtung, Insider-Detail: **Gas-, Öl-Heizung und Wärmepumpe fallen bei Stromausfall auch aus**
  (Pumpe/Zündung brauchen Strom). Nur Holzofen heizt weiter.
- Schwellen: 18 °C = Mindestwert für Ältere/Babys/Kranke (WHO-Empfehlung), 12 °C = gefährlich für alle.
- Kühlschrank: ~4 h sicher, wenn zu bleibt (USDA). Strombetriebene Medizingeräte: Akkulaufzeit laut Profil.

## Tagesplan bis zur Abgabe

| Tag | Was |
|---|---|
| Fr 11.12. | Demo-Grundversion (diese) |
| Sa 12. – So 13. | Selbst durchgehen, Texte/Details anpassen, eigene Ideen einbauen |
| Mo 14. – Di 15. | Weitere Funktionen aus der Vorschlagsliste |
| Mi 16. | Auf Vercel veröffentlichen + .xyz-Domain (gibt's gratis vom Hackathon) |
| Do 17. | Handy-Test, PWA, Bugs |
| Fr 18. | Demo-Video aufnehmen (3–5 Min.) |
| Sa 19. | Beschreibung schreiben, GitHub-README, Puffer |
| So 20. | Abgabe **vor 23:00 Uhr** |

## Funktionsvorschläge

Gebaut am 11.12.: 1, 3, 4, 5, 6, 7. Offen: 2 (Vorlesen).


1. **„Mir geht's gut“-Knopf** – Gegenstück zum Check: Haushalt meldet sich sicher, rutscht auf dem Board nach unten. Spart Einsatzkräften Wege.
2. **Vorlesen für Einsatzkräfte** – Scan-Ansicht liest das Wichtigste laut vor (Browser-Sprachausgabe, kostenlos). Hände bleiben frei.
3. **Echte Außentemperatur** – Wetter für die Adresse live laden (z. B. Open-Meteo, kostenlos, ohne Schlüssel) statt Regler.
4. **Nachbarschafts-Paten** – Haushalt trägt einen Nachbarn ein, der bei Stromausfall zuerst nachsieht.
5. **Vorsorge-Checkliste** – Taschenlampe, Wasser, Powerbank, Decken … mit Fortschrittsring auf der Startseite.
6. **Türschild als PDF** – druckfertig, in der Sprache des Haushalts plus Englisch für Einsatzkräfte.
7. **Offline-App (PWA)** – Blackout-Modus funktioniert auch ohne Internet.

## Einsatzroute (neu)

Auf dem Einsatzboard gibt es neben der Liste den Reiter **Route**: ab Feuerwache 2 wird immer das Haus
als Nächstes angefahren, bei dem *Dringlichkeit (Stunden bis Gefahr) + 1,5 × Fahrweg (km)* am kleinsten ist.
So kommt das Dringendste zuerst, nahe Häuser werden aber zusammen angefahren. Die Route erscheint
nummeriert auf der Karte.
