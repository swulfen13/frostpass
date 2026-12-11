import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons.jsx'
import { statusAt, indoorTemp, fmtHours, HEATING, SAFE_TEMP, DANGER_TEMP, isVulnerable, evText, evShort } from './model.js'
import { useT } from './i18n.js'
import { store } from './store.js'
import { TOWN } from './seed.js'

const SPAN = 24 // Stunden auf der Kurve

function clockAt(hoursFromStart, hoursIn, lang) {
  const d = new Date(Date.now() + (hoursFromStart - hoursIn) * 3600e3)
  return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
}

function Curve({ h, hoursIn, outside, startTemp, events }) {
  const t = useT()
  const ref = useRef(null)
  useEffect(() => {
    const s = ref.current
    if (!s) return
    const draw = () => {
      const W = s.clientWidth, H = s.clientHeight
      if (!W || !H) return
      const m = { l: 44, r: 16, t: 58, b: 34 }
      const lo = Math.min(Math.floor(outside) - 1, 4), hi = Math.max(startTemp + 2, 22)
      const x = t => m.l + (t / SPAN) * (W - m.l - m.r)
      const y = v => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b)
      const pts = Array.from({ length: 97 }, (_, i) => { const t = (i / 96) * SPAN; return [x(t), y(indoorTemp(h, t, outside, startTemp))] })
      const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')
      const area = line + `L${x(SPAN)} ${H - m.b}L${x(0)} ${H - m.b}Z`
      const ticks = W < 520 ? [0, 6, 12, 18, 24] : [0, 3, 6, 9, 12, 15, 18, 21, 24]
      const yt = [lo, 0, DANGER_TEMP, SAFE_TEMP, hi].filter((v, i, a) => a.indexOf(v) === i && v >= lo && v <= hi)
      const nowT = indoorTemp(h, hoursIn, outside, startTemp)
      const band = (a, b, c) => `<rect x="${m.l}" y="${y(Math.min(b, hi))}" width="${W - m.l - m.r}" height="${Math.max(0, y(Math.max(a, lo)) - y(Math.min(b, hi)))}" fill="${c}" opacity=".10"/>`
      let lastX = -99, row = 0
      const evs = events.filter(e => e.at <= SPAN).map((e, i) => {
        const ex = x(Math.max(0, e.at))
        row = ex - lastX < 24 ? 1 - row : 0
        lastX = ex
        const cy = m.t - 16 - row * 24
        const c = e.severity === 'critical' ? 'var(--critical)' : 'var(--watch)'
        return `<line x1="${ex}" x2="${ex}" y1="${cy}" y2="${H - m.b}" stroke="${c}" stroke-dasharray="3 4" stroke-width="1.5"/>
          <circle cx="${ex}" cy="${cy}" r="11" fill="${c}" stroke="var(--surface)" stroke-width="2"/><text x="${ex}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" style="stroke:none">${i + 1}</text>`
      }).join('')
      const nx = x(hoursIn), ny = y(nowT)
      const labLeft = nx > W - 140
      s.innerHTML = `
        ${band(SAFE_TEMP, hi, 'var(--clear)')}${band(DANGER_TEMP, SAFE_TEMP, 'var(--watch)')}${band(lo, DANGER_TEMP, 'var(--critical)')}
        ${yt.map(v => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--muted)">${v}°</text>`).join('')}
        ${ticks.map(tk => `<text x="${x(tk)}" y="${H - m.b + 20}" text-anchor="middle" font-size="12" fill="var(--muted)">${tk === 0 ? t('chart.out') : '+' + tk + ' h'}</text>`).join('')}
        <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--heat)" stop-opacity=".45"/><stop offset="1" stop-color="var(--clear)" stop-opacity=".05"/></linearGradient></defs>
        <path d="${area}" fill="url(#g)"/>
        <path d="${line}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        ${evs}
        <line x1="${nx}" x2="${nx}" y1="${m.t}" y2="${H - m.b}" stroke="var(--signal)" stroke-width="2"/>
        <circle cx="${nx}" cy="${ny}" r="7" fill="var(--signal)" stroke="var(--bg)" stroke-width="3"/>
        <text x="${labLeft ? nx - 12 : nx + 12}" y="${ny - 12}" text-anchor="${labLeft ? 'end' : 'start'}" font-size="15" font-weight="700" fill="var(--ink)">${t('chart.now', { t: nowT.toFixed(1) })}</text>`
    }
    const ro = new ResizeObserver(draw)
    ro.observe(s)
    draw()
    return () => ro.disconnect()
  }, [h, hoursIn, outside, startTemp, events, t.lang])
  return <div className="fig"><svg ref={ref} role="img" aria-label={t('chart.aria')} /></div>
}

// Live-Wetter über Open-Meteo (kostenlos, kein Schlüssel nötig)
function Weather({ city, setCity, onTemp }) {
  const t = useT()
  const [state, setState] = useState({ busy: false, msg: '' })
  const load = async e => {
    e.preventDefault()
    if (!city.trim()) return
    setState({ busy: true, msg: '' })
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 8000)
    const get = url => fetch(url, { signal: ctl.signal }).then(r => r.json())
    try {
      const g = await get(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=${t.lang}&name=${encodeURIComponent(city.trim())}`)
      const place = g.results?.[0]
      if (!place) { setState({ busy: false, msg: t('bo.notFound') }); return }
      const w = await get(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m`)
      const temp = w.current?.temperature_2m
      if (typeof temp !== 'number') throw new Error('no temp')
      onTemp(temp)
      setState({ busy: false, msg: t('bo.liveSet', { t: temp.toFixed(1), city: place.name }) })
    } catch {
      setState({ busy: false, msg: t('bo.liveErr') })
    } finally {
      clearTimeout(timer)
    }
  }
  return (
    <form className="weather" onSubmit={load}>
      <label className="f" htmlFor="bo-city">{t('bo.live')}
        <span className="wrow">
          <input id="bo-city" type="text" value={city} placeholder={t('bo.cityPh')} onChange={e => setCity(e.target.value)} />
          <button className="btn sm" type="submit" disabled={state.busy}>{state.busy ? t('bo.loading') : t('bo.load')}</button>
        </span>
      </label>
      {state.msg && <p className="small muted" aria-live="polite">{state.msg}</p>}
    </form>
  )
}

export default function BlackoutView({ h, go }) {
  const t = useT()
  const [hoursIn, setHoursIn] = useState(2)
  const [outside, setOutside] = useState(h.blackout?.outside ?? TOWN.outside)
  const [startTemp, setStartTemp] = useState(h.blackout?.startTemp ?? 21)
  const [city, setCity] = useState(h.city || '')
  useEffect(() => { store.patchHousehold(h.id, { blackout: { ...h.blackout, outside, startTemp }, city }) }, [outside, startTemp, city]) // eslint-disable-line
  const s = statusAt(h, hoursIn, outside, startTemp)
  const heat = HEATING[h.heating]
  const next = s.next && s.next.at <= SPAN ? s.next : null
  const passed = s.overdue

  let title
  if (next) title = t('risk.in', { text: evText(t, next), time: fmtHours(next.at - hoursIn, t) })
  else if (passed.length) title = t('bo.actNow', { text: evText(t, passed[passed.length - 1]) })
  else title = t('bo.allSafe')

  return (
    <main className={'page lv-' + s.level}>
      <style>{css}</style>
      <header className="bo-head">
        <div>
          <span className="tag lvtag"><span className="dot" />{t('bo.' + s.level)}</span>
          <h1 style={{ marginTop: 12 }}>{title}</h1>
          {next && passed.length > 0 && <p className="already"><Icon name="alert" size={18} />{t('bo.already', { list: passed.map(e => evShort(t, e)).join(', ') })}</p>}
          <p className="muted" style={{ marginTop: 8 }}>
            {t(heat?.worksInBlackout ? 'bo.heatWorks' : 'bo.heatStops', { heating: t('heat.' + h.heating) })}
            {isVulnerable(h) ? ' ' + t('bo.vul') : ''}
          </p>
        </div>
        <div className="bo-now">
          <div className="num big">{s.temp.toFixed(1)}°</div>
          <div className="small muted">{t('bo.insideNow', { t: outside })}</div>
        </div>
      </header>

      <section className="bo-grid">
        <div className="panel chart-panel">
          <Curve h={h} hoursIn={hoursIn} outside={outside} startTemp={startTemp} events={s.events} />
        </div>
        <div className="panel stack ctl">
          <label className="f" htmlFor="bo-in">{t('bo.outFor')} <span className="num">{hoursIn === 0 ? '0 ' + t('h.h') : fmtHours(hoursIn, t)}</span>
            <input id="bo-in" type="range" min="0" max="24" step="0.25" value={hoursIn} onChange={e => setHoursIn(+e.target.value)} /></label>
          <Weather city={city} setCity={setCity} onTemp={v => setOutside(Math.round(v))} />
          <label className="f" htmlFor="bo-out">{t('bo.outside')} <span className="num">{outside} °C</span>
            <input id="bo-out" type="range" min="-30" max="20" step="1" value={outside} onChange={e => setOutside(+e.target.value)} /></label>
          <label className="f" htmlFor="bo-st">{t('bo.start')} <span className="num">{startTemp} °C</span>
            <input id="bo-st" type="range" min="15" max="25" step="0.5" value={startTemp} onChange={e => setStartTemp(+e.target.value)} /></label>
          <div className="check">
            {h.safe ? (
              <>
                <p><b>{t('bo.okDone')}</b> {t('bo.okText')}</p>
                <button className="btn sm" onClick={() => store.patchHousehold(h.id, { safe: false })}>{t('bo.okUndo')}</button>
              </>
            ) : h.checkRequested ? (
              <>
                <p><b>{t('bo.requested')}</b> {t('bo.requestedText')}</p>
                <button className="btn sm" onClick={() => store.patchHousehold(h.id, { checkRequested: false })}>{t('bo.cancel')}</button>
              </>
            ) : (
              <div className="two">
                <button className="btn primary" onClick={() => store.patchHousehold(h.id, { checkRequested: true, safe: false })}><Icon name="alert" size={18} />{t('bo.ask')}</button>
                <button className="btn" onClick={() => store.patchHousehold(h.id, { safe: true, checkRequested: false })}><Icon name="check" size={18} />{t('bo.ok')}</button>
              </div>
            )}
            <p className="small muted">{t('bo.emergency')}</p>
          </div>
        </div>
      </section>

      <section className="bo-low">
        <div>
          <h2>{t('bo.when')}</h2>
          <ol className="tl">
            {s.events.map((e, i) => (
              <li key={i} className={(e.severity === 'critical' ? 'lv-critical' : 'lv-watch') + (e.at <= hoursIn ? ' done' : '')}>
                <span className="n">{i + 1}</span>
                <span className="num t">{e.at > SPAN ? t('bo.over24') : clockAt(e.at, hoursIn, t.lang)}</span>
                <span>{evText(t, e)}<span className="small muted"> · {e.at <= hoursIn ? t('bo.passed') : t('bo.in', { time: fmtHours(e.at - hoursIn, t) })}</span></span>
              </li>
            ))}
            {!s.events.length && <li><span className="muted">{t('bo.nothing')}</span></li>}
          </ol>
          {h.buddy?.name && (
            <div className="panel buddy">
              <span className="avatar">{h.buddy.name.trim()[0]}</span>
              <div>
                <b>{t('bo.buddy')}: {h.buddy.name}</b>
                <p className="small muted">{t('bo.buddyText', { name: h.buddy.name })}{h.buddy.phone ? <> · <span className="num">{h.buddy.phone}</span></> : null}{h.buddy.address ? ' · ' + h.buddy.address : ''}</p>
              </div>
            </div>
          )}
        </div>
        <div>
          <h2>{t('bo.do')}</h2>
          <ul className="tips">
            {[1, 2, 3, 4, 5].map(i => <li key={i}><b>{t('tip' + i + 'b')}</b> {t('tip' + i)}</li>)}
          </ul>
          <button className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => go('pass')}>{t('bo.back')}</button>
        </div>
      </section>
      <p className="note" style={{ marginTop: 20 }}>{t('bo.model')}</p>
    </main>
  )
}

const css = `
.bo-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;align-items:end;margin-bottom:22px}
.bo-head h1{color:var(--ink);max-width:22ch}
.bo-now{text-align:right}
.already{display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:700;color:var(--critical)}
.big{font-size:clamp(44px,7vw,72px);font-weight:800;line-height:1;color:var(--lv)}
.bo-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px}
.chart-panel{padding:10px 6px 4px;display:flex;flex-direction:column}
.chart-panel .fig{flex:1}
.fig{position:relative;min-height:360px}
.fig>svg{position:absolute;inset:0;width:100%;height:100%}
.fig text{paint-order:stroke;stroke:var(--surface);stroke-width:4px}
.ctl label .num{font-weight:700;color:var(--ink)}
.ctl label{display:grid;grid-template-columns:1fr auto;align-items:center}
.ctl label input{grid-column:1/-1}
.check{display:grid;gap:10px;border-top:1px solid var(--line);padding-top:14px}
.two{display:grid;gap:8px}
.weather{display:grid;gap:6px;padding-bottom:12px;border-bottom:1px solid var(--line)}
.ctl .weather label{grid-template-columns:minmax(0,1fr)}
.wrow{display:flex;gap:8px}
.wrow input{flex:1}
.buddy{display:flex;gap:12px;align-items:center;margin-top:18px}
.bo-low{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,3vw,44px);margin-top:30px}
.bo-low h2{margin-bottom:14px}
.tl{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.tl li{display:grid;grid-template-columns:28px max-content minmax(0,1fr);gap:12px;align-items:baseline}
.tl .n{width:24px;height:24px;border-radius:50%;background:var(--lv);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;align-self:center}
.tl .t{font-weight:700}
.tl li.done{opacity:.6}
.tips{margin:0;padding-left:20px;display:grid;gap:10px}
@media(max-width:860px){.bo-grid,.bo-low{grid-template-columns:minmax(0,1fr)}.bo-head{grid-template-columns:minmax(0,1fr)}.bo-now{text-align:left}}
@media(max-width:600px){.fig{min-height:280px}}
`
