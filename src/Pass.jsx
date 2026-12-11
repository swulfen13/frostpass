import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Icon, Logo } from './Icons.jsx'
import { encodeProfile, headline, hasNeed, AGE, NEEDS, HEATING, statusAt } from './model.js'
import { TOWN } from './seed.js'

export function passLink(h) {
  const base = location.origin + location.pathname
  return `${base}?p=${encodeProfile(h)}#scan`
}

// Das Türschild: das eine Objekt, das man sich merkt
export function DoorPass({ h, compact }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(passLink(h), { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0f1c24', light: '#ffffff' } })
      .then(setSvg).catch(() => setSvg(''))
  }, [h])
  const pets = (h.pets || []).reduce((a, p) => a + Number(p.count || 1), 0)
  return (
    <div className={'pass' + (compact ? ' compact' : '')}>
      <div className="pass-top">
        <Logo size={28} />
        <div>
          <b>FrostPass</b>
          <span>Emergency info for responders</span>
        </div>
      </div>
      <div className="pass-body">
        <div className="pass-qr" dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="pass-scan"><Icon name="scan" size={18} /> Scan with any phone camera</p>
        <div className="pass-code num">{h.code}</div>
        <div className="pass-addr">{h.address}</div>
        <div className="pass-icons">
          <span><Icon name="person" size={18} />{h.people.length}</span>
          {pets > 0 && <span><Icon name="paw" size={18} />{pets}</span>}
          {hasNeed(h, 'oxygen') && <span className="o2">O₂</span>}
          {(hasNeed(h, 'mobility') || hasNeed(h, 'bedbound')) && <span>Needs carrying help</span>}
        </div>
      </div>
      <div className="pass-foot">In an emergency call <b>112</b> (EU) · <b>911</b> (US)</div>
    </div>
  )
}

export default function PassView({ h, go, onScan }) {
  const [copied, setCopied] = useState(false)
  const s = statusAt(h, 0, TOWN.outside, h.blackout?.startTemp ?? 21)
  const inFrame = (() => { try { return window.self !== window.top } catch { return true } })()
  const copy = async () => {
    try { await navigator.clipboard.writeText(passLink(h)); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { setCopied(false) }
  }
  return (
    <main className="page pass-grid">
      <style>{css}</style>
      <section className="pass-wrap">
        <DoorPass h={h} />
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn sm" onClick={onScan}><Icon name="scan" size={18} />See what responders see</button>
          <button className="btn sm" onClick={copy}>{copied ? 'Link copied' : 'Copy pass link'}</button>
          {!inFrame && <button className="btn sm" onClick={() => window.print()}>Print door sticker</button>}
        </div>
      </section>

      <div className="pass-title">
          <h1>Your door pass is ready</h1>
          <p className="muted" style={{ marginTop: 10, maxWidth: 560 }}>
            Stick it inside your front door or on the fridge. If firefighters or paramedics come in,
            one scan tells them who lives here, who needs help and where the gas valve is.
          </p>
      </div>
      <section className="stack pass-rest">

        <div className={'panel winter lv-' + s.level}>
          <div className="row between">
            <h3><Icon name="snow" size={18} /> Winter storm warning in {TOWN.name}</h3>
            <span className="tag lvtag">Power out since 2 h</span>
          </div>
          <p style={{ margin: '8px 0 14px' }}>
            Your heating is a <b>{HEATING[h.heating]?.label.toLowerCase()}</b>
            {HEATING[h.heating]?.worksInBlackout ? ' – it keeps working without power.' : ' – it stops when the power goes out.'}
            {' '}Check how long your home stays safe.
          </p>
          <button className="btn primary" onClick={() => go('blackout')}><Icon name="bolt" size={18} />Open blackout mode</button>
        </div>

        <div className="panel">
          <div className="row between" style={{ marginBottom: 12 }}>
            <h3>Who lives here</h3>
            <button className="btn sm ghost" onClick={() => go('profile')}>Edit profile</button>
          </div>
          <ul className="people">
            {h.people.map((p, i) => (
              <li key={i}>
                <span className="avatar">{(p.name || '?').trim()[0]}</span>
                <div>
                  <b>{p.name || 'Unnamed'}</b>
                  <div className="small muted">{AGE[p.age]?.label}</div>
                </div>
                <div className="chips" style={{ marginLeft: 'auto', justifyContent: 'flex-end' }}>
                  {p.needs.map(n => <span key={n} className="tag">{NEEDS[n]?.short}</span>)}
                </div>
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ marginTop: 12 }}>{headline(h)}</p>
        </div>
        <p className="note">Demo household with made-up data. Your real profile stays on your device until you share it.</p>
      </section>
    </main>
  )
}

const css = `
.pass-grid{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);grid-template-areas:"pass title" "pass rest";grid-template-rows:auto 1fr;gap:16px clamp(20px,3vw,44px);align-items:start}
.pass-title{grid-area:title}.pass-rest{grid-area:rest}
.pass-wrap{grid-area:pass;display:grid;gap:16px;justify-items:center;position:sticky;top:90px}
@media(max-width:860px){.pass-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"title" "pass" "rest";grid-template-rows:auto}.pass-wrap{position:static}}
.pass{width:min(100%,380px);background:#fff;color:#0f1c24;border-radius:18px;overflow:hidden;border:1px solid #d7dee3;box-shadow:0 1px 0 #d7dee3,0 18px 40px -24px rgba(15,28,36,.45);transform:rotate(-1.2deg)}
.pass.compact{transform:none;width:100%;max-width:300px}
.pass-top{display:flex;gap:12px;align-items:center;background:#e5482d;color:#fff;padding:14px 18px}
.pass-top b{display:block;font-family:var(--display);font-size:20px;letter-spacing:-.02em;line-height:1.1}
.pass-top span{font-size:13px;opacity:.95}
.pass-body{padding:22px 24px 18px;display:grid;justify-items:center;gap:6px;text-align:center}
.pass-qr{width:min(100%,230px);aspect-ratio:1}
.pass-qr svg{width:100%;height:100%;display:block}
.pass-scan{display:flex;gap:6px;align-items:center;font-size:13px;color:#51606a;margin-top:8px}
.pass-code{font-size:30px;font-weight:800;letter-spacing:.04em;margin-top:4px}
.pass-addr{font-weight:600}
.pass-icons{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}
.pass-icons span{display:inline-flex;align-items:center;gap:5px;border:1.5px solid #0f1c24;border-radius:999px;padding:3px 10px;font-weight:700;font-size:14px}
.pass-icons .o2{background:#0f1c24;color:#fff}
.pass-foot{border-top:2px dashed #d7dee3;padding:12px 18px;font-size:14px;text-align:center}
.people{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.people li{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:var(--bg);font-family:var(--display);font-weight:800;flex:none}
.winter{background:color-mix(in srgb,var(--lv) 9%,var(--surface));border-color:color-mix(in srgb,var(--lv) 35%,var(--line))}
.winter h3{display:flex;gap:8px;align-items:center}
@media print{.bar,.row,.stack{display:none!important}.pass{transform:none;box-shadow:none}.page{display:block}}
`
