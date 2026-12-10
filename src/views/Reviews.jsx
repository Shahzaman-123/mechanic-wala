import { useState } from 'react';
import { addReview, getMechanic, loadJobs, loadMechanics, loadReviews } from '../lib/engine.js';
import { Card, Empty, Pill, Stars } from '../components/ui.jsx';

export default function Reviews() {
  const [jobId, setJobId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [reviews, setReviews] = useState(() => loadReviews());

  const rateable = loadJobs().filter((j) => (j.status === 'paid' || j.status === 'done') && !reviews.some((r) => r.jobId === j.id));
  const mechanics = [...loadMechanics()].sort((a, b) => (b.rating || 0) - (a.rating || 0));

  const submit = () => {
    if (busy || !jobId) return; // double-submit protection
    setBusy(true);
    const r = addReview(jobId, rating, comment);
    setBusy(false);
    if (r.error) { setMsg({ ok: false, text: r.error }); return; }
    setMsg({ ok: true, text: `Thanks — ${rating}★ recorded. The mechanic's public rating is updated.` });
    setReviews(loadReviews());
    setComment('');
    setJobId('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Ratings &amp; Reviews</h1>
        <p className="text-slate-500">Just like Uber: after the job, you rate the mechanic. Ratings decide who gets the next job.</p>
      </div>

      <Card title="Rate a finished job">
        {rateable.length === 0 ? <Empty text="No finished job is waiting for a rating right now." /> : (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-slate-600 block mb-1">Job</label>
              <select className="input" value={jobId} onChange={(e) => setJobId(e.target.value)}>
                <option value="">Pick a finished job…</option>
                {rateable.map((j) => <option key={j.id} value={j.id}>{j.id} — {j.description} ({getMechanic(j.mechanicId)?.name})</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-slate-600 block mb-1">Your rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setRating(s)} className={`text-3xl ${s <= rating ? 'text-amber-500' : 'text-slate-300'}`} title={`${s} star${s > 1 ? 's' : ''}`}>★</button>
                ))}
                <span className="self-center ml-2 font-medium">{rating} / 5</span>
              </div>
            </div>
            <div>
              <label className="text-sm text-slate-600 block mb-1">Comment (what should the next owner know?)</label>
              <textarea className="input" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="e.g. Explained the problem first, bill matched the estimate." />
            </div>
            <button className="btn-primary" onClick={submit} disabled={busy || !jobId}>{busy ? 'Saving…' : 'Submit rating'}</button>
            {msg && <p className={`text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
          </div>
        )}
      </Card>

      <Card title="Mechanic ratings (public)">
        <div className="space-y-2">
          {mechanics.map((m) => (
            <div key={m.id} className="flex items-center gap-3 border border-slate-100 rounded-lg px-3 py-2">
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm flex items-center gap-2">{m.name}
                  {m.verified ? <span className="text-xs bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">✓ Verified</span> : <span className="text-xs bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">Pending</span>}
                  {(m.rating || 0) < 4 && (m.ratingCount || 0) > 0 && <Pill tone="red">Low rated — flagged</Pill>}
                </div>
                <div className="text-xs text-slate-500">{m.speciality} · {m.jobsCompleted} jobs</div>
              </div>
              <Stars value={m.rating} size="text-sm" />
              <span className="text-xs text-slate-500 w-16 text-right">{m.ratingCount} ratings</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="All reviews">
        {reviews.length === 0 ? <Empty text="No reviews yet." /> : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="border border-slate-100 rounded-lg p-3">
                <div className="flex items-center gap-2 flex-wrap"><Stars value={r.rating} size="text-sm" /><span className="text-sm font-medium">{r.owner}</span><span className="text-xs text-slate-400">{getMechanic(r.mechanicId)?.name} · {r.jobId} · {r.date}</span></div>
                <p className="text-sm text-slate-700 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
