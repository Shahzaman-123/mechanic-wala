// Verification script for MechanicWala.
// Run: node scripts/verify.mjs
// Exits non-zero on any failure.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BOOKING_FEE, COMMISSION_PCT, GROQ_MODEL, GROQ_URL, SEED_MECHANICS, TODAY,
  addReview, approveEstimate, billVariance, buildGroqRequest, buyOffer, cancelBooking,
  computeRevenue, computeStats, createBooking, createProblemReport, decideApplication,
  deleteOffer, estimateTotal, findMechanics, generateMessage, getJob, getMechanic,
  hasSlotConflict, loadApplications, loadDisputes, loadJobs, loadMechanics, loadOffers,
  loadProblems, loadReviews, loadSettings, raiseDispute, recordPayment, registerMechanic,
  rejectEstimate, rescheduleBooking, resolveDispute, saveOffer, seedDemo, sendEstimate,
  advanceJob, resetDemo, validCnic, validPhone,
} from '../src/lib/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, '..', 'src');
let fail = 0;
let pass = 0;
const check = (name, ok, extra = '') => {
  if (ok) { pass++; console.log(`PASS  ${name}`); }
  else { fail++; console.log(`FAIL  ${name}${extra ? ` — ${extra}` : ''}`); }
};

// ---- 1. Seed data (demo day pinned) ----
check('today is pinned to 2026-12-10', TODAY === '2026-12-10');
check('seed: creates 5 mechanics on first call', seedDemo() === true && loadMechanics().length === 5);
check('seed: second call is a no-op', seedDemo() === false && loadMechanics().length === 5);
check('seed: 4 verified, 1 pending', loadMechanics().filter((m) => m.verified).length === 4 && loadMechanics().filter((m) => !m.verified).length === 1);
check('seed: Imran is the pending one (Karachi)', getMechanic('m-imran')?.verified === false && getMechanic('m-imran')?.city === 'Karachi');
check('seed: Aslam top rated 4.9, 301 jobs', getMechanic('m-aslam')?.rating === 4.9 && getMechanic('m-aslam')?.jobsCompleted === 301);
check('seed: Rafiq 4.8, 214 jobs, Gulgasht', getMechanic('m-rafiq')?.rating === 4.8 && getMechanic('m-rafiq')?.jobsCompleted === 214);
check('seed: every mechanic has a CNIC on file', loadMechanics().every((m) => validCnic(m.cnic)));
check('seed: 47 jobs this month', loadJobs().length === 47, String(loadJobs().length));
check('seed: 6 jobs today (2 named + 4 filler)', loadJobs().filter((j) => j.date === TODAY).length === 6, String(loadJobs().filter((j) => j.date === TODAY).length));
check('seed: 4 service offers', loadOffers().length === 4);
check('seed: 4 seed reviews', loadReviews().length === 4);
check('seed: 2 problem reports, one with a video', loadProblems().length === 2 && loadProblems().some((p) => p.videoName === 'corolla-front-wheel-noise.mp4'));
check('seed: 2 pending applications', loadApplications().filter((a) => a.status === 'pending').length === 2);
check('seed: 1 open dispute (MW-1029)', loadDisputes().filter((d) => d.status === 'open').length === 1);

// ---- 2. Named jobs reconcile ----
{
  const j41 = getJob('MW-1041');
  check('MW-1041: estimate Rs 9,500 (8000 parts + 1500 labour)', estimateTotal(j41.estimate) === 9500, String(estimateTotal(j41.estimate)));
  check('MW-1041: bill Rs 9,500, variance 0 (trust proof)', j41.bill.total === 9500 && billVariance(j41) === 0);
  check('MW-1041: paid by cash', j41.status === 'paid' && j41.payment.method === 'cash');
  const j38 = getJob('MW-1038');
  check('MW-1038: estimate Rs 6,000 = bill Rs 6,000', estimateTotal(j38.estimate) === 6000 && j38.bill.total === 6000 && billVariance(j38) === 0);
  const j29 = getJob('MW-1029');
  check('MW-1029: estimate Rs 12,000, bill Rs 15,500, variance +3,500', estimateTotal(j29.estimate) === 12000 && j29.bill.total === 15500 && billVariance(j29) === 3500);
  check('MW-1029: status disputed', j29.status === 'disputed');
}

