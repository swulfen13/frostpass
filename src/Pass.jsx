import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Icon, Logo } from './Icons.jsx'
import { encodeProfile, headline, hasNeed, HEATING, statusAt, PREP_ITEMS } from './model.js'
import { useT, translate } from './i18n.js'
import { store } from './store.js'
import { TOWN } from './seed.js'

export function passLink(h) {
  const base = location.origin + location.pathname
  return `${base}?p=${encodeProfile(h)}#scan`
}

// Das Türschild: das eine Objekt, das man sich merkt
export function DoorPass({ h, compact }) {
  const t = useT()
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(passLink(h), { type: 'svg', margin: 0, errorCorrectionLevel: 'L', color: { dark: '#0f1c24', light: '#ffffff' } })
      .then(setSvg).catch(() => setSvg(''))
  }, [h])
  const pets = (h.pets || []).reduce((a, p) => a + Number(p.count || 1), 0)
  return (
    <div className={'pass' + (compact ? ' compact' : '')}>
      <div className="pass-top">
        <Logo size={28} />
        <div>
          <b>FrostPass</b>
          <span>{t('pass.sub')}</span>
        </div>
      </div>
      <div className="pass-body">
        <div className="pass-qr" dangerouslySetInnerHTML={{ __html: svg }} />
        <p className="pass-scan"><Icon name="scan" size={18} /> {t('pass.scan')}</p>
        <div className="pass-code num">{h.code}</div>
        <div className="pass-addr">{h.address}</div>
        <div className="pass-icons">
          <span><Icon name="person" size={18} />{h.people.length}</span>
          {pets > 0 && <span><Icon name="paw" size={18} />{pets}</span>}
          {hasNeed(h, 'oxygen') && <span className="o2">O₂</span>}
          {(hasNeed(h, 'mobility') || hasNeed(h, 'bedbound')) && <span>{t('pass.carry')}</span>}
        </div>
      </div>
      <div className="pass-foot">{t('pass.call')} <b>112</b> (EU) · <b>911</b> (US)</div>
    </div>
  )
}

export default function PassView({ h, go, onScan }) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  const s = statusAt(h, 2, TOWN.outside, h.blackout?.startTemp ?? 21)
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
          <button className="btn sm" onClick={onScan}><Icon name="scan" size={18} />{t('home.seeScan')}</button>
          <button className="btn sm" onClick={copy}>{copied ? t('home.copied') : t('home.copy')}</button>
          {!inFrame && <button className="btn sm" onClick={() => window.print()}>{t('home.pdf')}</button>}
        </div>
      </section>

      <div className="pass-title">
          <h1>{t('home.h1')}</h1>
          <p className="muted" style={{ marginTop: 10, maxWidth: 560 }}>{t('home.lead')}</p>
      </div>
      <section className="stack pass-rest">

        <div className={'panel winter lv-' + s.level}>
          <div className="row between">
            <h3><Icon name="snow" size={18} /> {t('home.storm', { town: TOWN.name })}</h3>
            <span className="tag lvtag">{t('home.powerOut')}</span>
          </div>
          <p style={{ margin: '8px 0 14px' }}>
            {t(HEATING[h.heating]?.worksInBlackout ? 'home.heatWorks' : 'home.heatStops', { heating: t('heat.' + h.heating) })} {t('home.check')}
          </p>
          <button className="btn primary" onClick={() => go('blackout')}><Icon name="bolt" size={18} />{t('home.openBlackout')}</button>
        </div>

        <div className="panel">
          <div className="row between" style={{ marginBottom: 12 }}>
            <h3>{t('home.who')}</h3>
            <button className="btn sm ghost" onClick={() => go('profile')}>{t('home.edit')}</button>
          </div>
          <ul className="people">
            {h.people.map((p, i) => (
              <li key={i}>
                <span className="avatar">{(p.name || '?').trim()[0]}</span>
                <div>
                  <b>{p.name || t('home.unnamed')}</b>
                  <div className="small muted">{t('age.' + p.age)}</div>
                </div>
                <div className="chips" style={{ marginLeft: 'auto', justifyContent: 'flex-end' }}>
                  {p.needs.map(n => <span key={n} className="tag">{t('needS.' + n)}</span>)}
                </div>
              </li>
            ))}
          </ul>
          <p className="small muted" style={{ marginTop: 12 }}>{headline(h, t)}</p>
        </div>
        <Prep h={h} />
        <p className="note">{t('home.demo')} {t('pwa.note')}</p>
      </section>
      <Sticker h={h} />
    </main>
  )
}

