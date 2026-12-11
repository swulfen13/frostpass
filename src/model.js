// FrostPass – Rechenlogik: Abkühlkurve, Risiko, Priorität.
// Alles hier ist reine Mathematik ohne React, damit man es leicht testen und erklären kann.

export const NEEDS = {
  mobility: { label: 'Limited mobility', short: 'Mobility', vulnerable: true },
  bedbound: { label: 'Bedbound', short: 'Bedbound', vulnerable: true },
  oxygen: { label: 'Oxygen / powered device', short: 'Oxygen', vulnerable: true },
  fridgeMeds: { label: 'Medicine that must stay cold', short: 'Cold meds', vulnerable: true },
  hearing: { label: 'Deaf / hard of hearing', short: 'Hearing', vulnerable: false },
  cognitive: { label: 'Dementia / needs calm guidance', short: 'Cognitive', vulnerable: true },
}

export const AGE = {
  infant: { label: 'Baby (0–2)', vulnerable: true },
  child: { label: 'Child (3–12)', vulnerable: false },
  teen: { label: 'Teen (13–17)', vulnerable: false },
  adult: { label: 'Adult', vulnerable: false },
  senior: { label: 'Senior (75+)', vulnerable: true },
}

export const HEATING = {
  gas: { label: 'Gas boiler', worksInBlackout: false },
  oil: { label: 'Oil boiler', worksInBlackout: false },
  heatpump: { label: 'Heat pump', worksInBlackout: false },
  electric: { label: 'Electric heaters', worksInBlackout: false },
  district: { label: 'District heating', worksInBlackout: false },
  wood: { label: 'Wood stove', worksInBlackout: true },
}

export const INSULATION = {
  poor: { label: 'Poor (old, drafty)', tau: 10 },
  average: { label: 'Average', tau: 20 },
  good: { label: 'Good (modern)', tau: 40 },
}

export const SAFE_TEMP = 18 // °C – WHO: minimum for elderly, babies and sick people
export const DANGER_TEMP = 12 // °C – dangerous for everyone over time
export const FRIDGE_HOURS = 4 // USDA: fridge keeps food/meds cold ~4 h if kept closed

// Zeitkonstante in Stunden: wie schnell die Wohnung auskühlt
export function tauFor(h) {
  const base = INSULATION[h.building?.insulation || 'average'].tau
  return h.building?.type === 'apartment' ? base * 1.4 : base
}

// Newtons Abkühlungsgesetz
export function indoorTemp(h, hours, outside, startTemp) {
  if (HEATING[h.heating]?.worksInBlackout) return startTemp
  return outside + (startTemp - outside) * Math.exp(-hours / tauFor(h))
}

// Wann wird eine Temperatur unterschritten? (Inverse der Formel)
export function hoursUntil(h, target, outside, startTemp) {
  if (HEATING[h.heating]?.worksInBlackout) return Infinity
  if (startTemp <= target) return 0
  if (outside >= target) return Infinity
  return -tauFor(h) * Math.log((target - outside) / (startTemp - outside))
}

export function isVulnerable(h) {
  return h.people.some(p => AGE[p.age]?.vulnerable || p.needs.some(n => NEEDS[n]?.vulnerable))
}

export function hasNeed(h, need) {
  return h.people.some(p => p.needs.includes(need))
}

// Alle Ereignisse eines Blackouts, sortiert nach Zeit (ab Beginn des Stromausfalls).
// Texte sind Schlüssel für i18n.js, damit jede Sprache funktioniert.
export function blackoutEvents(h, outside, startTemp) {
  const ev = []
  const vul = isVulnerable(h)
  const t18 = hoursUntil(h, SAFE_TEMP, outside, startTemp)
  const t12 = hoursUntil(h, DANGER_TEMP, outside, startTemp)
  const cold = t => ({ key: 'short.cold', vars: { t } })
  if (vul && isFinite(t18)) ev.push({ at: t18, kind: 'cold', severity: 'critical', key: 'ev.cold18vul', vars: { t: SAFE_TEMP }, short: cold(SAFE_TEMP) })
  else if (isFinite(t18)) ev.push({ at: t18, kind: 'cold', severity: 'watch', key: 'ev.cold18', vars: { t: SAFE_TEMP }, short: cold(SAFE_TEMP) })
  if (isFinite(t12)) ev.push({ at: t12, kind: 'cold', severity: 'critical', key: 'ev.cold12', vars: { t: DANGER_TEMP }, short: cold(DANGER_TEMP) })
  for (const d of h.devices || []) {
    ev.push({ at: Number(d.batteryHours) || 0, kind: 'device', severity: 'critical', key: 'ev.device', vars: { name: d.name || '?' }, short: { key: 'short.device', vars: { name: d.name || '?' } } })
  }
  if (hasNeed(h, 'fridgeMeds')) ev.push({ at: FRIDGE_HOURS, kind: 'fridge', severity: 'watch', key: 'ev.fridge', short: { key: 'short.fridge' } })
  return ev.sort((a, b) => a.at - b.at)
}

export const evText = (t, e) => t(e.key, e.vars)
export const evShort = (t, e) => t(e.short.key, e.short.vars)