// ---- 3. Revenue reconciles from the job list ----
{
  const rev = computeRevenue();
  check('revenue: 47 jobs', rev.jobs === 47, String(rev.jobs));
  check('revenue: bills total Rs 213,000', rev.billTotal === 213000, String(rev.billTotal));
  check('revenue: booking fees 47 x Rs 200 = Rs 9,400', rev.bookingFees === 9400, String(rev.bookingFees));
  check('revenue: commission 10% = Rs 21,300', rev.commission === 21300, String(rev.commission));
  check('revenue: total Rs 30,700', rev.total === 30700, String(rev.total));
  const st = computeStats();
  check('stats: verified 4/5', st.verified === 4 && st.mechanics === 5);
  check('stats: jobs today 6', st.jobsToday === 6, String(st.jobsToday));
  check('stats: avg rating 4.7', st.avgRating === 4.7, String(st.avgRating));
  check('stats: open disputes 1', st.openDisputes === 1);
}

// ---- 4. Find a mechanic ----
{
  check('find: verified-only returns 4', findMechanics({ verifiedOnly: true }).length === 4);
  check('find: all returns 5, sorted by rating (Aslam first)', findMechanics({}).length === 5 && findMechanics({})[0].id === 'm-aslam');
  check('find: service "brakes" finds Bilal', findMechanics({ service: 'brakes' }).map((m) => m.id).join() === 'm-bilal');
  check('find: area "gulg" finds Rafiq', findMechanics({ area: 'gulg' }).map((m) => m.id).join() === 'm-rafiq');
  check('find: city Lahore finds Aslam', findMechanics({ city: 'Lahore' }).map((m) => m.id).join() === 'm-aslam');
  check('find: min rating 4.8 finds Aslam + Rafiq', findMechanics({ minRating: 4.8 }).map((m) => m.id).join() === 'm-aslam,m-rafiq');
}

// ---- 5. CNIC / phone validation ----
check('cnic: valid format passes', validCnic('36302-1234567-1'));
check('cnic: missing dashes fails', !validCnic('3630212345671'));
check('cnic: short fails', !validCnic('36302-123456-1'));
check('phone: +92 format passes', validPhone('+92 300 1234567'));
check('phone: plain digits fail', !validPhone('03001234567'));

// ---- 6. Problem report (with video metadata) ----
{
  const r = createProblemReport({ carId: 'car-civic', category: 'Noise', description: 'Whistling sound above 60 km/h.', videoName: 'civic-whistle.mp4', videoSize: 5400000, urgency: 'Medium', ownerName: 'Test Owner', ownerPhone: '+92 300 9999999', cnic: '36302-9999999-9' });
  check('problem: report created with video name + size', !!r.report && r.report.videoName === 'civic-whistle.mp4' && r.report.videoSize === 5400000);
  check('problem: missing description rejected', createProblemReport({ carId: 'car-civic', category: 'Noise', description: ' ', ownerName: 'X', ownerPhone: '+92 300 0000000' }).error?.includes('required'));
  check('problem: bad CNIC rejected', createProblemReport({ carId: 'car-civic', category: 'Noise', description: 'x', ownerName: 'X', ownerPhone: '+92 300 0000000', cnic: 'bad' }).error?.includes('CNIC'));
}

