import { useState } from 'react';
import { billVariance, estimateTotal, getJob, loadDisputes, loadSettings, resetDemo, resolveDispute, saveSettings, testGroqConnection } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';

export default function Admin({ settings, onSettings }) {
  const [form, setForm] = useState(settings);
  const [savedMsg, setSavedMsg] = useState(null);
  const [testMsg, setTestMsg] = useState(null);
  const [testing, setTesting] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [resetMsg, setResetMsg] = useState(null);
  const [msg, setMsg] = useState(null);
  const [resolution, setResolution] = useState({});
  const [adjust, setAdjust] = useState({});
  const [disputes, setDisputes] = useState(() => loadDisputes());

  const save = () => {
    const clean = { ...form, groqKey: form.groqKey.trim(), businessName: form.businessName.trim() || 'MechanicWala' };
    saveSettings(clean);
    onSettings(clean);
    setSavedMsg('Settings saved — stored only in this browser, never in code.');
  };

  const test = async () => {
    if (testing) return;
    setTesting(true);
    setTestMsg(null);
    const r = await testGroqConnection(form.groqKey.trim());
    setTestMsg(r);
    setTesting(false);
  };

  const reset = () => {
    if (window.confirm('Reset all MechanicWala data back to the demo (5 mechanics, 47 jobs, 1 open dispute)?')) {
      resetDemo();
      setResetMsg('Demo data restored — reload the page to see it.');
    }
  };

  const resolve = (d) => {
    const r = resolveDispute(d.id, resolution[d.id] || '', !!adjust[d.id]);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: `Dispute ${d.id} resolved.` });
    setDisputes(loadDisputes());
  };

  const open = disputes.filter((d) => d.status === 'open');
  const closed = disputes.filter((d) => d.status === 'resolved');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin, Disputes &amp; Settings</h1>
        <p className="text-slate-500">Resolve bill disputes, manage the business, and hold the Groq key. Admin only.</p>
      </div>

      {msg && <p className={`text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <Card title={`Open disputes (${open.length})`}>
        {open.length === 0 ? <Empty text="No open disputes. Every bill matches its estimate." /> : (
          <div className="space-y-3">
            {open.map((d) => {
              const job = getJob(d.jobId);
              const v = job ? billVariance(job) : 0;
              return (
                <div key={d.id} className="border border-red-200 bg-red-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{d.id} · Job {d.jobId}</span>
                    <Pill tone="red">Open</Pill>
                    <span className="text-xs text-slate-500">{d.createdAt}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{d.reason}</p>
                  {job && (
                    <p className="text-sm mt-1">Estimate: <b>Rs {estimateTotal(job.estimate).toLocaleString()}</b> · Bill: <b>Rs {job.bill.total.toLocaleString()}</b> · Over by <b className="text-red-700">Rs {v.toLocaleString()}</b></p>
                  )}
                  <div className="mt-2 space-y-2">
                    <input className="input" placeholder="How was it resolved? e.g. Bill adjusted to the approved estimate, extra oil removed." value={resolution[d.id] || ''} onChange={(e) => setResolution({ ...resolution, [d.id]: e.target.value })} />
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input type="checkbox" checked={!!adjust[d.id]} onChange={(e) => setAdjust({ ...adjust, [d.id]: e.target.checked })} className="accent-orange-600" />
                      Adjust the bill back to the approved estimate
                    </label>
                    <button className="btn-primary" onClick={() => resolve(d)}>Resolve dispute</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {closed.length > 0 && (
        <Card title={`Resolved disputes (${closed.length})`}>
          <div className="space-y-2">
            {closed.map((d) => (
              <div key={d.id} className="border border-slate-100 rounded-lg p-3 text-sm">
                <div className="flex items-center gap-2"><span className="font-medium">{d.id} · Job {d.jobId}</span><Pill tone="green">Resolved</Pill></div>
                <p className="text-slate-600 mt-1">{d.reason}</p>
                <p className="text-slate-500 mt-1">Resolution: {d.resolution}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card title="Business profile">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-600 block mb-1">Business name</label>
            <input className="input" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Launch city</label>
            <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary mt-3" onClick={save}>Save settings</button>
        {savedMsg && <p className="mt-3 text-sm rounded-lg px-3 py-2 bg-emerald-50 text-emerald-700">{savedMsg}</p>}
      </Card>

      <Card title="Groq API key (live AI drafts)">
        <p className="text-sm text-slate-600">
          Without a key, problem reports and estimate explanations are drafted from built-in templates (they work fully).
          With a key, Groq drafts them live (model <code className="bg-slate-100 px-1 rounded">openai/gpt-oss-120b</code>).
          Get a key free at <span className="font-medium text-slate-800">console.groq.com</span> — paste it here, never share it.
        </p>
        <div className="mt-3 flex gap-2">
          <input type={showKey ? 'text' : 'password'} value={form.groqKey} autoComplete="off" spellCheck={false}
            onChange={(e) => setForm({ ...form, groqKey: e.target.value })}
            placeholder="gsk_…" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
          <button className="btn-secondary" onClick={() => setShowKey(!showKey)}>{showKey ? 'Hide' : 'Show'}</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-primary" onClick={save}>Save settings</button>
          <button className="btn-secondary" onClick={test} disabled={testing}>{testing ? 'Testing…' : 'Test Groq connection'}</button>
          {form.groqKey && <button className="btn-secondary" onClick={() => { setForm({ ...form, groqKey: '' }); }}>Remove key</button>}
        </div>
        {testMsg && <p className={`mt-3 text-sm rounded-lg px-3 py-2 ${testMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{testMsg.message}</p>}
      </Card>

      <Card title="Your data & security">
        <p className="text-sm text-slate-600">
          Mechanics, jobs, estimates, bills, reviews and disputes live in this browser's localStorage only.
          Nothing is sent to any server except Groq — and only when you add a key and press a "Draft with Groq AI" button.
          Roles (Customer / Mechanic / Admin) are a demo switcher in the header: they change which actions each screen shows,
          but there is no server login — this is a single-browser demo, not a production multi-user system.
        </p>
        <button className="btn-secondary mt-3" onClick={reset}>Reset demo data</button>
        {resetMsg && <p className="mt-3 text-sm rounded-lg px-3 py-2 bg-emerald-50 text-emerald-700">{resetMsg}</p>}
      </Card>

      <Card title="About this app">
        <p className="text-sm text-slate-600">
          MechanicWala is built from Hamza Farooqi's TikTok pitch (@creativesbyhamza, 5 Dec 2026):
          verified mechanics, Uber-style ratings, the problem reported with a video of the noise,
          home or workshop visit, and a written estimate before work — because the trust problem comes before the car problem.
          Demo data shows Thursday 10 December 2026. All demo numbers (mechanics, jobs, prices) are invented for the build;
          the video itself has no app, no prices and no demo data.
        </p>
      </Card>
    </div>
  );
}
