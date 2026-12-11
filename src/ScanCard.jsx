import { Icon } from './Icons.jsx'
import { headline, statusAt, riskLine } from './model.js'
import { useT } from './i18n.js'

// Was Einsatzkräfte nach dem Scan sehen: das Wichtigste zuerst, groß und dicht.
export default function ScanCard({ h, clock, outside, onClose, onVisited }) {
  const t = useT()
  const s = h.id !== 'scanned' && clock != null ? statusAt(h, clock, outside, h.blackout?.startTemp ?? 21) : null
  const sh = h.shutoffs || {}
  return (
    <article className={'scan ' + (s ? 'lv-' + s.level : '')}>
      <style>{css}</style>
      <header className="scan-head">
        <div className="row between">
          <span className="num scan-code">{h.code}</span>
          {onClose && <button className="btn sm ghost" onClick={onClose} aria-label={t('sc.close')}><Icon name="x" size={18} /></button>}
        </div>
        <h2 className="scan-addr">{h.address}{h.building?.floor ? <span className="muted"> · {h.building.floor}</span> : null}</h2>
        <p className="scan-line">{headline(h, t)}</p>
        {s && (
          <p className="scan-risk"><span className="dot" />
            {riskLine(s, t) || t('sc.noDanger')}{' · '}{t('sc.inside', { t: s.temp.toFixed(0) })}
          </p>
        )}
        {h.checkRequested && <p className="scan-req"><Icon name="alert" size={16} />{t('sc.asked')}</p>}
        {h.safe && <p className="scan-ok"><Icon name="check" size={16} />{t('sc.safe')}</p>}
      </header>

      <section>
        <h3>{t('sc.people')}</h3>
        <ul className="scan-list">
          {h.people.map((p, i) => (
            <li key={i}>
              <b>{p.name}</b> <span className="muted">{t('age.' + p.age)}</span>
              {p.needs.length > 0 && <div className="chips" style={{ marginTop: 4 }}>{p.needs.map(n => <span key={n} className="tag need">{t('need.' + n)}</span>)}</div>}
            </li>
          ))}
        </ul>
      </section>

      {(h.devices || []).length > 0 && (
        <section>
          <h3>{t('sc.devices')}</h3>
          <ul className="scan-list">{h.devices.map((d, i) => <li key={i}><Icon name="bolt" size={16} /> {d.name} · {t('sc.battery')} <span className="num">{d.batteryHours} h</span></li>)}</ul>
        </section>
      )}

      <section>
        <h3>{t('sc.shutoffs')}</h3>
        <dl className="scan-dl">
          <dt><Icon name="flame" size={16} />{t('sc.gas')}</dt><dd>{sh.gas || '—'}</dd>
          <dt><Icon name="drop" size={16} />{t('sc.water')}</dt><dd>{sh.water || '—'}</dd>
          <dt><Icon name="bolt" size={16} />{t('sc.power')}</dt><dd>{sh.power || '—'}</dd>
        </dl>
      </section>

      {(h.pets || []).length > 0 && (
        <section>
          <h3>{t('sc.pets')}</h3>
          <ul className="scan-list">{h.pets.map((p, i) => <li key={i}><Icon name="paw" size={16} /> {p.count > 1 ? p.count + ' × ' : ''}{p.type}{p.where ? <span className="muted"> · {p.where}</span> : null}</li>)}</ul>
        </section>
      )}

      <section>
        <h3>{t('sc.access')}</h3>
        <dl className="scan-dl">
          <dt><Icon name="key" size={16} />{t('sc.key')}</dt><dd>{h.keyLocation || '—'}</dd>
          <dt><Icon name="phone" size={16} />{t('sc.contact')}</dt><dd>{h.contact?.name || '—'}{h.contact?.phone ? <> · <span className="num">{h.contact.phone}</span></> : null}</dd>
        </dl>
      </section>

      {h.buddy?.name && (
        <section>
          <h3>{t('sc.buddy')}</h3>
          <p><b>{h.buddy.name}</b>{h.buddy.address ? ' · ' + h.buddy.address : ''}{h.buddy.phone ? <> · <span className="num">{h.buddy.phone}</span></> : null}</p>
        </section>
      )}

      {h.notes && <section><h3>{t('sc.notes')}</h3><p>{h.notes}</p></section>}

      {onVisited && (
        <div className="row" style={{ paddingTop: 6 }}>
          <button className="btn primary" onClick={onVisited}><Icon name="check" size={18} />{h.visited ? t('sc.undo') : t('sc.mark')}</button>
        </div>
      )}
    </article>
  )
}

const css = `
.scan{display:grid;gap:18px;color:var(--ink)}
.scan section{display:grid;gap:8px;border-top:1px solid var(--line);padding-top:14px}
.scan h3{font-size:13px;color:var(--muted);font-family:var(--text);font-weight:700}
.scan-head{display:grid;gap:6px}
.scan-code{font-size:15px;font-weight:800;letter-spacing:.04em;color:var(--signal)}
.scan-addr{font-size:clamp(24px,3vw,30px)}
.scan-addr .muted{font-weight:600}
.scan-line{font-family:var(--display);font-size:19px;font-weight:700}
.scan-risk{display:flex;gap:8px;align-items:center;font-weight:700;color:var(--lv)}
.scan-ok{display:flex;gap:8px;align-items:center;font-weight:700;color:var(--clear)}
.scan-req{display:flex;gap:8px;align-items:center;font-weight:700;color:var(--watch)}
.scan-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.scan-list li{display:block}
.scan-list svg{vertical-align:-3px}
.need{background:color-mix(in srgb,var(--critical) 16%,transparent);color:var(--critical)}
.scan-dl{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:6px 14px;margin:0}
.scan-dl dt{display:flex;gap:6px;align-items:center;font-weight:700}
.scan-dl dd{margin:0}
`
