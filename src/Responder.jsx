import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, Logo } from './Icons.jsx'
import { statusAt, priority, headline, fmtHours, riskLine } from './model.js'
import { store } from './store.js'
import { TOWN } from './seed.js'
import { useT } from './i18n.js'
import ScanCard from './ScanCard.jsx'

const STATION = TOWN.places.find(p => p.kind === 'station')
const KM_PER_UNIT = 0.003 // 1000 Karteneinheiten ≈ 3 km

// Einsatzroute: immer zum Haus, das (Dringlichkeit + Fahrweg) am kleinsten hat.
// So kommt das Dringendste zuerst, aber nahe Häuser werden zusammen angefahren.
export function planRoute(list) {
  const todo = list.filter(x => !x.h.visited && !(x.h.safe && x.s.level !== 'critical') && (x.s.level !== 'clear' || x.h.checkRequested))
  const route = []
  let pos = STATION, km = 0
  while (todo.length) {
    let best = 0, bestScore = Infinity
    todo.forEach((x, i) => {
      const d = Math.hypot(x.h.x - pos.x, x.h.y - pos.y) * KM_PER_UNIT
      const score = x.p + d * 1.5
      if (score < bestScore) { bestScore = score; best = i }
    })
    const [next] = todo.splice(best, 1)
    km += Math.hypot(next.h.x - pos.x, next.h.y - pos.y) * KM_PER_UNIT
    route.push(next)
    pos = next.h
  }
  return { route, km }
}

function Login() {
  const t = useT()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [reg, setReg] = useState({ name: '', org: '', code: '' })
  const [mode, setMode] = useState('login')
  return (
    <main className="page login">
      <style>{css}</style>
      <div className="login-card panel">
        <Logo size={40} />
        <h1>{t('r.h1')}</h1>
        <p className="muted">{t('r.lead')}</p>
        <div className="seg" style={{ justifySelf: 'start' }}>
          <button aria-pressed={mode === 'login'} onClick={() => setMode('login')}>{t('r.signin')}</button>
          <button aria-pressed={mode === 'reg'} onClick={() => setMode('reg')}>{t('r.register')}</button>
        </div>
        {mode === 'login' ? (
          <form className="stack" onSubmit={e => { e.preventDefault(); if (!store.login(code)) setErr(t('r.unknown')) }}>
            <label className="f" htmlFor="lg-code">{t('r.code')}
              <input id="lg-code" type="text" value={code} placeholder="PFD-2" onChange={e => { setCode(e.target.value); setErr('') }} /></label>
            {err && <p className="small" style={{ color: 'var(--critical)' }}>{err}</p>}
            <button className="btn primary" type="submit">{t('r.open')}</button>
            <p className="note">{t('r.demoCode')} <b>PFD-2</b> (Engine 2, Pinecrest Fire Dept.)</p>
          </form>
        ) : (
          <form className="stack" onSubmit={e => { e.preventDefault(); if (reg.name && reg.code) store.registerUnit(reg) }}>
            <label className="f" htmlFor="rg-name">{t('r.unitName')}<input id="rg-name" type="text" value={reg.name} placeholder="Ambulance 14" onChange={e => setReg({ ...reg, name: e.target.value })} /></label>
            <label className="f" htmlFor="rg-org">{t('r.org')}<input id="rg-org" type="text" value={reg.org} placeholder="County EMS" onChange={e => setReg({ ...reg, org: e.target.value })} /></label>
            <label className="f" htmlFor="rg-code">{t('r.choose')}<input id="rg-code" type="text" value={reg.code} placeholder="EMS-14" onChange={e => setReg({ ...reg, code: e.target.value })} /></label>
            <button className="btn primary" type="submit" disabled={!reg.name || !reg.code}>{t('r.regBtn')}</button>
            <p className="note">{t('r.regNote')}</p>
          </form>
        )}
      </div>
    </main>
  )
}

