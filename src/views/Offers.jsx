import { useState } from 'react';
import { BOOKING_FEE, TIME_SLOTS, TODAY, buyOffer, deleteOffer, getMechanic, loadJobs, loadMechanics, loadOffers, saveOffer } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';

export default function Offers({ role }) {
  const [offers, setOffers] = useState(() => loadOffers());
  const [form, setForm] = useState({ name: '', detail: '', price: '' });
  const [msg, setMsg] = useState(null);
  const [buy, setBuy] = useState({});
  const [busy, setBusy] = useState(false);

  const save = (offer) => {
    const r = saveOffer(offer);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setOffers(loadOffers());
    setMsg({ ok: true, text: `Offer "${r.offer.name}" saved.` });
  };

  const add = () => {
    const r = saveOffer({ name: form.name, detail: form.detail, price: Number(form.price) });
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setOffers(loadOffers());
    setForm({ name: '', detail: '', price: '' });
    setMsg({ ok: true, text: `Offer "${r.offer.name}" added.` });
  };

  const remove = (id) => {
    deleteOffer(id);
    setOffers(loadOffers());
    setMsg({ ok: true, text: 'Offer deleted.' });
  };

  const doBuy = (offer) => {
    if (busy) return;
    const b = buy[offer.id] || {};
    setBusy(true);
    const r = buyOffer(offer.id, {
      mechanicId: b.mechanicId || 'm-rafiq',
      customerName: b.customerName || 'Ahmed Raza',
      phone: b.phone || '+92 300 1112233',
      cnic: b.cnic || '36302-1234567-1',
      date: b.date || TODAY,
      time: b.time || '10:00',
      address: b.address || 'Gulgasht Colony, Multan',
      carId: b.carId || 'car-corolla',
    });
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setOffers(loadOffers());
    setMsg({ ok: true, text: `Package bought — job ${r.job.id} created with the fixed price Rs ${offer.price} (pre-approved estimate). Booking fee Rs ${BOOKING_FEE}.` });
  };

  const mechanics = loadMechanics().filter((m) => m.verified);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Service Offers / Packages</h1>
        <p className="text-slate-500">Fixed-price packages — the "service offer" revenue line. Price is fixed, so the estimate is pre-approved: no surprise, ever.</p>
        <p className="text-xs text-slate-400 mt-1">You are viewing as <b>{role}</b>. Admins manage offers; customers buy them.</p>
      </div>

      {msg && <p className={`text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <div className="grid md:grid-cols-2 gap-4">
        {offers.length === 0 ? <Empty text="No offers yet." /> : offers.map((o) => (
          <div key={o.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold">{o.name}</div>
                <p className="text-sm text-slate-500 mt-1">{o.detail}</p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xl font-bold">Rs {o.price.toLocaleString()}</div>
                <div className="text-xs text-slate-500">{o.sold} sold</div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 items-center">
              <Pill tone={o.active ? 'green' : 'slate'}>{o.active ? 'Active' : 'Paused'}</Pill>
              <button className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => save({ ...o, active: !o.active })}>{o.active ? 'Pause' : 'Activate'}</button>
              <button className="btn-danger !px-2 !py-1 !text-xs" onClick={() => remove(o.id)}>Delete</button>
            </div>
            <div className="mt-3 border-t pt-3 space-y-2">
              <div className="text-sm font-medium">Buy this package</div>
              <div className="grid grid-cols-2 gap-2">
                <select className="input" value={(buy[o.id] || {}).mechanicId || 'm-rafiq'} onChange={(e) => setBuy({ ...buy, [o.id]: { ...(buy[o.id] || {}), mechanicId: e.target.value } })}>
                  {mechanics.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <input type="date" className="input" value={(buy[o.id] || {}).date || TODAY} min={TODAY} onChange={(e) => setBuy({ ...buy, [o.id]: { ...(buy[o.id] || {}), date: e.target.value } })} />
                <select className="input" value={(buy[o.id] || {}).time || '10:00'} onChange={(e) => setBuy({ ...buy, [o.id]: { ...(buy[o.id] || {}), time: e.target.value } })}>
                  {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
                </select>
                <input className="input" placeholder="CNIC 36302-1234567-1" value={(buy[o.id] || {}).cnic || ''} onChange={(e) => setBuy({ ...buy, [o.id]: { ...(buy[o.id] || {}), cnic: e.target.value } })} />
              </div>
              <button className="btn-primary" onClick={() => doBuy(o)} disabled={busy}>Buy — Rs {o.price.toLocaleString()} + Rs {BOOKING_FEE} booking fee</button>
            </div>
          </div>
        ))}
      </div>

      <Card title="Add a package (admin)">
        <div className="grid sm:grid-cols-3 gap-3">
          <input className="input" placeholder="Package name, e.g. Winter Checkup" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="What is included?" value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} />
          <input className="input" type="number" min="0" placeholder="Price Rs" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>
        <button className="btn-primary mt-3" onClick={add}>Add package</button>
      </Card>
    </div>
  );
}