// ---- 7. Booking: conflict check + CNIC gate ----
{
  // m-rafiq is booked 2026-12-10 09:00 by filler MW-2001.
  check('booking: same mechanic + same slot is blocked', createBooking({ mechanicId: 'm-rafiq', type: 'home', date: TODAY, time: '09:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-corolla', category: 'Engine', description: 'x' }).error?.includes('already booked'));
  check('booking: unverified mechanic blocked', createBooking({ mechanicId: 'm-imran', type: 'home', date: TODAY, time: '09:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-corolla', category: 'Engine', description: 'x' }).error?.includes('not verified'));
  check('booking: missing CNIC blocked', createBooking({ mechanicId: 'm-rafiq', type: 'home', date: '2026-12-11', time: '09:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '', carId: 'car-corolla', category: 'Engine', description: 'x' }).error?.includes('CNIC'));
  check('booking: bad slot rejected', createBooking({ mechanicId: 'm-rafiq', type: 'home', date: '2026-12-11', time: '13:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-corolla', category: 'Engine', description: 'x' }).error?.includes('valid time slot'));
  const ok = createBooking({ mechanicId: 'm-rafiq', type: 'home', date: '2026-12-11', time: '09:00', address: 'Test Address', customerName: 'Test Owner', phone: '+92 300 9999999', cnic: '36302-9999999-9', carId: 'car-corolla', category: 'Engine', description: 'Test engine noise' });
  check('booking: valid booking created with Rs 200 fee', !!ok.job && ok.job.bookingFee === BOOKING_FEE && ok.job.status === 'requested');
  check('slot conflict helper: taken slot true, free slot false', hasSlotConflict('m-rafiq', '2026-12-11', '09:00') === true && hasSlotConflict('m-rafiq', '2026-12-11', '10:00') === false);

  // Estimate → approve → advance → done → pay (the trust flow).
  const jobId = ok.job.id;
  const sent = sendEstimate(jobId, [{ label: 'Test part', amount: 5000 }], 1000);
  check('estimate: sent, total Rs 6,000, status estimate-sent', !!sent.job && sent.job.estimate.total === 6000 && sent.job.status === 'estimate-sent');
  check('estimate: cannot send twice (not requested)', sendEstimate(jobId, [{ label: 'X', amount: 1 }], 0).error?.includes('requested'));
  const ap = approveEstimate(jobId);
  check('estimate: approve moves to approved', ap.job.status === 'approved' && ap.job.estimate.status === 'approved');
  const a1 = advanceJob(jobId);
  check('tracking: approved → en-route', a1.job.status === 'en-route');
  const a2 = advanceJob(jobId);
  check('tracking: en-route → in-progress', a2.job.status === 'in-progress');
  const a3 = advanceJob(jobId);
  check('tracking: in-progress → done, bill auto = estimate Rs 6,000', a3.job.status === 'done' && a3.job.bill.total === 6000 && billVariance(a3.job) === 0);
  check('tracking: done cannot advance further', advanceJob(jobId).error?.includes('cannot advance'));
  const paid = recordPayment(jobId, 'cash');
  check('payment: done → paid by cash', paid.job.status === 'paid' && paid.job.payment.method === 'cash');
  check('payment: paid job cannot be cancelled', cancelBooking(jobId).error?.includes('cannot be cancelled'));

  // Rating updates the mechanic's public score.
  const before = getMechanic('m-rafiq');
  const rv = addReview(jobId, 5, 'Great work, explained first.');
  check('review: 5 stars recorded', !!rv.review && rv.review.rating === 5);
  const after = getMechanic('m-rafiq');
  check('review: rating count 214 → 215', after.ratingCount === 215, String(after.ratingCount));
  check('review: rating stays 4.8 after one 5-star', after.rating === 4.8, String(after.rating));
  check('review: second review on same job rejected', addReview(jobId, 4, 'again').error?.includes('already has a review'));

  // Reject flow + cancel + reschedule.
  const b2 = createBooking({ mechanicId: 'm-bilal', type: 'workshop', date: '2026-12-11', time: '10:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-alto', category: 'Brakes', description: 'x' });
  sendEstimate(b2.job.id, [{ label: 'Pads', amount: 8000 }], 0);
  const rej = rejectEstimate(b2.job.id);
  check('estimate: reject returns job to requested', rej.job.status === 'requested' && rej.job.estimate.status === 'rejected');
  const cx = cancelBooking(b2.job.id);
  check('booking: requested job cancels', cx.job.status === 'cancelled');
  const b3 = createBooking({ mechanicId: 'm-aslam', type: 'home', date: '2026-12-11', time: '11:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-civic', category: 'AC', description: 'x' });
  const rs1 = rescheduleBooking(b3.job.id, '2026-12-11', '12:00');
  check('booking: reschedule to a free slot works', rs1.job.time === '12:00' && rs1.job.date === '2026-12-11');
  const b4 = createBooking({ mechanicId: 'm-aslam', type: 'home', date: '2026-12-11', time: '14:00', address: 'X', customerName: 'X', phone: '+92 300 0000000', cnic: '36302-0000000-1', carId: 'car-civic', category: 'AC', description: 'x' });
  check('booking: reschedule onto a taken slot blocked', rescheduleBooking(b3.job.id, '2026-12-11', '14:00').error?.includes('already taken'));
  cancelBooking(b3.job.id);
  cancelBooking(b4.job.id);
}

// ---- 8. Offers: CRUD + fixed-price purchase ----
{
  const created = saveOffer({ name: 'Winter Checkup', detail: 'Coolant + battery + lights check', price: 1500 });
  check('offer: create works', !!created.offer && created.offer.price === 1500);
  check('offer: zero price rejected', saveOffer({ name: 'Free?', detail: 'x', price: 0 }).error?.includes('above Rs 0'));
  const bought = buyOffer(created.offer.id, { mechanicId: 'm-rafiq', customerName: 'Test Owner', phone: '+92 300 9999999', cnic: '36302-9999999-9', date: '2026-12-12', time: '09:00', address: 'X', carId: 'car-corolla' });
  check('offer: buy creates an approved job at the package price', !!bought.job && bought.job.status === 'approved' && bought.job.estimate.total === 1500);
  check('offer: sold count increments', loadOffers().find((o) => o.id === created.offer.id)?.sold === 1);
  deleteOffer(created.offer.id);
  check('offer: delete removes', !loadOffers().find((o) => o.id === created.offer.id));
  cancelBooking(bought.job.id);
}

// ---- 9. Onboarding: register → verify → verified mechanic ----
{
  const bad = registerMechanic({ name: 'No Cnic', cnic: 'bad', phone: '+92 300 0000000', workshop: 'W', area: 'A', city: 'Multan', speciality: 'X', visitFee: 100 });
  check('onboarding: bad CNIC rejected', bad.error?.includes('CNIC'));
  const good = registerMechanic({ name: 'Test Mechanic', cnic: '36302-7777777-7', phone: '+92 300 7777777', workshop: 'Test Motors', area: 'Test Area', city: 'Multan', speciality: 'Test', visitFee: 300, experience: '5 years' });
  check('onboarding: application created pending', !!good.application && good.application.status === 'pending');
  const dec = decideApplication(good.application.id, true);
  check('onboarding: approve creates a verified mechanic', !!dec.mechanic && dec.mechanic.verified === true && dec.mechanic.ratingCount === 0);
  check('onboarding: decided application cannot be decided again', decideApplication(good.application.id, true).error?.includes('already decided'));
  check('onboarding: unknown application rejected', decideApplication('app-nope', true).error === 'Application not found.');
}

// ---- 10. Disputes ----
{
  check('dispute: second dispute on MW-1029 rejected (already open)', raiseDispute('MW-1029', 'again').error?.includes('already exists'));
  const res = resolveDispute('D-1', 'Bill adjusted to the approved estimate, extra oil removed.', true);
  check('dispute: resolved with adjustment', res.dispute.status === 'resolved');
  const j29 = getJob('MW-1029');
  check('dispute: bill adjusted back to estimate Rs 12,000', j29.bill.total === 12000 && billVariance(j29) === 0);
  check('dispute: job back to done', j29.status === 'done');
  check('dispute: already-resolved cannot resolve again', resolveDispute('D-1', 'x', false).error?.includes('already resolved'));
}

// ---- 11. Groq request builder ----
{
  const req = buildGroqRequest('gsk_TESTKEY', 'problem', { car: 'Toyota Corolla 2019', category: 'Brakes', notes: 'khar khar noise', urgency: 'High' });
  check('groq: URL is api.groq.com chat completions', req.url === GROQ_URL);
  check('groq: model is openai/gpt-oss-120b', req.body.model === GROQ_MODEL);
  check('groq: Authorization Bearer header', req.headers.Authorization === 'Bearer gsk_TESTKEY');
  check('groq: system prompt demands JSON only with a message field', req.body.messages[0].content.includes('JSON ONLY') && req.body.messages[0].content.includes('"message"'));
  check('groq: user message carries car + category + notes', req.body.messages[1].content.includes('Corolla') && req.body.messages[1].content.includes('Brakes') && req.body.messages[1].content.includes('khar khar'));
  const req2 = buildGroqRequest('gsk_TESTKEY', 'estimate', { job: 'MW-1041', items: 'Brake pads Rs 8000', total: 9500 });
  check('groq: estimate kind carries job + total', req2.body.messages[1].content.includes('MW-1041') && req2.body.messages[1].content.includes('9500'));
}

// ---- 12. generateMessage without a key falls back offline ----
{
  const noKey = await generateMessage({ apiKey: '', kind: 'problem', context: { car: 'Toyota Corolla 2019', category: 'Brakes', notes: 'khar khar noise', urgency: 'High' } });
  check('generateMessage no-key: source offline', noKey.source === 'offline');
  check('generateMessage no-key: message has the notes', /khar khar noise/.test(noKey.message));
}

// ---- 13. Real Groq call with a dummy key → 401, falls back offline (proves the call is live, not mocked) ----
try {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer gsk_dummy_invalid_key_for_verification' },
    body: JSON.stringify({ model: GROQ_MODEL, max_tokens: 5, messages: [{ role: 'user', content: 'Hi.' }] }),
  });
  check('groq live probe: dummy key rejected with 401 (call reaches Groq)', res.status === 401, `got HTTP ${res.status}`);
} catch (e) {
  console.log(`NOTE  groq live probe: network unreachable (${e.message}) — call path verified by request shape only`);
}
{
  const badKey = await generateMessage({ apiKey: 'gsk_dummy_invalid_key_for_verification', kind: 'problem', context: { car: 'Toyota Corolla 2019', category: 'Brakes', notes: 'khar khar noise', urgency: 'High' } });
  check('generateMessage bad-key: falls back offline', badKey.source === 'offline' && badKey.error);
}

// ---- 14. Reset restores the demo ----
{
  resetDemo();
  check('reset: back to 5 mechanics, 4 verified', loadMechanics().length === 5 && loadMechanics().filter((m) => m.verified).length === 4);
  check('reset: back to 47 jobs', loadJobs().length === 47);
  check('reset: MW-1029 disputed again with Rs 15,500 bill', getJob('MW-1029').status === 'disputed' && getJob('MW-1029').bill.total === 15500);
  check('reset: revenue back to Rs 30,700', computeRevenue().total === 30700);
  check('reset: 1 open dispute again', loadDisputes().filter((d) => d.status === 'open').length === 1);
}

// ---- 15. No secrets in source ----
let secretHit = null;
const walk = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(js|jsx|css|html)$/.test(f.name)) {
      const txt = fs.readFileSync(p, 'utf8');
      if (/gsk_[A-Za-z0-9]{5,}/.test(txt) || /sk-(live|proj|test)-[A-Za-z0-9]{5,}/.test(txt)) secretHit = p;
    }
  }
};
walk(SRC);
check('no secrets/API keys in source', secretHit === null, secretHit || '');

// ---- 16. No dangerouslySetInnerHTML (no raw-HTML injection path) ----
let rawHtml = null;
const walk2 = (dir) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk2(p);
    else if (/\.(js|jsx)$/.test(f.name) && fs.readFileSync(p, 'utf8').includes('dangerouslySetInnerHTML')) rawHtml = p;
  }
};
walk2(SRC);
check('no dangerouslySetInnerHTML anywhere', rawHtml === null, rawHtml || '');

console.log(`\n${pass} passed, ${fail} failed.`);
process.exit(fail ? 1 : 0);
