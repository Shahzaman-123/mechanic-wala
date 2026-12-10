import { useEffect, useState } from 'react';
import { BOOKING_FEE, SEED_CARS, TIME_SLOTS, TODAY, cancelBooking, createBooking, getMechanic, loadJobs, loadMechanics, rescheduleBooking } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';
import { STATUS_LABELS } from '../lib/engine.js';

export default function Booking({ prefill }) {
  const [form, setForm] = useState({ mechanicId: prefill?.mechanicId || 'm-rafiq', type: 'home', date: TODAY, time: '10:00', address: 'Gulgasht Colony, Multan', customerName: 'Ahmed Raza', phone: '+92 300 1112233', cnic: '36302-1234567-1', carId: 'car-corolla', category: 'Noise', description: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [jobs, setJobs] = useState(() => loadJobs());
  const [resched, setResched] = useState({});

  useEffect(() => {
    if (prefill?.mechanicId) setForm((f) => ({ ...f, mechanicId: prefill.mechanicId }));
  }, [prefill]);

  const submit = () => {
    if (busy) return; // double-submit protection
    setBusy(true);
    const r = createBooking(form);
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: `Booked — ${r.job.id} with ${getMechanic(r.job.mechanicId)?.name} on ${r.job.date} at ${r.job.time}. Booking fee Rs ${BOOKING_FEE} (payable at booking). The mechanic must send a written estimate before any work.` });
    setJobs(loadJobs());
  };

  const cancel = (id) => {
    const r = cancelBooking(id);
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${id} cancelled.` });
    setJobs(loadJobs());
  };

  const doReschedule = (id) => {
    const v = resched[id];
    if (!v) return;
    const r = rescheduleBooking(id, v.date, v.time);
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${id} rescheduled to ${v.date} at ${v.time}.` });
    setJobs(loadJobs());
  };

  const mechanics = loadMechanics().filter((m) => m.verified);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Booking</h1>
        <p className="text-slate-500">Home visit or workshop visit. Booking fee Rs {BOOKING_FEE} — shown up front, no hidden charges.</p>
      </div>

      <Card title="Book a mechanic">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-600 block mb-1">Mechanic (verified only)</label>
            <select className="input" value={form.mechanicId} onChange={(e) => setForm({ ...form, mechanicId: e.target.value })}>
              {mechanics.map((m) => <option key={m.id} value={m.id}>{m.name} — {m.speciality} ({m.area}, {m.city}) · ★{m.rating}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Visit type</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="home">Home visit — mechanic comes to you</option>
              <option value="workshop">Workshop visit — you go to the workshop</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Date</label>
            <input type="date" className="input" value={form.date} min={TODAY} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Time slot</label>
            <select className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })}>
              {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Car</label>
            <select className="input" value={form.carId} onChange={(e) => setForm({ ...form, carId: e.target.value })}>
              {SEED_CARS.map((c) => <option key={c.id} value={c.id}>{c.make} {c.year} · {c.plate}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Problem category</label>
            <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Brakes" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600 block mb-1">Problem (short)</label>
            <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Khar khar noise from the front wheel" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600 block mb-1">Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Your name</label>
            <input className="input" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600 block mb-1">CNIC (required at booking)</label>
            <input className="input" value={form.cnic} onChange={(e) => setForm({ ...form, cnic: e.target.value })} placeholder="36302-1234567-1" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="btn-primary" onClick={submit} disabled={busy}>{busy ? 'Booking…' : `Book — fee Rs ${BOOKING_FEE}`}</button>
          <span className="text-xs text-slate-500">The same mechanic cannot be booked twice in one slot — overlapping slots are blocked automatically.</span>
        </div>
        {msg && <p className={`mt-3 text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      </Card>

      <Card title="My bookings">
        {jobs.length === 0 ? <Empty text="No bookings yet." /> : (
          <div className="space-y-2">
            {jobs.slice(0, 12).map((j) => {
              const m = getMechanic(j.mechanicId);
              const canChange = !['paid', 'done', 'cancelled', 'disputed'].includes(j.status);
              return (
                <div key={j.id} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{j.id}</span>
                    <Pill tone={j.status === 'paid' ? 'green' : j.status === 'disputed' ? 'red' : j.status === 'cancelled' ? 'slate' : 'amber'}>{STATUS_LABELS[j.status] || j.status}</Pill>
                    <span className="text-xs text-slate-500">{j.date} {j.time} · {j.type === 'home' ? 'Home visit' : 'Workshop'}</span>
                    <span className="text-xs text-slate-500">Fee Rs {j.bookingFee}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{j.customerName} — {j.description} · {m?.name}</p>
                  {canChange && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <input type="date" className="input !w-auto" value={resched[j.id]?.date || j.date} onChange={(e) => setResched({ ...resched, [j.id]: { date: e.target.value, time: resched[j.id]?.time || j.time } })} />
                      <select className="input !w-auto" value={resched[j.id]?.time || j.time} onChange={(e) => setResched({ ...resched, [j.id]: { date: resched[j.id]?.date || j.date, time: e.target.value } })}>
                        {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <button className="btn-secondary" onClick={() => doReschedule(j.id)}>Reschedule</button>
                      <button className="btn-danger" onClick={() => cancel(j.id)}>Cancel booking</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
