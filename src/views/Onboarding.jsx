import { useState } from 'react';
import { decideApplication, loadApplications, registerMechanic } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';

export default function Onboarding({ role }) {
  const [form, setForm] = useState({ name: '', cnic: '', phone: '+92 ', workshop: '', area: '', city: 'Multan', speciality: '', visitFee: '', experience: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [apps, setApps] = useState(() => loadApplications());

  const submit = () => {
    if (busy) return; // double-submit protection
    setBusy(true);
    const r = registerMechanic(form);
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: `Application ${r.application.id} submitted. Admin will verify your CNIC and workshop — you get the verified badge only after approval.` });
    setApps(loadApplications());
    setForm({ name: '', cnic: '', phone: '+92 ', workshop: '', area: '', city: 'Multan', speciality: '', visitFee: '', experience: '' });
  };

  const decide = (id, approve) => {
    const r = decideApplication(id, approve);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: approve ? `${r.mechanic.name} verified — now listed as a verified mechanic.` : `Application rejected.` });
    setApps(loadApplications());
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Mechanic Onboarding &amp; Verification</h1>
        <p className="text-slate-500">Register with your CNIC and workshop details. Admin verifies you before you get the ✓ badge — no badge, no bookings.</p>
        <p className="text-xs text-slate-400 mt-1">You are viewing as <b>{role}</b>. Admins decide applications below.</p>
      </div>

      {msg && <p className={`text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <Card title="Register as a mechanic">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-600 block mb-1">Full name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ustaad Tariq Mehmood" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">CNIC (required)</label>
            <input className="input" value={form.cnic} onChange={(e) => setForm({ ...form, cnic: e.target.value })} placeholder="36302-1234567-1" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+92 300 1234567" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Workshop name &amp; address</label>
            <input className="input" value={form.workshop} onChange={(e) => setForm({ ...form, workshop: e.target.value })} placeholder="e.g. Tariq Diesel Works, Bosan Road" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Area</label>
            <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. Bosan Road" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">City</label>
            <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
              <option>Multan</option><option>Lahore</option><option>Karachi</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Speciality</label>
            <input className="input" value={form.speciality} onChange={(e) => setForm({ ...form, speciality: e.target.value })} placeholder="e.g. Diesel Engine" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Home visit fee (Rs)</label>
            <input className="input" type="number" min="0" value={form.visitFee} onChange={(e) => setForm({ ...form, visitFee: e.target.value })} placeholder="500" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600 block mb-1">Experience / skill proof</label>
            <input className="input" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 15 years, diesel specialist — workshop photo and CNIC copy checked by admin" />
          </div>
        </div>
        <button className="btn-primary mt-3" onClick={submit} disabled={busy}>{busy ? 'Submitting…' : 'Submit for verification'}</button>
      </Card>

      <Card title="Applications">
        {apps.length === 0 ? <Empty text="No applications yet." /> : (
          <div className="space-y-2">
            {apps.map((a) => (
              <div key={a.id} className="border border-slate-100 rounded-lg p-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{a.name}</span>
                  <Pill tone={a.status === 'approved' ? 'green' : a.status === 'rejected' ? 'red' : 'amber'}>{a.status}</Pill>
                  <span className="text-xs text-slate-400">{a.appliedAt}</span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{a.speciality} · {a.workshop} · {a.area}, {a.city} · Visit fee Rs {a.visitFee} · {a.experience}</p>
                <p className="text-xs text-slate-500">CNIC: {a.cnic} · Phone: {a.phone}</p>
                {a.status === 'pending' && (
                  <div className="mt-2 flex gap-2">
                    <button className="btn-primary" onClick={() => decide(a.id, true)}>Verify &amp; approve</button>
                    <button className="btn-danger" onClick={() => decide(a.id, false)}>Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
