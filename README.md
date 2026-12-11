# FrostPass

**One household profile. Three moments: prepare, endure, rescue.**

FrostPass is a winter emergency web app built for *Hackstead: Winterfest*.

- **Door pass (prepare):** a household fills in one profile (who lives there, mobility, oxygen devices, pets, gas valve, spare key) and gets a QR door pass. Responders scan it and see everything in seconds.
- **Blackout mode (endure):** during a power cut, FrostPass estimates how fast the home cools down (Newton's law of cooling, insulation, building type, heating type) and when it gets dangerous: below 18 °C for vulnerable people, below 12 °C for everyone, device batteries running out, the fridge warming up. One tap asks responders for a check.
- **Dispatch board (rescue):** fire and ambulance units sign in and see a town map and a list sorted by *who needs help first*, in hours, not abstract scores. A clock slider shows how priorities change as the outage goes on, and the **Route** tab suggests a visit order (most urgent first, nearby stops grouped) drawn on the map.
- **More household tools:** a "We're OK" button (moves the home down the responders' list), live outside temperature for your town (Open-Meteo, free, no key), a neighbour buddy, a winter preparedness checklist, and a printable bilingual door sticker (print or save as PDF).
- **Works offline:** installable web app (PWA) with a service worker.
- **Languages:** English, German, Spanish and French, switchable in the top bar (`src/i18n.js`).

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

Demo responder code: `PFD-2`. All demo data (the town of Pinecrest and its households) is made up.

## Project structure

| File | What it does |
|---|---|
| `src/model.js` | Cooling model, risk levels, triage priority, QR encoding |
| `src/store.js` | Data layer (browser storage only in the demo, no backend) |
| `src/i18n.js` | All texts in EN, DE, ES, FR |
| `src/seed.js` | Demo town and households |
| `src/Pass.jsx` | Household home + printable door pass with QR |
| `src/Blackout.jsx` | Blackout mode with temperature curve |
| `src/Profile.jsx` | Household profile editor |
| `src/Responder.jsx` | Responder sign-in, map, triage list |
| `src/ScanCard.jsx` | What responders see after scanning |

## Next steps

- [ ] Backend: real accounts and shared data between households and units
- [ ] Protect the QR data (short ID + PIN or encryption) so only responders can read it

Live demo: https://frostpass.vercel.app
