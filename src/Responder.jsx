import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, Logo } from './Icons.jsx'
import { statusAt, priority, headline, fmtHours, riskLine } from './model.js'
import { store } from './store.js'
import { TOWN } from './seed.js'
import ScanCard from './ScanCard.jsx'

function Login() {
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [reg, setReg] = useState({ name: '', org: '', code: '' })
  const [mode, setMode] = useState('login')
  return (
    <main className="page login">
      <style>{css}</style>
      <div className="login-card panel">
        <Logo size={40} />
        <h1>Responder access</h1>
        <p className="muted">Fire, ambulance and civil protection units sign in to see registered households during an emergency.</p>
        <div className="seg" role="tablist" style={{ justifySelf: 'start' }}>
          <button aria-pressed={mode === 'login'} onClick={() => setMode('login')}>Sign in</button>
          <button aria-pressed={mode === 'reg'} onClick={() => setMode('reg')}>Register unit</button>
        </div>
        {mode === 'login' ? (
          <form className="stack" onSubmit={e => { e.preventDefault(); if (!store.login(code)) setErr('Unknown unit code. Try the demo code PFD-2.') }}>
            <label className="f" htmlFor="lg-code">Unit code
              <input id="lg-code" type="text" value={code} placeholder="PFD-2" onChange={e => { setCode(e.target.value); setErr('') }} /></label>
            {err && <p className="small" style={{ color: 'var(--critical)' }}>{err}</p>}
            <button className="btn primary" type="submit">Open dispatch board</button>
            <p className="note">Demo code: <b>PFD-2</b> (Engine 2, Pinecrest Fire Dept.)</p>
          </form>
        ) : (
          <form className="stack" onSubmit={e => { e.preventDefault(); if (reg.name && reg.code) store.registerUnit(reg) }}>
            <label className="f" htmlFor="rg-name">Unit name<input id="rg-name" type="text" value={reg.name} placeholder="Ambulance 14" onChange={e => setReg({ ...reg, name: e.target.value })} /></label>
            <label className="f" htmlFor="rg-org">Organisation<input id="rg-org" type="text" value={reg.org} placeholder="County EMS" onChange={e => setReg({ ...reg, org: e.target.value })} /></label>
            <label className="f" htmlFor="rg-code">Choose a unit code<input id="rg-code" type="text" value={reg.code} placeholder="EMS-14" onChange={e => setReg({ ...reg, code: e.target.value })} /></label>
            <button className="btn primary" type="submit" disabled={!reg.name || !reg.code}>Register and open board</button>
            <p className="note">In the real version, units are verified by the local dispatch centre before they get access.</p>
          </form>
        )}
      </div>
    </main>
  )
}

