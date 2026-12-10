import { useState } from 'react';
import { PROBLEM_CATEGORIES, SEED_CARS, createProblemReport, generateMessage, loadProblems, loadSettings } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';

export default function ReportProblem() {
  const [form, setForm] = useState({ carId: 'car-corolla', category: 'Noise', description: '', urgency: 'Medium', ownerName: 'Ahmed Raza', ownerPhone: '+92 300 1112233', cnic: '36302-1234567-1' });
  const [video, setVideo] = useState(null);
  const [msg, setMsg] = useState(null);
  const [drafting, setDrafting] = useState(false);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(() => loadProblems());

  const submit = () => {
    if (busy) return; // double-submit protection
    setBusy(true);
    const r = createProblemReport({
      ...form,
      videoName: video?.name || '',
      videoSize: video?.size || 0,
    });
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: `Problem reported — ${r.report.id}. A mechanic will send a written estimate before any work.` });
    setList(loadProblems());
    setForm({ ...form, description: '' });
    setVideo(null);
  };

  const draftWithAi = async () => {
    if (drafting || !form.description.trim()) return;
    setDrafting(true);
    const settings = loadSettings();
    const car = SEED_CARS.find((c) => c.id === form.carId);
    const r = await generateMessage({ apiKey: settings.groqKey, kind: 'problem', context: { car: car ? `${car.make} ${car.year}` : 'car', category: form.category, notes: form.description, urgency: form.urgency } });
    setDraft(r);
    setDrafting(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Report a Problem</h1>
        <p className="text-slate-500">Describe the problem — and record a VIDEO of the noise. The mechanic hears what you hear before quoting.</p>
      </div>

      <Card title="Your car problem">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-600 block mb-1">Your car</label>
            <select className="input" value={form.carId} onChange={(e) => setForm({ ...form, carId: e.target.value })}>
              {SEED_CARS.map((c) => <option key={c.id} value={c.id}>{c.make} {c.year} · {c.plate} ({c.owner})</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Problem category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {PROBLEM_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm text-slate-600 block mb-1">What is wrong? (what do you hear / see, when does it happen?)</label>
            <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Khar khar noise from the front wheel when braking, started two days ago, louder at low speed." />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Video of the problem / noise</label>
            <input type="file" accept="video/*" className="input" onChange={(e) => setVideo(e.target.files?.[0] || null)} />
            {video && <p className="text-xs text-slate-500 mt-1">Selected: {video.name} ({(video.size / 1000000).toFixed(1)} MB). The file stays on your device — only its name is saved in this demo.</p>}
            {!video && <p className="text-xs text-slate-500 mt-1">A short video of the noise helps the mechanic quote right the first time.</p>}
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Urgency</label>
            <select className="input" value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
              <option>Low</option><option>Medium</option><option>High</option><option>Urgent — car not drivable</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Your name</label>
            <input className="input" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Phone</label>
            <input className="input" value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} placeholder="+92 300 1234567" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">CNIC (optional here, required at booking)</label>
            <input className="input" value={form.cnic} onChange={(e) => setForm({ ...form, cnic: e.target.value })} placeholder="36302-1234567-1" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-primary" onClick={submit} disabled={busy}>{busy ? 'Reporting…' : 'Report problem'}</button>
          <button className="btn-secondary" onClick={draftWithAi} disabled={drafting || !form.description.trim()}>{drafting ? 'Drafting…' : 'Draft with Groq AI'}</button>
        </div>
        {draft && (
          <div className="mt-3 rounded-lg bg-orange-50 border border-orange-200 p-3 text-sm">
            <div className="font-medium">AI draft {draft.source === 'groq' ? '(live Groq)' : '(offline template)'}:</div>
            <p className="text-slate-700 mt-1">{draft.message}</p>
            {draft.error && <p className="text-xs text-amber-700 mt-1">{draft.error}</p>}
            <button className="btn-secondary mt-2" onClick={() => setForm({ ...form, description: draft.message })}>Use this text</button>
          </div>
        )}
        {msg && <p className={`mt-3 text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      </Card>

      <Card title="My problem reports">
        {list.length === 0 ? <Empty text="No problems reported yet." /> : (
          <div className="space-y-2">
            {list.map((p) => {
              const car = SEED_CARS.find((c) => c.id === p.carId);
              return (
                <div key={p.id} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{p.id}</span>
                    <Pill tone="blue">{p.category}</Pill>
                    <Pill tone={p.urgency === 'High' || p.urgency.startsWith('Urgent') ? 'red' : 'slate'}>{p.urgency}</Pill>
                    <span className="text-xs text-slate-400">{p.date}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{p.description}</p>
                  <p className="text-xs text-slate-500 mt-1">{car ? `${car.make} ${car.year} · ${car.plate}` : ''} · {p.ownerName} · {p.videoName ? `Video: ${p.videoName} (${(p.videoSize / 1000000).toFixed(1)} MB)` : 'No video attached'}</p>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
