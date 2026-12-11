// FrostPass – Datenschicht.
// Demo: speichert im Browser (localStorage). Später gegen Supabase tauschen:
// dieselben Funktionen behalten (load, saveHousehold, ...), nur das Innere ändern.
import { useEffect, useState } from 'react'
import { SEED, MY_HOUSEHOLD } from './seed.js'

const KEY = 'frostpass.v2'
const LANG_OK = ['en', 'de', 'es', 'fr']
function detectLang() {
  try { const l = (navigator.language || 'en').slice(0, 2); return LANG_OK.includes(l) ? l : 'en' } catch { return 'en' }
}

function fresh() {
  return {
    households: structuredClone(SEED),
    myId: MY_HOUSEHOLD.id,
    units: [{ id: 'u-1', name: 'Engine 2', org: 'Pinecrest Fire Dept.', code: 'PFD-2' }],
    unitId: null, // angemeldete Einheit
    clock: 2, // Stunden seit Stromausfall (Einsatzboard)
    lang: detectLang(),
    guideHidden: false,
  }
}

let state = (() => {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...fresh(), ...JSON.parse(raw) }
  } catch { /* kein Speicher verfügbar */ }
  return fresh()
})()

const subs = new Set()
function emit() {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignorieren */ }
  subs.forEach(f => f(state))
}

export function useStore() {
  const [s, set] = useState(state)
  useEffect(() => { subs.add(set); return () => subs.delete(set) }, [])
  return s
}

export const store = {
  get: () => state,
  my: () => state.households.find(h => h.id === state.myId),
  saveHousehold(h) {
    const exists = state.households.some(x => x.id === h.id)
    state = { ...state, households: exists ? state.households.map(x => (x.id === h.id ? h : x)) : [...state.households, h] }
    emit()
  },
  patchHousehold(id, patch) {
    state = { ...state, households: state.households.map(x => (x.id === id ? { ...x, ...patch } : x)) }
    emit()
  },
  setClock(clock) { state = { ...state, clock }; emit() },
  setLang(lang) { state = { ...state, lang }; emit() },
  hideGuide() { state = { ...state, guideHidden: true }; emit() },
  registerUnit(u) {
    const unit = { ...u, id: 'u-' + Date.now() }
    state = { ...state, units: [...state.units, unit], unitId: unit.id }
    emit()
  },
  login(code) {
    const u = state.units.find(x => x.code.trim().toUpperCase() === code.trim().toUpperCase())
    if (u) { state = { ...state, unitId: u.id }; emit() }
    return !!u
  },
  logout() { state = { ...state, unitId: null }; emit() },
  reset() { state = { ...fresh(), lang: state.lang, unitId: state.unitId }; emit() },
}
