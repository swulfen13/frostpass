import { useEffect, useState } from 'react'
import { useStore, store } from './store.js'
import { decodeProfile } from './model.js'
import { Logo, Icon } from './Icons.jsx'
import PassView from './Pass.jsx'
import BlackoutView from './Blackout.jsx'
import ProfileView from './Profile.jsx'
import ResponderView from './Responder.jsx'
import ScanCard from './ScanCard.jsx'

const VIEWS = ['pass', 'blackout', 'profile', 'responder', 'scan']
const readHash = () => { const v = location.hash.replace('#', ''); return VIEWS.includes(v) ? v : 'pass' }

// Wenn jemand den QR-Code scannt: Profil steckt im Link (?p=...)
const scanned = (() => {
  try { const p = new URLSearchParams(location.search).get('p'); return p ? decodeProfile(p) : null } catch { return null }
})()

export default function App() {
  const st = useStore()
  const [view, setView] = useState(readHash)
  const [arm, setArm] = useState(false)
  useEffect(() => {
    const on = () => { setView(readHash()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const go = v => { if (location.hash === '#' + v) setView(v); else location.hash = v }
  const my = st.households.find(h => h.id === st.myId) || st.households[0]
  const ops = view === 'responder' || view === 'scan'

  if (view === 'scan' && scanned) {
    return (
      <div className="ops app">
        <main className="page" style={{ maxWidth: 640 }}>
          <div className="row" style={{ marginBottom: 18 }}><Logo /><b style={{ fontFamily: 'var(--display)', fontSize: 18 }}>FrostPass · emergency information</b></div>
          <ScanCard h={scanned} />
          <p className="note" style={{ marginTop: 20 }}>This info comes from the door pass itself, not from a server. Life in danger? Call 112 (EU) / 911 (US).</p>
        </main>
      </div>
    )
  }

  return (
    <div className={(ops ? 'ops ' : '') + 'app'}>
      <header className="bar">
        <a className="logo" href="#pass" onClick={e => { e.preventDefault(); go('pass') }}><Logo />FrostPass</a>
        <div className="seg" role="group" aria-label="Mode">
          <button aria-pressed={!ops} onClick={() => go('pass')}>Household</button>
          <button aria-pressed={ops} onClick={() => go('responder')}>Responders</button>
        </div>
        {!ops && (
          <nav className="tabs">
            {[['pass', 'Door pass'], ['blackout', 'Blackout'], ['profile', 'Profile']].map(([k, l]) => (
              <a key={k} href={'#' + k} aria-current={view === k ? 'page' : undefined} onClick={e => { e.preventDefault(); go(k) }}>{l}</a>
            ))}
          </nav>
        )}
        {ops && <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => { if (arm) { store.reset(); setArm(false) } else { setArm(true); setTimeout(() => setArm(false), 3000) } }}>{arm ? 'Click again to reset' : 'Reset demo'}</button>}
      </header>

      {view === 'pass' && <PassView h={my} go={go} onScan={() => go('scan')} />}
      {view === 'blackout' && <BlackoutView key={my.id} h={my} go={go} />}
      {view === 'profile' && <ProfileView key={my.id} h={my} go={go} />}
      {view === 'responder' && <ResponderView st={st} />}
      {view === 'scan' && (
        <main className="page" style={{ maxWidth: 680 }}>
          <div className="row between" style={{ marginBottom: 18 }}>
            <p className="small muted"><Icon name="scan" size={16} style={{ verticalAlign: -3 }} /> This is what a responder sees after scanning your door pass.</p>
            <button className="btn sm" onClick={() => go('pass')}>Back</button>
          </div>
          <div className="panel"><ScanCard h={my} clock={st.clock} outside={my.blackout?.outside ?? -8} /></div>
        </main>
      )}
    </div>
  )
}
