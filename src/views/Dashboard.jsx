import { useState } from 'react';
import { BOOKING_FEE, COMMISSION_PCT, STATUS_LABELS, TODAY_LABEL, computeStats, getMechanic, loadJobs, loadMechanics } from '../lib/engine.js';
import { Card, Empty, Pill, Stat, Stars } from '../components/ui.jsx';

export default function Dashboard({ go }) {
  const [, setTick] = useState(0);
  const stats = computeStats();
  const jobs = loadJobs().filter((j) => j.date === '2026-12-10' && j.status !== 'cancelled');
  const mechanics = [...loadMechanics()].sort((a, b) => (b.rating || 0) - (a.rating || 0));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500">{TODAY_LABEL} · Multan launch · booking fee Rs {BOOKING_FEE}/job · commission {COMMISSION_PCT}%</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Stat label="Verified mechanics" value={`${stats.verified}/${stats.mechanics}`} sub={`${stats.pendingVerification} pending verification`} />
        <Stat label="Jobs today" value={stats.jobsToday} sub={`${stats.jobsThisMonth} jobs this month`} />
        <Stat label="Avg rating" value={stats.avgRating.toFixed(1)} sub="across rated mechanics" />
        <Stat label="Revenue this month" value={`Rs ${stats.revenue.total.toLocaleString()}`} sub={`booking Rs ${stats.revenue.bookingFees.toLocaleString()} + commission Rs ${stats.revenue.commission.toLocaleString()}`} />
        <Stat label="Open disputes" value={stats.openDisputes} sub="bill vs estimate" />
        <Stat label="Pending applications" value={stats.pendingApplications} sub="mechanic onboarding" />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <Card title="Today's jobs" action={<button className="btn-secondary" onClick={() => go('tracking')}>Track all</button>}>
          {jobs.length === 0 ? <Empty text="No jobs today yet." /> : (
            <div className="space-y-2">
              {jobs.map((j) => {
                const m = getMechanic(j.mechanicId);
                return (
                  <div key={j.id} className="flex items-center gap-3 border border-slate-100 rounded-lg px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{j.id} · {j.customerName} — {j.description}</div>
                      <div className="text-xs text-slate-500">{m?.name} · {j.time} · {j.type === 'home' ? 'Home visit' : 'Workshop visit'}</div>
                    </div>
                    <Pill tone={j.status === 'paid' ? 'green' : j.status === 'disputed' ? 'red' : j.status === 'cancelled' ? 'slate' : 'amber'}>{STATUS_LABELS[j.status] || j.status}</Pill>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card title="Top rated mechanics" action={<button className="btn-secondary" onClick={() => go('find')}>Find a mechanic</button>}>
          <div className="space-y-2">
            {mechanics.map((m) => (
              <div key={m.id} className="flex items-center gap-3 border border-slate-100 rounded-lg px-3 py-2">
                <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-sm">{m.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm flex items-center gap-2">{m.name}
                    {m.verified
                      ? <span className="text-xs bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5">✓ Verified</span>
                      : <span className="text-xs bg-amber-100 text-amber-800 rounded-full px-2 py-0.5">Verification pending</span>}
                  </div>
                  <div className="text-xs text-slate-500">{m.speciality} · {m.area}, {m.city} · {m.jobsCompleted} jobs</div>
                </div>
                <Stars value={m.rating} size="text-sm" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Revenue — this month (reconciles from the job list)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-slate-500 border-b"><th className="py-2">Line</th><th className="py-2">Basis</th><th className="py-2 text-right">Amount</th></tr></thead>
            <tbody>
              <tr className="border-b"><td className="py-2">Booking fees</td><td className="py-2 text-slate-500">{stats.revenue.jobs} jobs × Rs {BOOKING_FEE}</td><td className="py-2 text-right font-medium">Rs {stats.revenue.bookingFees.toLocaleString()}</td></tr>
              <tr className="border-b"><td className="py-2">Commission ({COMMISSION_PCT}%)</td><td className="py-2 text-slate-500">10% of Rs {stats.revenue.billTotal.toLocaleString()} billed</td><td className="py-2 text-right font-medium">Rs {stats.revenue.commission.toLocaleString()}</td></tr>
              <tr><td className="py-2 font-semibold">Total platform revenue</td><td className="py-2" /><td className="py-2 text-right font-bold">Rs {stats.revenue.total.toLocaleString()}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 mt-2">Trust proof: every paid job's bill matched its written estimate — except MW-1029, which is in dispute. See Admin &amp; Settings.</p>
        <button className="btn-secondary mt-2" onClick={() => setTick((t) => t + 1)}>Refresh</button>
      </Card>
    </div>
  );
}
