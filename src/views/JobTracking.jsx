import { useState } from 'react';
import { STATUS_LABELS, advanceJob, getMechanic, loadJobs } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';

const PIPELINE = ['requested', 'estimate-sent', 'approved', 'en-route', 'in-progress', 'done', 'paid'];
const NEXT_LABEL = { approved: 'Mark mechanic en route', 'en-route': 'Mark work started', 'in-progress': 'Mark work done' };

export default function JobTracking({ role }) {
  const [jobs, setJobs] = useState(() => loadJobs());
  const [filter, setFilter] = useState('all');
  const [openLog, setOpenLog] = useState(null);

  const visible = jobs.filter((j) => filter === 'all' || j.status === filter);

  const advance = (job) => {
    const r = advanceJob(job.id);
    if (r.error) alert(r.error);
    setJobs(loadJobs());
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Job Tracking</h1>
        <p className="text-slate-500">Every job, every status — visible to the owner at all times. No silent work.</p>
        <p className="text-xs text-slate-400 mt-1">You are viewing as <b>{role}</b>. Status actions are the mechanic's job; owners watch the log.</p>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {['all', ...PIPELINE, 'disputed', 'cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize ${filter === s ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {s === 'all' ? 'All jobs' : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? <Empty text="No jobs in this status." /> : (
        <div className="space-y-3">
          {visible.slice(0, 20).map((j) => {
            const m = getMechanic(j.mechanicId);
            const step = PIPELINE.indexOf(j.status);
            return (
              <Card key={j.id} title={`${j.id} — ${j.description}`}>
                <div className="flex items-center gap-2 flex-wrap text-sm">
                  <span className="text-slate-500">{j.customerName} · {m?.name} · {j.date} {j.time} · {j.type === 'home' ? 'Home visit' : 'Workshop'}</span>
                  <Pill tone={j.status === 'paid' ? 'green' : j.status === 'disputed' ? 'red' : j.status === 'cancelled' ? 'slate' : 'amber'}>{STATUS_LABELS[j.status] || j.status}</Pill>
                  {j.estimate && <span className="text-xs text-slate-500">Estimate Rs {j.estimate.total.toLocaleString()}</span>}
                  {j.bill && <span className="text-xs text-slate-500">Bill Rs {j.bill.total.toLocaleString()}</span>}
                </div>
                {j.status !== 'disputed' && j.status !== 'cancelled' && (
                  <div className="mt-3 flex items-center gap-1 overflow-x-auto">
                    {PIPELINE.map((s, i) => (
                      <div key={s} className="flex items-center gap-1 shrink-0">
                        <div className={`rounded-full px-2 py-1 text-xs font-medium ${i <= step ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-500'}`}>{STATUS_LABELS[s]}</div>
                        {i < PIPELINE.length - 1 && <span className="text-slate-300">→</span>}
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {NEXT_LABEL[j.status] && <button className="btn-primary" onClick={() => advance(j)}>{NEXT_LABEL[j.status]}</button>}
                  <button className="btn-secondary" onClick={() => setOpenLog(openLog === j.id ? null : j.id)}>{openLog === j.id ? 'Hide updates' : 'Show WhatsApp-style updates'}</button>
                </div>
                {openLog === j.id && (
                  <div className="mt-3 space-y-2">
                    {(j.log || []).map((l, i) => (
                      <div key={i} className={`flex ${i % 2 ? 'justify-start' : 'justify-end'}`}>
                        <div className={i % 2 ? 'wa-bubble-in' : 'wa-bubble'}>
                          <div className="text-sm">{l.text}</div>
                          <div className="text-[11px] text-slate-500 text-right mt-1">{l.at}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