function TownMap({ list, sel, onSel, route }) {
  const t = useT()
  const d = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('')
  const placeName = p => t(p.kind === 'warm' ? 'place.warm' : p.kind === 'hospital' ? 'place.clinic' : 'place.station')
  const order = new Map((route || []).map((x, i) => [x.h.id, i + 1]))
  const path = route && route.length ? d([[STATION.x, STATION.y], ...route.map(x => [x.h.x, x.h.y])]) : ''
  return (
    <svg className="map" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label={t('r.map', { town: TOWN.name })}>
      <rect width="1000" height="640" fill="#10171b" />
      <path d={d(TOWN.river) + 'L1000 640L0 640Z'} fill="#132a3a" />
      <path d={d(TOWN.river)} fill="none" stroke="#1e4460" strokeWidth="3" />
      {TOWN.streets.map(s => <path key={s.name} d={d(s.pts)} fill="none" stroke="#2a363e" strokeWidth={s.major ? 16 : 9} strokeLinecap="round" strokeLinejoin="round" />)}
      {TOWN.streets.map(s => <path key={s.name + 'c'} d={d(s.pts)} fill="none" stroke="#e9eef1" strokeOpacity=".07" strokeWidth={s.major ? 2 : 1} strokeDasharray="10 12" />)}
      {path && <path d={path} fill="none" stroke="#ff6a4d" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="2 12" className="route" />}
      {TOWN.places.map(p => (
        <g key={p.kind} transform={`translate(${p.x} ${p.y})`}>
          <rect x="-13" y="-13" width="26" height="26" rx="6" fill={p.kind === 'warm' ? '#f0a43a' : p.kind === 'hospital' ? '#e9eef1' : '#ff6a4d'} />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0d1215">{p.kind === 'warm' ? 'W' : p.kind === 'hospital' ? 'H' : 'F'}</text>
          <text x={p.x > 800 ? -20 : 20} y="6" textAnchor={p.x > 800 ? 'end' : 'start'} fontSize="19" fill="#93a2ab" className="lbl">{placeName(p)}</text>
        </g>
      ))}
      {list.map(({ h, s }) => {
        const c = h.visited ? '#5d6b73' : s.level === 'critical' ? '#ff4f58' : s.level === 'watch' ? '#ffb21f' : '#5aa2ff'
        const on = sel === h.id
        const n = order.get(h.id)
        return (
          <g key={h.id} transform={`translate(${h.x} ${h.y})`} className="pin" onClick={() => onSel(h.id)} tabIndex="0" role="button" aria-label={h.address}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(h.id) } }}>
            {s.level === 'critical' && !h.visited && !route && <circle r="22" fill={c} opacity=".25" className="pulse" />}
            {on && <circle r="20" fill="none" stroke="#fff" strokeWidth="3" />}
            <path d="M-11 2 0-9 11 2V12H-11Z" fill={c} stroke="#0d1215" strokeWidth="2" />
            {h.checkRequested && !h.visited && <circle cx="11" cy="-9" r="6" fill="#ffb21f" stroke="#0d1215" strokeWidth="2" />}
            {n && <g transform="translate(-20 -22)"><circle r="13" fill="#fff" stroke="#0d1215" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0d1215">{n}</text></g>}
            {(s.level === 'critical' || on) && !h.visited && <text x="16" y="-14" fontSize="20" fontWeight="700" fill="#e9eef1" className="lbl">{h.address}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Row({ h, s, n, t, onOpen }) {
  return (
    <li className={'lv-' + s.level + (h.visited ? ' visited' : '')}>
      <button onClick={() => onOpen(h.id)}>
        {n ? <span className="stop num">{n}</span> : <span className="dot" />}
        <span className="tr-main">
          <b>{h.address}</b>
          <span className="small muted">{headline(h, t)}</span>
          {!h.visited && riskLine(s, t) && <span className="small tr-risk">{riskLine(s, t)}</span>}
        </span>
        {h.visited ? <span className="tag">{t('r.visitedTag')}</span> : h.checkRequested ? <span className="tag lv-watch lvtag">{t('r.checkTag')}</span> : h.safe ? <span className="tag lv-clear lvtag">{t('r.okTag')}</span> : null}
      </button>
    </li>
  )
}

function Board({ st }) {
  const t = useT()
  const unit = st.units.find(u => u.id === st.unitId)
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('list')
  const [playing, setPlaying] = useState(false)
  const timer = useRef(null)
  const clock = st.clock
  useEffect(() => {
    if (!playing) return
    timer.current = setInterval(() => {
      const c = store.get().clock
      if (c >= 24) { setPlaying(false); return }
      store.setClock(Math.min(24, Math.round((c + 0.25) * 100) / 100))
    }, 160)
    return () => clearInterval(timer.current)
  }, [playing])

  const list = useMemo(() => st.households
    .map(h => ({ h, s: statusAt(h, clock, h.blackout?.outside ?? TOWN.outside, h.blackout?.startTemp ?? 21), p: priority(h, clock, h.blackout?.outside ?? TOWN.outside) }))
    .sort((a, b) => a.p - b.p), [st.households, clock])
  const plan = useMemo(() => planRoute(list), [list])
  const count = lv => list.filter(x => !x.h.visited && x.s.level === lv).length
  const selected = list.find(x => x.h.id === sel)?.h
  const fmtClock = clock === 0 ? '0 ' + t('h.h') : fmtHours(clock, t)

  return (
    <main className="ops board">
      <style>{css}</style>
      <div className="board-top">
        <div>
          <h1>{t('r.incident')}</h1>
          <p className="muted">{TOWN.name} · {t('r.outside', { t: TOWN.outside })} · {t('r.signedIn')} <b style={{ color: 'var(--ink)' }}>{unit?.name}</b>{unit?.org ? `, ${unit.org}` : ''}
            {' '}<button className="linkbtn" onClick={() => store.logout()}>{t('r.signout')}</button></p>
        </div>
        <div className="stats">
          <div className="lv-critical"><span className="num">{count('critical')}</span>{t('r.critical')}</div>
          <div className="lv-watch"><span className="num">{count('watch')}</span>{t('r.watch')}</div>
          <div className="lv-clear"><span className="num">{count('clear')}</span>{t('r.stable')}</div>
          <div><span className="num">{list.filter(x => x.h.visited).length}</span>{t('r.visited')}</div>
        </div>
      </div>

      <div className="clockbar">
        <button className="btn sm" onClick={() => { if (clock >= 24) store.setClock(0); setPlaying(!playing) }}>
          <Icon name={playing ? 'pause' : 'play'} size={16} />{playing ? t('r.pause') : t('r.run')}</button>
        <label className="f clock" htmlFor="rb-clock"><span>{t('r.outFor')} <span className="num">{fmtClock}</span></span>
          <input id="rb-clock" type="range" min="0" max="24" step="0.25" value={clock} onChange={e => { setPlaying(false); store.setClock(+e.target.value) }} /></label>
      </div>

      <div className="board-grid">
        <div className="map-wrap">
          <div className="map-scroll"><TownMap list={list} sel={sel} onSel={setSel} route={tab === 'route' ? plan.route : null} /></div>
          <div className="legend small">
            <span className="lv-critical"><span className="dot" />{t('r.lgCrit')}</span>
            <span className="lv-watch"><span className="dot" />{t('r.lgWatch')}</span>
            <span className="lv-clear"><span className="dot" />{t('r.lgStable')}</span>
            <span><span className="dot" style={{ background: '#ffb21f', width: 9, height: 9 }} />{t('r.lgCheck')}</span>
            <span>{t('r.lgPlaces')}</span>
          </div>
        </div>
        <div className="side panel">
          {selected ? (
            <ScanCard h={selected} clock={clock} outside={selected.blackout?.outside ?? TOWN.outside} onClose={() => setSel(null)}
              onVisited={() => store.patchHousehold(selected.id, { visited: !selected.visited })} />
          ) : (
            <>
              <div className="seg side-tabs">
                <button aria-pressed={tab === 'list'} onClick={() => setTab('list')}>{t('r.list')}</button>
                <button aria-pressed={tab === 'route'} onClick={() => setTab('route')}>{t('r.route')}</button>
              </div>
              {tab === 'list' ? (
                <>
                  <h2 style={{ marginBottom: 4 }}>{t('r.first')}</h2>
                  <p className="small muted" style={{ marginBottom: 12 }}>{t('r.sorted')}</p>
                  <ol className="triage">{list.map(x => <Row key={x.h.id} {...x} t={t} onOpen={setSel} />)}</ol>
                </>
              ) : (
                <>
                  <h2 style={{ marginBottom: 4 }}>{t('r.routeH')}</h2>
                  <p className="small muted">{t('r.routeLead', { station: t('place.station') })}</p>
                  <p className="route-total num">{plan.route.length ? t('r.routeTotal', { n: plan.route.length, km: plan.km.toFixed(1) }) : t('r.routeNone')}</p>
                  <ol className="triage">{plan.route.map((x, i) => <Row key={x.h.id} {...x} n={i + 1} t={t} onOpen={setSel} />)}</ol>
                </>
              )}
            </>
          )}
        </div>
      </div>
      <p className="note" style={{ marginTop: 14 }}>{t('r.demo')}</p>
    </main>
  )
}

export default function ResponderView({ st }) {
  return st.unitId ? <Board st={st} /> : <Login />
}

const css = `
.login{display:grid;place-items:start center}
.login-card{width:min(100%,460px);display:grid;gap:14px;padding:28px}
.board{padding:clamp(16px,2.5vw,32px) max(3vw,16px);background:var(--bg);color:var(--ink);min-height:calc(100% - 66px)}
.board-top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;align-items:end}
.board-top h1{font-size:clamp(26px,3.4vw,38px)}
.board-top p{margin-top:6px}
.linkbtn{background:none;border:0;color:var(--clear);text-decoration:underline;cursor:pointer;padding:0}
.stats{display:flex;gap:8px;flex-wrap:wrap}
.stats>div{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px 14px;display:grid;font-size:13px;color:var(--muted);min-width:84px}
.stats .num{font-size:28px;font-weight:800;color:var(--lv,var(--ink));line-height:1.1}
.clockbar{display:flex;gap:16px;align-items:center;margin:18px 0 14px;flex-wrap:wrap}
.clock{flex:1;min-width:220px;display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}
.clock .num{font-weight:800}
.board-grid{display:grid;grid-template-columns:minmax(0,3fr) minmax(320px,2fr);gap:16px;align-items:start}
.map-wrap{display:grid;gap:10px}
.map-scroll{overflow-x:auto;border-radius:14px;border:1px solid var(--line)}
.map{width:100%;min-width:620px;height:auto;display:block}
.map .lbl{paint-order:stroke;stroke:#10171b;stroke-width:5px}
.route{animation:march 1.2s linear infinite}
@keyframes march{to{stroke-dashoffset:-28}}
.pin{cursor:pointer;outline:none}
.pin:focus-visible path{stroke:#fff;stroke-width:3}
.pulse{animation:pulse 1.6s ease-out infinite;transform-origin:center;transform-box:fill-box}
@keyframes pulse{from{transform:scale(.6);opacity:.55}to{transform:scale(1.6);opacity:0}}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;color:var(--muted)}
.legend span{display:inline-flex;gap:6px;align-items:center}
.side{max-height:calc(100vh - 120px);overflow:auto;position:sticky;top:80px}
.side-tabs{margin-bottom:14px}
.route-total{margin:10px 0 12px;font-weight:700;font-size:18px}
.triage{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.triage button{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:start;text-align:left;background:var(--raise);border:1px solid var(--line);border-radius:12px;padding:12px;cursor:pointer}
.triage button:hover{border-color:var(--lv)}
.triage .dot{margin-top:6px}
.stop{width:26px;height:26px;border-radius:50%;background:#fff;color:#0d1215;display:grid;place-items:center;font-weight:800;font-size:14px}
.tr-main{display:grid;gap:2px}
.tr-risk{color:var(--lv);font-weight:700}
.triage .visited{opacity:.5}
.triage .visited .dot{background:var(--muted)}
@media(max-width:900px){.board-grid{grid-template-columns:minmax(0,1fr)}.side{position:static;max-height:none}}
`