// Vorsorge-Checkliste mit Fortschrittsring
function Prep({ h }) {
  const t = useT()
  const prep = h.prep || {}
  const done = PREP_ITEMS.filter(k => prep[k]).length
  const total = PREP_ITEMS.length
  const r = 26, c = 2 * Math.PI * r
  return (
    <div className="panel prep">
      <div className="prep-head">
        <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true">
          <circle cx="34" cy="34" r={r} fill="none" stroke="var(--line)" strokeWidth="8" />
          <circle cx="34" cy="34" r={r} fill="none" stroke={done === total ? 'var(--clear)' : 'var(--signal)'} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${(done / total) * c} ${c}`} transform="rotate(-90 34 34)" className="ring" />
          <text x="34" y="40" textAnchor="middle" fontSize="17" fontWeight="800" fill="var(--ink)" fontFamily="var(--display)">{done}/{total}</text>
        </svg>
        <div>
          <h3>{t('prep.h')}</h3>
          <p className="small muted">{done === total ? t('prep.done') : t('prep.count', { done, total })}</p>
        </div>
      </div>
      <ul className="prep-list">
        {PREP_ITEMS.map(k => (
          <li key={k}>
            <label htmlFor={'prep-' + k}>
              <input id={'prep-' + k} type="checkbox" checked={!!prep[k]} onChange={e => store.patchHousehold(h.id, { prep: { ...prep, [k]: e.target.checked } })} />
              <span>{t('prep.' + k)}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Druckansicht: Türschild + Infos, zweisprachig (Haushaltssprache + Englisch für Einsatzkräfte)
function Sticker({ h }) {
  const t = useT()
  const both = (key, vars) => { const a = t(key, vars), b = translate('en', key, vars); return a === b ? a : `${a} / ${b}` }
  const sh = h.shutoffs || {}
  return (
    <div className="print-only sticker" aria-hidden="true">
      <DoorPass h={h} compact />
      <div className="st-info">
        <h2>{both('st.for')}</h2>
        <h3>{both('st.people')}</h3>
        <ul>{h.people.map((p, i) => <li key={i}><b>{p.name}</b> – {both('age.' + p.age)}{p.needs.length ? ': ' + p.needs.map(n => both('need.' + n)).join(', ') : ''}</li>)}</ul>
        {(h.devices || []).map((d, i) => <p key={i}>{d.name} · {both('sc.battery')} {d.batteryHours} h</p>)}
        <h3>{both('st.shutoffs')}</h3>
        <ul>
          {sh.gas && <li><b>{both('sc.gas')}:</b> {sh.gas}</li>}
          {sh.water && <li><b>{both('sc.water')}:</b> {sh.water}</li>}
          {sh.power && <li><b>{both('sc.power')}:</b> {sh.power}</li>}
        </ul>
        {(h.pets || []).length > 0 && <><h3>{both('sc.pets')}</h3><ul>{h.pets.map((p, i) => <li key={i}>{p.type}{p.where ? ' – ' + p.where : ''}</li>)}</ul></>}
        <h3>{both('st.access')}</h3>
        <ul>
          {h.keyLocation && <li><b>{both('sc.key')}:</b> {h.keyLocation}</li>}
          {h.contact?.name && <li><b>{both('sc.contact')}:</b> {h.contact.name} {h.contact.phone}</li>}
          {h.buddy?.name && <li><b>{both('sc.buddy')}:</b> {h.buddy.name} {h.buddy.phone} {h.buddy.address}</li>}
        </ul>
        {h.notes && <p>{h.notes}</p>}
      </div>
    </div>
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
.winter{background:color-mix(in srgb,var(--lv) 9%,var(--surface));border-color:color-mix(in srgb,var(--lv) 35%,var(--line))}
.winter h3{display:flex;gap:8px;align-items:center}
.prep-head{display:flex;gap:14px;align-items:center;margin-bottom:12px}
.ring{transition:stroke-dasharray .5s ease}
.prep-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:2px 16px}
.prep-list label{display:flex;gap:10px;align-items:center;min-height:40px;cursor:pointer}
.prep-list input{width:20px;height:20px;accent-color:var(--signal);flex:none}
.print-only{display:none}
@media print{
  @page{margin:12mm}
  body{background:#fff!important;color:#000!important}
  .app>*:not(main),.pass-grid>*:not(.sticker){display:none!important}
  .pass-grid{display:block!important;padding:0!important}
  .sticker{display:grid!important;grid-template-columns:300px 1fr;gap:24px;align-items:start;color:#000}
  .sticker .pass{box-shadow:none;transform:none}
  .st-info h2{font-size:20px;margin-bottom:6px}
  .st-info h3{font-size:14px;margin:12px 0 4px}
  .st-info ul{margin:0;padding-left:18px;font-size:13px}
  .st-info p{font-size:13px}
}
`