function TownMap({ list, sel, onSel }) {
  const d = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('')
  return (
    <svg className="map" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Map of ${TOWN.name} with registered households`}>
      <rect width="1000" height="640" fill="#10171b" />
      <path d={d(TOWN.river) + 'L1000 640L0 640Z'} fill="#132a3a" />
      <path d={d(TOWN.river)} fill="none" stroke="#1e4460" strokeWidth="3" />
      {TOWN.streets.map(s => <path key={s.name} d={d(s.pts)} fill="none" stroke="#2a363e" strokeWidth={s.major ? 16 : 9} strokeLinecap="round" strokeLinejoin="round" />)}
      {TOWN.streets.map(s => <path key={s.name + 'c'} d={d(s.pts)} fill="none" stroke="#e9eef1" strokeOpacity=".07" strokeWidth={s.major ? 2 : 1} strokeDasharray="10 12" />)}
      {TOWN.places.map(p => (
        <g key={p.name} transform={`translate(${p.x} ${p.y})`}>
          <rect x="-13" y="-13" width="26" height="26" rx="6" fill={p.kind === 'warm' ? '#f0a43a' : p.kind === 'hospital' ? '#e9eef1' : '#ff6a4d'} />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill="#0d1215">{p.kind === 'warm' ? 'W' : p.kind === 'hospital' ? 'H' : 'F'}</text>
          <text x={p.x > 800 ? -20 : 20} y="6" textAnchor={p.x > 800 ? 'end' : 'start'} fontSize="19" fill="#93a2ab" className="lbl">{p.name}</text>
        </g>
      ))}
      {list.map(({ h, s }) => {
        const c = h.visited ? '#5d6b73' : s.level === 'critical' ? '#ff4f58' : s.level === 'watch' ? '#ffb21f' : '#5aa2ff'
        const on = sel === h.id
        return (
          <g key={h.id} transform={`translate(${h.x} ${h.y})`} className="pin" onClick={() => onSel(h.id)} tabIndex="0" role="button" aria-label={h.address}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSel(h.id) } }}>
            {s.level === 'critical' && !h.visited && <circle r="22" fill={c} opacity=".25" className="pulse" />}
            {on && <circle r="20" fill="none" stroke="#fff" strokeWidth="3" />}
            <path d="M-11 2 0-9 11 2V12H-11Z" fill={c} stroke="#0d1215" strokeWidth="2" />
            {h.checkRequested && !h.visited && <circle cx="11" cy="-9" r="6" fill="#ffb21f" stroke="#0d1215" strokeWidth="2" />}
            {(s.level === 'critical' || on) && !h.visited && <text x="16" y="-14" fontSize="20" fontWeight="700" fill="#e9eef1" className="lbl">{h.address}</text>}
          </g>
        )
      })}
    </svg>
  )
}

function Board({ st }) {
  const unit = st.units.find(u => u.id === st.unitId)
  const [sel, setSel] = useState(null)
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
  const count = lv => list.filter(x => !x.h.visited && x.s.level === lv).length
  const selected = list.find(x => x.h.id === sel)?.h

  return (
    <main className="ops board">
      <style>{css}</style>
      <div className="board-top">
        <div>
          <h1>{TOWN.incident}</h1>
          <p className="muted">{TOWN.name} · {TOWN.outside} °C outside · signed in as <b style={{ color: 'var(--ink)' }}>{unit?.name}</b>{unit?.org ? `, ${unit.org}` : ''}
            {' '}<button className="linkbtn" onClick={() => store.logout()}>Sign out</button></p>
        </div>
        <div className="stats">
          <div className="lv-critical"><span className="num">{count('critical')}</span>critical</div>
          <div className="lv-watch"><span className="num">{count('watch')}</span>watch</div>
          <div className="lv-clear"><span className="num">{count('clear')}</span>stable</div>
          <div><span className="num">{list.filter(x => x.h.visited).length}</span>visited</div>
        </div>
      </div>

      <div className="clockbar">
        <button className="btn sm" onClick={() => { if (clock >= 24) store.setClock(0); setPlaying(!playing) }} aria-label={playing ? 'Pause' : 'Play'}>
          <Icon name={playing ? 'pause' : 'play'} size={16} />{playing ? 'Pause' : 'Run clock'}</button>
        <label className="f clock" htmlFor="rb-clock"><span>Power out for <span className="num">{fmtHours(clock) === 'now' ? '0 h' : fmtHours(clock)}</span></span>
          <input id="rb-clock" type="range" min="0" max="24" step="0.25" value={clock} onChange={e => { setPlaying(false); store.setClock(+e.target.value) }} /></label>
      </div>

      <div className="board-grid">
        <div className="map-wrap">
          <div className="map-scroll"><TownMap list={list} sel={sel} onSel={setSel} /></div>
          <div className="legend small">
            <span className="lv-critical"><span className="dot" />Critical &lt; 2 h</span>
            <span className="lv-watch"><span className="dot" />Watch &lt; 8 h</span>
            <span className="lv-clear"><span className="dot" />Stable</span>
            <span><span className="dot" style={{ background: '#ffb21f', width: 9, height: 9 }} />Check requested</span>
            <span>W warming centre · F fire station · H clinic</span>
          </div>
        </div>
        <div className="side panel">
          {selected ? (
            <ScanCard h={selected} clock={clock} outside={selected.blackout?.outside ?? TOWN.outside} onClose={() => setSel(null)}
              onVisited={() => store.patchHousehold(selected.id, { visited: !selected.visited })} />
          ) : (
            <>
              <h2 style={{ marginBottom: 4 }}>Who needs you first</h2>
              <p className="small muted" style={{ marginBottom: 12 }}>Sorted by time until it gets dangerous.</p>
              <ol className="triage">
                {list.map(({ h, s }) => (
                  <li key={h.id} className={'lv-' + s.level + (h.visited ? ' visited' : '')}>
                    <button onClick={() => setSel(h.id)}>
                      <span className="dot" />
                      <span className="tr-main">
                        <b>{h.address}</b>
                        <span className="small muted">{headline(h)}</span>
                        {!h.visited && riskLine(s) && <span className="small tr-risk">{riskLine(s)}</span>}
                      </span>
                      {h.visited ? <span className="tag">Visited</span> : h.checkRequested ? <span className="tag lv-watch lvtag">Check</span> : null}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
      <p className="note" style={{ marginTop: 14 }}>Demo data: Pinecrest and all households are made up.</p>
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
.pin{cursor:pointer;outline:none}
.pin:focus-visible path{stroke:#fff;stroke-width:3}
.pulse{animation:pulse 1.6s ease-out infinite;transform-origin:center;transform-box:fill-box}
@keyframes pulse{from{transform:scale(.6);opacity:.55}to{transform:scale(1.6);opacity:0}}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;color:var(--muted)}
.legend span{display:inline-flex;gap:6px;align-items:center}
.side{max-height:calc(100vh - 120px);overflow:auto;position:sticky;top:80px}
.triage{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.triage button{width:100%;display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:12px;align-items:start;text-align:left;background:var(--raise);border:1px solid var(--line);border-radius:12px;padding:12px;cursor:pointer}
.triage button:hover{border-color:var(--lv)}
.triage .dot{margin-top:6px}
.tr-main{display:grid;gap:2px}
.tr-risk{color:var(--lv);font-weight:700}
.triage .visited{opacity:.5}
.triage .visited .dot{background:var(--muted)}
@media(max-width:900px){.board-grid{grid-template-columns:minmax(0,1fr)}.side{position:static;max-height:none}}
`