// Status zu einem Zeitpunkt (Stunden seit Stromausfall)
// next = nächstes kritisches Ereignis, das noch kommt; overdue = schon eingetretene kritische Ereignisse
export function statusAt(h, hoursIn, outside, startTemp) {
  const events = blackoutEvents(h, outside, startTemp)
  const crit = events.filter(e => e.severity === 'critical')
  const overdue = crit.filter(e => e.at <= hoursIn)
  const next = crit.find(e => e.at > hoursIn) || null
  const hoursLeft = next ? next.at - hoursIn : Infinity
  let level = 'clear'
  if (overdue.length || hoursLeft <= 2) level = 'critical'
  else if (hoursLeft <= 8) level = 'watch'
  if (h.checkRequested && level === 'clear') level = 'watch'
  if (h.safe && level === 'watch') level = 'clear' // Haushalt meldet: alles gut
  return { level, hoursLeft, next, overdue, events, temp: indoorTemp(h, hoursIn, outside, startTemp) }
}

// Priorität fürs Einsatzboard: kleiner = dringender
export function priority(h, hoursIn, outside) {
  if (h.visited) return 9999
  const s = statusAt(h, hoursIn, outside, h.blackout?.startTemp ?? 21)
  let p = isFinite(s.hoursLeft) ? Math.min(s.hoursLeft, 48) : 60
  p -= 6 * s.overdue.length // schon eingetretene Gefahren zuerst
  if (h.checkRequested) p -= 1
  if (h.safe) p += 6 // meldet sich selbst als ok → weiter nach hinten
  return p
}

// Ein Satz zum Risiko, für Liste und Scan-Ansicht
export function riskLine(s, t) {
  const parts = []
  if (s.next && isFinite(s.hoursLeft)) parts.push(t('risk.in', { text: evText(t, s.next), time: fmtHours(s.hoursLeft, t) }))
  if (s.overdue.length) parts.push(t('risk.already', { text: evShort(t, s.overdue[s.overdue.length - 1]) }))
  return parts.join(' · ')
}

export function fmtHours(x, t) {
  if (!isFinite(x)) return t('h.safe')
  if (x <= 0) return t('h.now')
  if (x < 1) return `${Math.round(x * 60)} ${t('h.min')}`
  const hh = Math.floor(x)
  const mm = Math.round((x - hh) * 60)
  return mm ? `${hh} ${t('h.h')} ${mm} ${t('h.min')}` : `${hh} ${t('h.h')}`
}

export function countPeople(h) {
  return h.people.length
}

// Kurzer Satz für die Kopfzeile der Scan-Ansicht
export function headline(h, t) {
  const n = h.people.length
  const parts = [t(n === 1 ? 'head.person' : 'head.people', { n })]
  const bed = h.people.filter(p => p.needs.includes('bedbound')).length
  const mob = h.people.filter(p => p.needs.includes('mobility')).length
  if (bed) parts.push(t('head.bedbound', { n: bed }))
  if (mob) parts.push(t('head.mobility', { n: mob }))
  const babies = h.people.filter(p => p.age === 'infant').length
  if (babies) parts.push(t(babies === 1 ? 'head.baby' : 'head.babies', { n: babies }))
  if (hasNeed(h, 'oxygen')) parts.push(t('head.oxygen'))
  const pets = (h.pets || []).reduce((a, p) => a + Number(p.count || 1), 0)
  if (pets) parts.push(t(pets === 1 ? 'head.pet' : 'head.pets', { n: pets }))
  return parts.join(' · ')
}

// QR-Inhalt: kompaktes Profil als Base64 im Link (funktioniert ohne Netz)
export function encodeProfile(h) {
  const slim = {
    c: h.code, a: h.address, f: h.building?.floor,
    p: h.people.map(p => [p.name, p.age, p.needs]),
    pe: (h.pets || []).map(p => [p.type, p.count, p.where]),
    s: h.shutoffs, k: h.keyLocation, ct: h.contact, n: h.notes, b: h.buddy,
  }
  // leere Felder weglassen → kürzerer Link → QR-Code leichter scanbar
  for (const k of Object.keys(slim)) {
    const v = slim[k]
    if (v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.values(v).some(Boolean))) delete slim[k]
  }
  const json = JSON.stringify(slim)
  return btoa(unescape(encodeURIComponent(json))).replace(/=+$/, '')
}

export function decodeProfile(str) {
  try {
    const json = decodeURIComponent(escape(atob(str)))
    const s = JSON.parse(json)
    return {
      id: 'scanned', code: s.c, address: s.a, building: { floor: s.f },
      people: (s.p || []).map(([name, age, needs]) => ({ name, age, needs: needs || [] })),
      pets: (s.pe || []).map(([type, count, where]) => ({ type, count, where })),
      shutoffs: s.s || {}, keyLocation: s.k, contact: s.ct || {}, notes: s.n, buddy: s.b, devices: [],
    }
  } catch {
    return null
  }
}

export const PREP_ITEMS = ['water', 'food', 'light', 'power', 'radio', 'blankets', 'meds', 'co']
