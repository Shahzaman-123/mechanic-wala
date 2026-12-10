import { useState } from 'react';
import { findMechanics } from '../lib/engine.js';
import { Card, Empty, Pill, Stars } from '../components/ui.jsx';

export default function FindMechanic({ onProfile, onBook }) {
  const [service, setService] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  const results = findMechanics({ service, area, city, minRating, verifiedOnly });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Find a Mechanic</h1>
        <p className="text-slate-500">Verified mechanics, rated like Uber drivers. Pick on rating, not on luck.</p>
      </div>

      <Card title="Search">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-sm text-slate-600 block mb-1">Service / problem</label>
            <input className="input" value={service} onChange={(e) => setService(e.target.value)} placeholder="e.g. brakes, AC, engine" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Area</label>
            <input className="input" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Gulgasht, Bosan Road" />
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">City</label>
            <select className="input" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">All cities</option>
              <option>Multan</option>
              <option>Lahore</option>
              <option>Karachi</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-600 block mb-1">Minimum rating</label>
            <select className="input" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              <option value={0}>Any</option>
              <option value={4}>4.0+ stars</option>
              <option value={4.5}>4.5+ stars</option>
              <option value={4.8}>4.8+ stars</option>
            </select>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="accent-orange-600" />
              Verified only
            </label>
          </div>
        </div>
      </Card>

      {results.length === 0 ? <Empty text="No mechanic matches those filters. Try clearing the area or the rating filter." /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {results.map((m) => (
            <div key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold flex items-center gap-2 flex-wrap">{m.name}
                    {m.verified
                      ? <span className="text-xs bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">✓ Verified</span>
                      : <span className="text-xs bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">Verification pending</span>}
                  </div>
                  <div className="text-sm text-slate-500">{m.speciality} · {m.experience} experience</div>
                  <div className="text-sm text-slate-500">{m.area}, {m.city} · {m.workshop}</div>
                </div>
                <Stars value={m.rating} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <Pill tone="blue">{m.jobsCompleted} jobs done</Pill>
                <Pill tone="slate">{m.ratingCount} ratings</Pill>
                <Pill tone="orange">Visit fee Rs {m.visitFee}</Pill>
                <Pill tone="slate">{m.languages}</Pill>
              </div>
              <div className="mt-4 flex gap-2">
                <button className="btn-secondary flex-1" onClick={() => onProfile(m.id)}>View profile</button>
                <button className="btn-primary flex-1" disabled={!m.verified} title={m.verified ? '' : 'Verification pending — cannot book yet'} onClick={() => onBook(m.id)}>
                  {m.verified ? 'Book this mechanic' : 'Verification pending'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
