import { useEffect, useState } from 'react';
import { loadSettings, saveSettings, seedDemo } from './lib/engine.js';
import Dashboard from './views/Dashboard.jsx';
import FindMechanic from './views/FindMechanic.jsx';
import MechanicProfile from './views/MechanicProfile.jsx';
import ReportProblem from './views/ReportProblem.jsx';
import Booking from './views/Booking.jsx';
import Estimate from './views/Estimate.jsx';
import JobTracking from './views/JobTracking.jsx';
import Reviews from './views/Reviews.jsx';
import Payments from './views/Payments.jsx';
import Offers from './views/Offers.jsx';
import Onboarding from './views/Onboarding.jsx';
import Admin from './views/Admin.jsx';

const NAV = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'find', label: 'Find a Mechanic' },
  { id: 'profile', label: 'Mechanic Profile' },
  { id: 'report', label: 'Report a Problem' },
  { id: 'booking', label: 'Booking' },
  { id: 'estimate', label: 'Estimate Before Work' },
  { id: 'tracking', label: 'Job Tracking' },
  { id: 'reviews', label: 'Ratings & Reviews' },
  { id: 'payments', label: 'Payments & Bills' },
  { id: 'offers', label: 'Service Offers' },
  { id: 'onboarding', label: 'Mechanic Onboarding' },
  { id: 'admin', label: 'Admin & Settings' },
];

const ROLES = [
  { id: 'customer', label: 'Customer' },
  { id: 'mechanic', label: 'Mechanic' },
  { id: 'admin', label: 'Admin' },
];

function viewFromHash() {
  const h = (window.location.hash || '#dashboard').replace('#', '').split('?')[0];
  return NAV.some((n) => n.id === h) ? h : 'dashboard';
}

export default function App() {
  const [view, setView] = useState(viewFromHash);
  const [settings, setSettings] = useState(() => loadSettings());
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [prefillBooking, setPrefillBooking] = useState(null);

  useEffect(() => {
    seedDemo();
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (v) => {
    window.location.hash = v;
    setView(v);
    window.scrollTo(0, 0);
  };

  const setRole = (role) => {
    const clean = { ...settings, role };
    saveSettings(clean);
    setSettings(clean);
  };

  const openProfile = (mechanicId) => {
    setSelectedMechanic(mechanicId);
    go('profile');
  };

  const bookMechanic = (mechanicId) => {
    setPrefillBooking({ mechanicId });
    go('booking');
  };

  return (
    <div className="min-h-screen bg-[#fff7ed] text-slate-800">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 no-print">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-sm">MW</div>
          <div>
            <div className="font-bold leading-tight">MechanicWala</div>
            <div className="text-xs text-slate-400 leading-tight">Verified mechanics · written estimate before work · rate like Uber</div>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1 bg-slate-100 rounded-full p-1">
            {ROLES.map((r) => (
              <button key={r.id} onClick={() => setRole(r.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${settings.role === r.id ? 'bg-orange-600 text-white' : 'text-slate-600 hover:bg-slate-200'}`}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-2 flex gap-1.5 overflow-x-auto">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => go(n.id)}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium ${view === n.id ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {n.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === 'dashboard' && <Dashboard go={go} />}
        {view === 'find' && <FindMechanic onProfile={openProfile} onBook={bookMechanic} />}
        {view === 'profile' && <MechanicProfile mechanicId={selectedMechanic} onBook={bookMechanic} />}
        {view === 'report' && <ReportProblem />}
        {view === 'booking' && <Booking prefill={prefillBooking} />}
        {view === 'estimate' && <Estimate role={settings.role} />}
        {view === 'tracking' && <JobTracking role={settings.role} />}
        {view === 'reviews' && <Reviews />}
        {view === 'payments' && <Payments />}
        {view === 'offers' && <Offers role={settings.role} />}
        {view === 'onboarding' && <Onboarding role={settings.role} />}
        {view === 'admin' && <Admin settings={settings} onSettings={setSettings} />}
      </main>

      <footer className="max-w-6xl mx-auto px-4 pb-8 text-center text-xs text-slate-400">
        MechanicWala — trust first, car second. The car problem comes later; the mechanic-trust problem comes first.
        <div className="text-slate-300 mt-1">All data stays in this browser (localStorage). Demo date: Thursday, 10 December 2026.</div>
      </footer>
    </div>
  );
}
