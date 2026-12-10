import { useState } from 'react';
import { approveEstimate, billVariance, estimateTotal, generateMessage, getMechanic, loadJobs, loadSettings, rejectEstimate, sendEstimate } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';
import { STATUS_LABELS } from '../lib/engine.js';

export default function Estimate({ role }) {
  const [msg, setMsg] = useState(null);
  const [items, setItems] = useState({});
  const [labour, setLabour] = useState({});
  const [drafts, setDrafts] = useState({});
  const [drafting, setDrafting] = useState({});
  const [jobs, setJobs] = useState(() => loadJobs());

  const refresh = () => setJobs(loadJobs());

  const getItems = (jobId) => items[jobId] || [{ label: '', amount: '' }];
  const setItemsFor = (jobId, v) => setItems({ ...items, [jobId]: v });

  const send = (job) => {
    const r = sendEstimate(job.id, getItems(job.id), Number(labour[job.id] || 0));
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `Estimate sent for ${job.id} — Rs ${r.job.estimate.total}. The owner must approve before any work.` });
    refresh();
  };

  const approve = (job) => {
    const r = approveEstimate(job.id);
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${job.id}: estimate approved. Work may start.` });
    refresh();
  };

  const reject = (job) => {
    const r = rejectEstimate(job.id);
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${job.id}: estimate rejected — the mechanic must revise it.` });
    refresh();
  };

  const draftExplain = async (job) => {
    if (drafting[job.id] || !job.estimate) return;
    setDrafting({ ...drafting, [job.id]: true });
    const settings = loadSettings();
    const r = await generateMessage({ apiKey: settings.groqKey, kind: 'estimate', context: { job: `${job.id} — ${job.description}`, items: job.estimate.items.map((i) => `${i.label} Rs ${i.amount}`).join(', '), total: job.estimate.total } });
    setDrafts({ ...drafts, [job.id]: r });
    setDrafting({ ...drafting, [job.id]: false });
  };

  const awaiting = jobs.filter((j) => j.status === 'requested');
  const sent = jobs.filter((j) => j.status === 'estimate-sent');
  const withEstimate = jobs.filter((j) => j.estimate && j.bill);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Estimate Before Work</h1>
        <p className="text-slate-500">The anti-overcharge core: a written, itemised estimate FIRST. No approval, no work. The bill must match the estimate.</p>
        <p className="text-xs text-slate-400 mt-1">You are viewing as <b>{role}</b>. Mechanics send estimates; owners approve them. Switch role in the header to try both sides.</p>
      </div>

      {msg && <p className={`text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <Card title={`Jobs waiting for an estimate (${awaiting.length})`}>
        {awaiting.length === 0 ? <Empty text="No jobs are waiting for an estimate right now." /> : (
          <div className="space-y-3">
            {awaiting.map((j) => {
              const m = getMechanic(j.mechanicId);
              const its = getItems(j.id);
              return (
                <div key={j.id} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{j.id}</span>
                    <Pill tone="amber">{STATUS_LABELS[j.status]}</Pill>
                    <span className="text-xs text-slate-500">{j.customerName} · {j.description} · {m?.name}</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {its.map((it, i) => (
                      <div key={i} className="flex gap-2">
                        <input className="input flex-1" placeholder="Part / service, e.g. Brake pads (pair)" value={it.label} onChange={(e) => { const v = [...its]; v[i] = { ...v[i], label: e.target.value }; setItemsFor(j.id, v); }} />
                        <input className="input !w-32" type="number" min="0" placeholder="Rs" value={it.amount} onChange={(e) => { const v = [...its]; v[i] = { ...v[i], amount: e.target.value }; setItemsFor(j.id, v); }} />
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <button className="btn-secondary" onClick={() => setItemsFor(j.id, [...its, { label: '', amount: '' }])}>+ Add part</button>
                      <input className="input !w-40" type="number" min="0" placeholder="Labour Rs" value={labour[j.id] || ''} onChange={(e) => setLabour({ ...labour, [j.id]: e.target.value })} />
                      <span className="text-sm self-center">Total: Rs {(its.reduce((s, i) => s + (Number(i.amount) || 0), 0) + (Number(labour[j.id]) || 0)).toLocaleString()}</span>
                    </div>
                  </div>
                  <button className="btn-primary mt-2" onClick={() => send(j)}>Send written estimate</button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title={`Estimates waiting for owner approval (${sent.length})`}>
        {sent.length === 0 ? <Empty text="No estimates are waiting for approval." /> : (
          <div className="space-y-3">
            {sent.map((j) => {
              const m = getMechanic(j.mechanicId);
              return (
                <div key={j.id} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{j.id}</span>
                    <span className="text-xs text-slate-500">{j.customerName} · {j.description} · {m?.name}</span>
                  </div>
                  <table className="w-full text-sm mt-2">
                    <tbody>
                      {j.estimate.items.map((it, i) => (
                        <tr key={i} className="border-b"><td className="py-1">{it.label}</td><td className="py-1 text-right">Rs {it.amount.toLocaleString()}</td></tr>
                      ))}
                      <tr className="border-b"><td className="py-1">Labour</td><td className="py-1 text-right">Rs {j.estimate.labour.toLocaleString()}</td></tr>
                      <tr><td className="py-1 font-semibold">Total estimate</td><td className="py-1 text-right font-bold">Rs {j.estimate.total.toLocaleString()}</td></tr>
                    </tbody>
                  </table>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button className="btn-primary" onClick={() => approve(j)}>Approve — work may start</button>
                    <button className="btn-danger" onClick={() => reject(j)}>Reject — revise estimate</button>
                    <button className="btn-secondary" onClick={() => draftExplain(j)} disabled={drafting[j.id]}>{drafting[j.id] ? 'Drafting…' : 'Explain with Groq AI'}</button>
                  </div>
                  {drafts[j.id] && (
                    <div className="mt-2 rounded-lg bg-orange-50 border border-orange-200 p-3 text-sm">
                      <div className="font-medium">Estimate explained {drafts[j.id].source === 'groq' ? '(live Groq)' : '(offline template)'}:</div>
                      <p className="text-slate-700 mt-1">{drafts[j.id].message}</p>
                      {drafts[j.id].error && <p className="text-xs text-amber-700 mt-1">{drafts[j.id].error}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title="Bill vs estimate — the trust proof">
        {withEstimate.length === 0 ? <Empty text="No billed jobs yet." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b"><th className="py-2">Job</th><th className="py-2 text-right">Estimate</th><th className="py-2 text-right">Final bill</th><th className="py-2 text-right pr-3">Variance</th><th className="py-2 pl-3">Verdict</th></tr></thead>
              <tbody>
                {withEstimate.slice(0, 10).map((j) => {
                  const v = billVariance(j);
                  return (
                    <tr key={j.id} className="border-b">
                      <td className="py-2 font-medium">{j.id}</td>
                      <td className="py-2 text-right">Rs {estimateTotal(j.estimate).toLocaleString()}</td>
                      <td className="py-2 text-right">Rs {j.bill.total.toLocaleString()}</td>
                      <td className={`py-2 text-right font-medium pr-3 ${v === 0 ? 'text-emerald-700' : 'text-red-700'}`}>{v === 0 ? 'Rs 0' : `+Rs ${v.toLocaleString()}`}</td>
                      <td className="py-2 pl-3">{v === 0 ? <Pill tone="green">Bill matches estimate ✓</Pill> : <Pill tone="red">Over estimate — dispute</Pill>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
