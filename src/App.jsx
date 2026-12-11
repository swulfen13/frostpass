import { useEffect, useState } from 'react'
import { useStore, store } from './store.js'
import { decodeProfile } from './model.js'
import { Logo, Icon } from './Icons.jsx'
import PassView from './Pass.jsx'
import BlackoutView from './Blackout.jsx'
import ProfileView from './Profile.jsx'
import ResponderView from './Responder.jsx'
import ScanCard from './ScanCard.jsx'
import { useT, LANGS } from './i18n.js'

function Guide({ view, go, t }) {
  const steps = [['pass', 's1'], ['blackout', 's2'], ['responder', 's3']]
  const cur = view === 'scan' || view === 'profile' ? 'pass' : view
  return (
    <nav className="guide" aria-label={t('guide.title')}>
      <b className="guide-t">{t('guide.title')}</b>
      <ol>
        {steps.map(([v, k], i) => (
          <li key={v}><a href={'#' + v} aria-current={cur === v ? 'step' : undefined} onClick={e => { e.preventDefault(); go(v) }}>
            <span className="gn">{i + 1}</span><span><b>{t('guide.' + k)}</b><span className="gs">{t('guide.' + k + 't')}</span></span></a></li>
        ))}
      </ol>
      <button className="btn sm ghost" onClick={() => store.hideGuide()}>{t('guide.hide')}</button>
    </nav>
  )
}

const VIEWS = ['pass', 'blackout', 'profile', 'responder', 'scan']
const readHash = () => { const v = location.hash.replace('#', ''); return VIEWS.includes(v) ? v : 'pass' }

// Wenn jemand den QR-Code scannt: Profil steckt im Link (?p=...)
const scanned = (() => {
  try { const p = new URLSearchParams(location.search).get('p'); return p ? decodeProfile(p) : null } catch { return null }
})()

export default function App() {
  const st = useStore()
  const t = useT()
  useEffect(() => { document.documentElement.lang = t.lang }, [t.lang])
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
          <div className="row" style={{ marginBottom: 18 }}><Logo /><b style={{ fontFamily: 'var(--display)', fontSize: 18 }}>{t('scan.title')}</b></div>
          <ScanCard h={scanned} />
          <p className="note" style={{ marginTop: 20 }}>{t('scan.note')}</p>
        </main>
      </div>
    )
  }

  return (
    <div className={(ops ? 'ops ' : '') + 'app'}>
      <header className="bar">
        <a className="logo" href="#pass" onClick={e => { e.preventDefault(); go('pass') }}><Logo />FrostPass</a>
        <div className="seg" role="group" aria-label={t('mode.aria')}>
          <button aria-pressed={!ops} onClick={() => go('pass')}>{t('mode.household')}</button>
          <button aria-pressed={ops} onClick={() => go('responder')}>{t('mode.responders')}</button>
        </div>
        {!ops && (
          <nav className="tabs">
            {['pass', 'blackout', 'profile'].map(k => (
              <a key={k} href={'#' + k} aria-current={view === k ? 'page' : undefined} onClick={e => { e.preventDefault(); go(k) }}>{t('tab.' + k)}</a>
            ))}
          </nav>
        )}
        {ops && <button className="btn sm ghost" style={{ marginLeft: 'auto' }} onClick={() => { if (arm) { store.reset(); setArm(false) } else { setArm(true); setTimeout(() => setArm(false), 3000) } }}>{arm ? t('reset.confirm') : t('reset')}</button>}
        <label className="lang" htmlFor="lang-sel"><span className="sr">{t('lang')}</span>
          <select id="lang-sel" value={t.lang} onChange={e => store.setLang(e.target.value)} aria-label={t('lang')}>
            {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></label>
      </header>
      {!st.guideHidden && <Guide view={view} go={go} t={t} />}

      {view === 'pass' && <PassView h={my} go={go} onScan={() => go('scan')} />}
      {view === 'blackout' && <BlackoutView key={my.id} h={my} go={go} />}
      {view === 'profile' && <ProfileView key={my.id} h={my} go={go} />}
      {view === 'responder' && <ResponderView st={st} />}
      {view === 'scan' && (
        <main className="page" style={{ maxWidth: 680 }}>
          <div className="row between" style={{ marginBottom: 18 }}>
            <p className="small muted"><Icon name="scan" size={16} style={{ verticalAlign: -3 }} /> {t('scan.preview')}</p>
            <button className="btn sm" onClick={() => go('pass')}>{t('scan.back')}</button>
          </div>
          <div className="panel"><ScanCard h={my} clock={st.clock} outside={my.blackout?.outside ?? -8} /></div>
        </main>
      )}
    </div>
  )
}
