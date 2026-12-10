import { useState } from 'react';
import { SEED_SERVICES, getMechanic, loadJobs, loadReviews } from '../lib/engine.js';
import { Card, Empty, Pill, Stars } from '../components/ui.jsx';

export default function MechanicProfile({ mechanicId, onBook }) {
  const [mech, setMech] = useState(() => getMechanic(mechanicId) || null);
  const [tab, setTab] = useState('reviews');

  if (!mech) {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-slate-800">Mechanic Profile</h1>
        <Card title="No mechanic selected">
          <p className="text-sm text-slate-600">Pick a mechanic from <b>Find a Mechanic</b> first, then the full profile — verification, reviews and prices — shows here.</p>
        </Card>
      </div>
    );
  }

  const reviews = loadReviews().filter((r) => r.mechanicId === mech.id);
  const jobs = loadJobs().filter((j) => j.mechanicId === mech.id);
  const dist = [5, 4, 3, 2, 1].map((s) => {
    const n = reviews.filter((r) => r.rating === s).length;
    return { stars: s, count: n };
  });
  const services = SEED_SERVICES.filter((s) => mech.speciality.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()) || mech.speciality === 'General + Inspection');

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="w-16 h-16 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-xl">{mech.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
          <div className="flex-1 min-w-0">
            <div className="text-xl font-bold flex items-center gap-2 flex-wrap">{mech.name}
              {mech.verified
                ? <span className="text-xs bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">✓ Verified mechanic</span>
                : <span className="text-xs bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">Verification pending</span>}
            </div>
            <div className="text-slate-500">{mech.speciality} · {mech.experience} experience · {mech.workshop}</div>
            <div className="text-slate-500 text-sm">{mech.area}, {mech.city} · Languages: {mech.languages} · Phone: {mech.phone}</div>
            <div className="mt-1 flex items-center gap-3 text-sm">
              <Stars value={mech.rating} />
              <span className="text-slate-500">{mech.ratingCount} ratings · {mech.jobsCompleted} jobs completed</span>
            </div>
          </div>
          <button className="btn-primary" disabled={!mech.verified} onClick={() => onBook(mech.id)}>
            {mech.verified ? `Book — visit fee Rs ${mech.visitFee}` : 'Verification pending'}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <Pill tone="green">ID verified (CNIC on file)</Pill>
          <Pill tone="green">Workshop verified</Pill>
          <Pill tone="blue">Written estimate before work</Pill>
          <Pill tone="slate">Bill must match estimate</Pill>
        </div>
      </div>

      <div className="flex gap-1.5">
        {['reviews', 'services', 'jobs'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize ${tab === t ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
        ))}
      </div>

      {tab === 'reviews' && (
        <Card title={`Reviews (${reviews.length} on this app)`}>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <div className="text-4xl font-bold">{mech.rating.toFixed(1)}</div>
              <Stars value={mech.rating} />
              <div className="text-xs text-slate-500 mt-1">{mech.ratingCount} lifetime ratings</div>
              <div className="mt-3 space-y-1">
                {dist.map((d) => (
                  <div key={d.stars} className="flex items-center gap-2 text-xs">
                    <span className="w-6">{d.stars}★</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded"><div className="h-2 bg-amber-500 rounded" style={{ width: `${mech.ratingCount ? Math.round((d.count / Math.max(1, reviews.length)) * 100) : 0}%` }} /></div>
                    <span className="w-6 text-right">{d.count}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">Bars show reviews recorded in this app; the star score is the lifetime rating.</p>
            </div>
            <div className="sm:col-span-2 space-y-3">
              {reviews.length === 0 ? <Empty text="No reviews in this app yet." /> : reviews.map((r) => (
                <div key={r.id} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center gap-2"><Stars value={r.rating} size="text-sm" /><span className="text-sm font-medium">{r.owner}</span><span className="text-xs text-slate-400">{r.date} · {r.jobId}</span></div>
                  <p className="text-sm text-slate-700 mt-1">{r.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {tab === 'services' && (
        <Card title="Services & prices">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b"><th className="py-2">Service</th><th className="py-2 text-right">Price</th></tr></thead>
              <tbody>
                {(services.length ? services : SEED_SERVICES).map((s) => (
                  <tr key={s.name} className="border-b"><td className="py-2">{s.name}</td><td className="py-2 text-right font-medium">{s.price === 0 ? 'Free' : `Rs ${s.price.toLocaleString()}`}</td></tr>
                ))}
                <tr><td className="py-2">Home visit fee</td><td className="py-2 text-right font-medium">Rs {mech.visitFee}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 mt-2">These are guide prices. The mechanic must still send a written itemised estimate before any work — that estimate is what you approve, and the bill must match it.</p>
        </Card>
      )}

      {tab === 'jobs' && (
        <Card title={`Jobs with ${mech.name} (${jobs.length})`}>
          {jobs.length === 0 ? <Empty text="No jobs yet." /> : (
            <div className="space-y-2">
              {jobs.slice(0, 10).map((j) => (
                <div key={j.id} className="flex items-center gap-3 border border-slate-100 rounded-lg px-3 py-2 text-sm">
                  <span className="font-medium">{j.id}</span>
                  <span className="flex-1 truncate">{j.description}</span>
                  <Pill tone={j.status === 'paid' ? 'green' : j.status === 'disputed' ? 'red' : 'amber'}>{j.status}</Pill>
                  <span className="font-medium">{j.bill ? `Rs ${j.bill.total.toLocaleString()}` : '—'}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
