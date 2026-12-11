import { useState } from 'react'
import { Icon } from './Icons.jsx'
import { AGE, NEEDS, HEATING, INSULATION } from './model.js'
import { store } from './store.js'
import { DoorPass } from './Pass.jsx'
import { useT } from './i18n.js'

const clone = o => JSON.parse(JSON.stringify(o))

function Field({ id, label, value, onChange, type = 'text', placeholder }) {
  return (
    <label className="f" htmlFor={id}>{label}
      <input id={id} type={type} value={value ?? ''} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </label>
  )
}

export default function ProfileView({ h, go }) {
  const t = useT()
  const [d, setD] = useState(() => clone(h))
  const [saved, setSaved] = useState(false)
  const set = (fn) => { setD(prev => { const n = clone(prev); fn(n); return n }); setSaved(false) }
  const save = (e) => { e.preventDefault(); store.saveHousehold(d); setSaved(true) }

  return (
    <main className="page">
      <style>{css}</style>
      <form className="pf" onSubmit={save}>
        <div className="pf-main stack">
          <div>
            <h1>{t('pf.h1')}</h1>
            <p className="muted" style={{ marginTop: 8 }}>{t('pf.lead')}</p>
          </div>

          <fieldset className="panel stack">
            <legend><Icon name="house" size={18} />{t('pf.home')}</legend>
            <div className="g2">
              <Field id="pf-addr" label={t('pf.address')} value={d.address} onChange={v => set(n => { n.address = v })} />
              <Field id="pf-city" label={t('pf.city')} value={d.city} placeholder={t('bo.cityPh')} onChange={v => set(n => { n.city = v })} />
              <Field id="pf-floor" label={t('pf.floor')} value={d.building?.floor} placeholder={t('pf.floorPh')} onChange={v => set(n => { n.building.floor = v })} />
              <label className="f" htmlFor="pf-type">{t('pf.building')}
                <select id="pf-type" value={d.building?.type} onChange={e => set(n => { n.building.type = e.target.value })}>
                  <option value="house">{t('pf.house')}</option><option value="apartment">{t('pf.apartment')}</option>
                </select></label>
              <label className="f" htmlFor="pf-ins">{t('pf.insulation')}
                <select id="pf-ins" value={d.building?.insulation} onChange={e => set(n => { n.building.insulation = e.target.value })}>
                  {Object.keys(INSULATION).map(k => <option key={k} value={k}>{t('ins.' + k)}</option>)}
                </select></label>
              <label className="f" htmlFor="pf-heat">{t('pf.heating')}
                <select id="pf-heat" value={d.heating} onChange={e => set(n => { n.heating = e.target.value })}>
                  {Object.keys(HEATING).map(k => <option key={k} value={k}>{t('heat.' + k)}</option>)}
                </select></label>
            </div>
          </fieldset>

          <fieldset className="panel stack">
            <legend><Icon name="person" size={18} />{t('pf.people')}</legend>
            {d.people.map((p, i) => (
              <div className="person" key={i}>
                <div className="g2">
                  <Field id={`pf-pn-${i}`} label={t('pf.name')} value={p.name} onChange={v => set(n => { n.people[i].name = v })} />
                  <label className="f" htmlFor={`pf-pa-${i}`}>{t('pf.age')}
                    <select id={`pf-pa-${i}`} value={p.age} onChange={e => set(n => { n.people[i].age = e.target.value })}>
                      {Object.keys(AGE).map(k => <option key={k} value={k}>{t('age.' + k)}</option>)}
                    </select></label>
                </div>
                <div className="chips" role="group" aria-label={t('pf.needs')}>
                  {Object.keys(NEEDS).map(k => (
                    <button type="button" key={k} className="chip" aria-pressed={p.needs.includes(k)}
                      onClick={() => set(n => { const a = n.people[i].needs; n.people[i].needs = a.includes(k) ? a.filter(x => x !== k) : [...a, k] })}>{t('need.' + k)}</button>
                  ))}
                </div>
                {d.people.length > 1 && <button type="button" className="btn sm ghost rm" onClick={() => set(n => { n.people.splice(i, 1) })}><Icon name="x" size={16} />{t('pf.remove')}</button>}
              </div>
            ))}
            <button type="button" className="btn sm" onClick={() => set(n => { n.people.push({ name: '', age: 'adult', needs: [] }) })}><Icon name="plus" size={16} />{t('pf.addPerson')}</button>
          </fieldset>

          <fieldset className="panel stack">
            <legend><Icon name="bolt" size={18} />{t('pf.devices')}</legend>
            {(d.devices || []).map((dv, i) => (
              <div className="g3" key={i}>
                <Field id={`pf-dn-${i}`} label={t('pf.device')} value={dv.name} onChange={v => set(n => { n.devices[i].name = v })} />
                <Field id={`pf-db-${i}`} type="number" label={t('pf.battery')} value={dv.batteryHours} onChange={v => set(n => { n.devices[i].batteryHours = Number(v) })} />
                <button type="button" className="btn sm ghost" onClick={() => set(n => { n.devices.splice(i, 1) })} aria-label={t('pf.remove')}><Icon name="x" size={16} /></button>
              </div>
            ))}
            <button type="button" className="btn sm" onClick={() => set(n => { n.devices = [...(n.devices || []), { name: '', batteryHours: 4 }] })}><Icon name="plus" size={16} />{t('pf.addDevice')}</button>
          </fieldset>

          <fieldset className="panel stack">
            <legend><Icon name="paw" size={18} />{t('pf.pets')}</legend>
            {(d.pets || []).map((pt, i) => (
              <div className="g3" key={i}>
                <Field id={`pf-tt-${i}`} label={t('pf.animal')} value={pt.type} onChange={v => set(n => { n.pets[i].type = v })} />
                <Field id={`pf-tw-${i}`} label={t('pf.where')} value={pt.where} onChange={v => set(n => { n.pets[i].where = v })} />
                <button type="button" className="btn sm ghost" onClick={() => set(n => { n.pets.splice(i, 1) })} aria-label={t('pf.remove')}><Icon name="x" size={16} /></button>
              </div>
            ))}
            <button type="button" className="btn sm" onClick={() => set(n => { n.pets = [...(n.pets || []), { type: '', count: 1, where: '' }] })}><Icon name="plus" size={16} />{t('pf.addPet')}</button>
          </fieldset>

          <fieldset className="panel stack">
            <legend><Icon name="house" size={18} />{t('pf.buddy')}</legend>
            <p className="small muted">{t('pf.buddyLead')}</p>
            <div className="g2">
              <Field id="pf-bn" label={t('pf.buddyName')} value={d.buddy?.name} onChange={v => set(n => { n.buddy = { ...(n.buddy || {}), name: v } })} />
              <Field id="pf-bp" type="tel" label={t('pf.buddyPhone')} value={d.buddy?.phone} onChange={v => set(n => { n.buddy = { ...(n.buddy || {}), phone: v } })} />
              <Field id="pf-ba" label={t('pf.buddyAddr')} value={d.buddy?.address} onChange={v => set(n => { n.buddy = { ...(n.buddy || {}), address: v } })} />
            </div>
          </fieldset>

          <fieldset className="panel stack">
            <legend><Icon name="flame" size={18} />{t('pf.shutoffs')}</legend>
            <div className="g2">
              <Field id="pf-gas" label={t('pf.gas')} value={d.shutoffs?.gas} onChange={v => set(n => { n.shutoffs.gas = v })} />
              <Field id="pf-water" label={t('pf.water')} value={d.shutoffs?.water} onChange={v => set(n => { n.shutoffs.water = v })} />
              <Field id="pf-power" label={t('pf.power')} value={d.shutoffs?.power} onChange={v => set(n => { n.shutoffs.power = v })} />
              <Field id="pf-key" label={t('pf.key')} value={d.keyLocation} onChange={v => set(n => { n.keyLocation = v })} />
              <Field id="pf-cn" label={t('pf.contact')} value={d.contact?.name} onChange={v => set(n => { n.contact.name = v })} />
              <Field id="pf-cp" type="tel" label={t('pf.phone')} value={d.contact?.phone} onChange={v => set(n => { n.contact.phone = v })} />
            </div>
            <label className="f" htmlFor="pf-notes">{t('pf.notes')}
              <textarea id="pf-notes" value={d.notes} onChange={e => set(n => { n.notes = e.target.value })} /></label>
          </fieldset>
        </div>

        <aside className="pf-side">
          <DoorPass h={d} compact />
          <button className="btn primary" type="submit"><Icon name="check" size={18} />{saved ? t('pf.saved') : t('pf.save')}</button>
          {saved && <button className="btn" type="button" onClick={() => go('pass')}>{t('bo.back')}</button>}
          <p className="note">{t('pf.passNote')}</p>
        </aside>
      </form>
    </main>
  )
}

const css = `
.pf{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:clamp(20px,3vw,40px);align-items:start}
.pf-side{position:sticky;top:90px;display:grid;gap:12px}
fieldset{margin:0;min-width:0}
legend{display:flex;gap:8px;align-items:center;font-family:var(--display);font-weight:700;font-size:18px;padding:0 6px}
.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
.g3{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:12px;align-items:end}
.person{display:grid;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--line)}
.rm{justify-self:start}
@media(max-width:860px){.pf{grid-template-columns:minmax(0,1fr)}.pf-side{position:static;justify-items:center}.pf-side .btn{width:min(100%,300px)}}
@media(max-width:520px){.g3{grid-template-columns:minmax(0,1fr) auto}.g3 label:nth-child(2){grid-column:1}}
`
