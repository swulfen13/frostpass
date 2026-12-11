import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons.jsx'
import { statusAt, indoorTemp, fmtHours, HEATING, SAFE_TEMP, DANGER_TEMP, isVulnerable } from './model.js'
import { store } from './store.js'
import { TOWN } from './seed.js'

const SPAN = 24 // Stunden auf der Kurve

function clockAt(hoursFromStart, hoursIn) {
  const d = new Date(Date.now() + (hoursFromStart - hoursIn) * 3600e3)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function Curve({ h, hoursIn, outside, startTemp, events }) {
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
        ${ticks.map(t => `<text x="${x(t)}" y="${H - m.b + 20}" text-anchor="middle" font-size="12" fill="var(--muted)">${t === 0 ? 'Power out' : '+' + t + ' h'}</text>`).join('')}
        <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--heat)" stop-opacity=".45"/><stop offset="1" stop-color="var(--clear)" stop-opacity=".05"/></linearGradient></defs>
        <path d="${area}" fill="url(#g)"/>
        <path d="${line}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
        ${evs}
        <line x1="${nx}" x2="${nx}" y1="${m.t}" y2="${H - m.b}" stroke="var(--signal)" stroke-width="2"/>
        <circle cx="${nx}" cy="${ny}" r="7" fill="var(--signal)" stroke="var(--bg)" stroke-width="3"/>
        <text x="${labLeft ? nx - 12 : nx + 12}" y="${ny - 12}" text-anchor="${labLeft ? 'end' : 'start'}" font-size="15" font-weight="700" fill="var(--ink)">Now ${nowT.toFixed(1)} °C</text>`
    }
    const ro = new ResizeObserver(draw)
    ro.observe(s)
    draw()
    return () => ro.disconnect()
  }, [h, hoursIn, outside, startTemp, events])
  return <div className="fig"><svg ref={ref} role="img" aria-label="Indoor temperature over the next 24 hours" /></div>
}

export default function BlackoutView({ h, go }) {
  const [hoursIn, setHoursIn] = useState(2)
  const [outside, setOutside] = useState(h.blackout?.outside ?? TOWN.outside)
  const [startTemp, setStartTemp] = useState(h.blackout?.startTemp ?? 21)
  useEffect(() => { store.patchHousehold(h.id, { blackout: { ...h.blackout, outside, startTemp } }) }, [outside, startTemp]) // eslint-disable-line
  const s = statusAt(h, hoursIn, outside, startTemp)
  const heat = HEATING[h.heating]
  const next = s.next && s.next.at <= SPAN ? s.next : null
  const passed = s.overdue

  let title
  if (next) title = `${next.text} in ${fmtHours(next.at - hoursIn)}`
  else if (passed.length) title = `${passed[passed.length - 1].text} – act now`
  else title = 'Your home stays safe for the next 24 hours'

  return (
    <main className={'page lv-' + s.level}>
      <style>{css}</style>
      <header className="bo-head">
        <div>
          <span className="tag lvtag"><span className="dot" />{s.level === 'clear' ? 'Safe for now' : s.level === 'watch' ? 'Keep an eye on it' : 'Critical'}</span>
          <h1 style={{ marginTop: 12 }}>{title}</h1>
          {next && passed.length > 0 && <p className="already"><Icon name="alert" size={18} />Already now: {passed.map(e => e.text.replace(/ –.*/, '').replace(/^B/, 'b')).join(', ')}</p>}
          <p className="muted" style={{ marginTop: 8 }}>
            {heat?.worksInBlackout ? `Your ${heat.label.toLowerCase()} keeps heating without power.` : `Your ${heat?.label.toLowerCase()} needs electricity, so it stopped when the power went out.`}
            {isVulnerable(h) ? ' Someone in your home is vulnerable to cold, so we warn at 18 °C instead of 12 °C.' : ''}
          </p>
        </div>
        <div className="bo-now">
          <div className="num big">{s.temp.toFixed(1)}°</div>
          <div className="small muted">inside now · {outside} °C outside</div>
        </div>
      </header>

      <section className="bo-grid">
        <div className="panel chart-panel">
          <Curve h={h} hoursIn={hoursIn} outside={outside} startTemp={startTemp} events={s.events} />
        </div>
        <div className="panel stack ctl">
          <label className="f" htmlFor="bo-in">Power has been out for <span className="num">{fmtHours(hoursIn) === 'now' ? '0 h' : fmtHours(hoursIn)}</span>
            <input id="bo-in" type="range" min="0" max="24" step="0.25" value={hoursIn} onChange={e => setHoursIn(+e.target.value)} /></label>
          <label className="f" htmlFor="bo-out">Outside temperature <span className="num">{outside} °C</span>
            <input id="bo-out" type="range" min="-25" max="8" step="1" value={outside} onChange={e => setOutside(+e.target.value)} /></label>
          <label className="f" htmlFor="bo-st">Inside when the power went out <span className="num">{startTemp} °C</span>
            <input id="bo-st" type="range" min="15" max="25" step="0.5" value={startTemp} onChange={e => setStartTemp(+e.target.value)} /></label>
          <div className="check">
            {h.checkRequested ? (
              <>
                <p><b>Check requested.</b> Responders see your home highlighted on their board.</p>
                <button className="btn sm" onClick={() => store.patchHousehold(h.id, { checkRequested: false })}>Cancel request</button>
              </>
            ) : (
              <button className="btn primary" onClick={() => store.patchHousehold(h.id, { checkRequested: true })}><Icon name="alert" size={18} />Ask responders for a check</button>
            )}
            <p className="small muted">Life in danger? Call <b>112</b> (EU) or <b>911</b> (US) first.</p>
          </div>
        </div>
      </section>

      <section className="bo-low">
        <div>
          <h2>What happens when</h2>
          <ol className="tl">
            {s.events.map((e, i) => (
              <li key={i} className={(e.severity === 'critical' ? 'lv-critical' : 'lv-watch') + (e.at <= hoursIn ? ' done' : '')}>
                <span className="n">{i + 1}</span>
                <span className="num t">{e.at > SPAN ? '> 24 h' : clockAt(e.at, hoursIn)}</span>
                <span>{e.text}<span className="small muted"> · {e.at <= hoursIn ? 'passed' : 'in ' + fmtHours(e.at - hoursIn)}</span></span>
              </li>
            ))}
            {!s.events.length && <li><span className="muted">Nothing critical expected.</span></li>}
          </ol>
        </div>
        <div>
          <h2>Do this now</h2>
          <ul className="tips">
            <li><b>Gather everyone in one small room</b>, close the doors and hang blankets over windows.</li>
            <li><b>Never heat with a gas stove, grill or generator indoors.</b> Carbon monoxide kills without warning.</li>
            <li><b>Keep the fridge closed.</b> It stays cold for about 4 hours, a full freezer about 48.</li>
            <li><b>Layer up and wear a hat</b>, also in bed. Eat and drink something warm if you can.</li>
            <li><b>Check on your neighbours</b>, especially if they live alone.</li>
          </ul>
          <button className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => go('pass')}>Back to door pass</button>
        </div>
      </section>
      <p className="note" style={{ marginTop: 20 }}>Estimate based on a simple cooling model (Newton's law), your insulation and building type. Real homes vary – when in doubt, ask for help.</p>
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
.chart-panel{padding:10px 6px 4px}
.fig{position:relative;min-height:360px}
.fig>svg{position:absolute;inset:0;width:100%;height:100%}
.fig text{paint-order:stroke;stroke:var(--surface);stroke-width:4px}
.ctl label .num{font-weight:700;color:var(--ink)}
.ctl label{display:grid;grid-template-columns:1fr auto;align-items:center}
.ctl label input{grid-column:1/-1}
.check{display:grid;gap:10px;border-top:1px solid var(--line);padding-top:14px}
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
