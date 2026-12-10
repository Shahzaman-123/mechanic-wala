// MechanicWala engine — verified-mechanic finder with written estimate before work.
// From Hamza Farooqi's TikTok pitch (@creativesbyhamza, 5 Dec 2026, "PLEASE,
// Someone needs to build this!"): car owners cannot trust mechanics — the
// mechanic never explains the problem, inflates the job, and the final bill
// feels like buying a new car. Trust is the product: verified mechanics,
// Uber-style ratings, problem reported with a VIDEO of the noise, home or
// workshop visit, and a WRITTEN itemised estimate BEFORE any work.
// No API key lives in this file. The Groq key is entered by the user in
// Settings (Admin view) and kept in localStorage only; without a key the
// offline engine below drafts every message from templates.

export const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
export const GROQ_MODEL = 'openai/gpt-oss-120b';

// Demo "today" is pinned to the build day: Thursday 10 December 2026.
export const TODAY = '2026-12-10';
export const TODAY_LABEL = 'Thursday, 10 December 2026';
export const BOOKING_FEE = 200; // Rs per job — the "booking" revenue line
export const COMMISSION_PCT = 10; // % of each completed job's bill

export const TIME_SLOTS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
export const PROBLEM_CATEGORIES = ['Engine', 'Suspension', 'Brakes', 'AC', 'Electrical', 'Gearbox', 'Oil', 'Noise', 'Other'];
export const JOB_STATUSES = ['requested', 'estimate-sent', 'approved', 'en-route', 'in-progress', 'done', 'paid'];
export const STATUS_LABELS = {
  requested: 'Requested',
  'estimate-sent': 'Estimate sent',
  approved: 'Approved',
  'en-route': 'Mechanic en route',
  'in-progress': 'Work started',
  done: 'Work done',
  paid: 'Paid',
  disputed: 'Disputed',
  cancelled: 'Cancelled',
};

export const SEED_MECHANICS = [
  { id: 'm-rafiq', name: 'Ustaad Rafiq Ahmed', speciality: 'Engine & Suspension', rating: 4.8, ratingCount: 214, ratingSum: 1027.2, jobsCompleted: 214, area: 'Gulgasht', city: 'Multan', visitFee: 500, verified: true, phone: '+92 300 1112233', cnic: '36302-1234567-1', languages: 'Urdu, Punjabi', workshop: 'Rafiq Auto Workshop, Gulgasht Colony', experience: '18 years' },
  { id: 'm-bilal', name: 'Bilal Hussain', speciality: 'Brakes & Oil', rating: 4.6, ratingCount: 167, ratingSum: 768.2, jobsCompleted: 167, area: 'Bosan Road', city: 'Multan', visitFee: 400, verified: true, phone: '+92 301 2223344', cnic: '36302-2345678-2', languages: 'Urdu, Punjabi', workshop: 'Bilal Brake & Oil Centre, Bosan Road', experience: '11 years' },
  { id: 'm-aslam', name: 'Chaudhry Aslam', speciality: 'AC & Electrical', rating: 4.9, ratingCount: 301, ratingSum: 1474.9, jobsCompleted: 301, area: 'DHA', city: 'Lahore', visitFee: 600, verified: true, phone: '+92 321 3334455', cnic: '35202-3456789-3', languages: 'Urdu, Punjabi, English', workshop: 'Aslam Car AC & Electric, DHA Phase 5', experience: '22 years' },
  { id: 'm-naveed', name: 'Naveed Akhtar', speciality: 'Gearbox & Clutch', rating: 4.3, ratingCount: 89, ratingSum: 382.7, jobsCompleted: 89, area: 'Hassan Abad', city: 'Multan', visitFee: 500, verified: true, phone: '+92 302 4445566', cnic: '36302-4567890-4', languages: 'Urdu', workshop: 'Naveed Gearbox House, Hassan Abad', experience: '9 years' },
  { id: 'm-imran', name: 'Imran Sheikh', speciality: 'General + Inspection', rating: 4.7, ratingCount: 142, ratingSum: 667.4, jobsCompleted: 142, area: 'Gulshan-e-Iqbal', city: 'Karachi', visitFee: 450, verified: false, phone: '+92 333 5556677', cnic: '42201-5678901-5', languages: 'Urdu, English', workshop: 'Sheikh Motors, Gulshan-e-Iqbal', experience: '13 years' },
];

export const SEED_CARS = [
  { id: 'car-corolla', owner: 'Ahmed Raza', make: 'Toyota Corolla', year: 2019, plate: 'MUX-19-4412' },
  { id: 'car-civic', owner: 'Sana Malik', make: 'Honda Civic', year: 2021, plate: 'LHR-21-8820' },
  { id: 'car-alto', owner: 'Usman Ghani', make: 'Suzuki Alto', year: 2022, plate: 'MUX-22-1177' },
  { id: 'car-mehran', owner: 'Khalid Mehmood', make: 'Suzuki Mehran', year: 2015, plate: 'MUX-15-9034' },
  { id: 'car-yaris', owner: 'Farah Iqbal', make: 'Toyota Yaris', year: 2023, plate: 'KHI-23-5521' },
];

export const SEED_SERVICES = [
  { name: 'Engine oil + filter', price: 4500 },
  { name: 'Brake pads (pair)', price: 8000 },
  { name: 'Suspension check', price: 1500 },
  { name: 'AC gas refill', price: 6000 },
  { name: 'Clutch plate', price: 18000 },
  { name: 'Full inspection', price: 2000 },
  { name: 'Battery check', price: 0 },
];

export const SEED_OFFERS = [
  { id: 'off-oil', name: 'Oil Change Package', detail: 'Engine oil + filter + 10-point checkup', price: 4500, sold: 18, active: true },
  { id: 'off-inspect', name: 'Full Inspection Package', detail: 'Complete 40-point inspection with written report', price: 2000, sold: 31, active: true },
  { id: 'off-ac', name: 'AC Service Package', detail: 'AC gas refill + cooling check + cabin filter clean', price: 6000, sold: 12, active: true },
  { id: 'off-brake', name: 'Brake Safety Package', detail: 'Brake pads (pair) + brake oil top-up + test drive', price: 8500, sold: 9, active: true },
];

export const SEED_REVIEWS = [
  { id: 'rv-1', jobId: 'MW-1041', mechanicId: 'm-bilal', owner: 'Ahmed Raza', rating: 5, comment: 'Pehli dafa mechanic ne pehle bataya kya kharab hai, phir kaam kiya. Bill wohi jo estimate tha.', date: '2026-12-10' },
  { id: 'rv-2', jobId: 'MW-1038', mechanicId: 'm-aslam', owner: 'Usman Ghani', rating: 5, comment: 'AC is cooling like new. Estimate pehle mila, bill bilkul wohi. No surprise.', date: '2026-12-10' },
  { id: 'rv-3', jobId: 'MW-2007', mechanicId: 'm-rafiq', owner: 'Sana Malik', rating: 5, comment: 'Engine noise fixed in one visit. Ustaad explained everything before starting.', date: '2026-12-08' },
  { id: 'rv-4', jobId: 'MW-2011', mechanicId: 'm-bilal', owner: 'Khalid Mehmood', rating: 4, comment: 'Good work, brakes feel solid. Took a little longer than promised.', date: '2026-12-06' },
];

// ---------------------------------------------------------------------------
// Groq client — REAL call. Key comes from Settings (localStorage), never code.
// ---------------------------------------------------------------------------

export function buildGroqRequest(apiKey, kind, context) {
  const task =
    kind === 'problem'
      ? `Write a clear, short problem report for a car mechanic, in simple English. Car: ${context.car}. Problem category: ${context.category}. Owner's rough notes: "${context.notes}". Urgency: ${context.urgency}. The report must state what the owner hears/sees, when it happens, and what the mechanic should check first. Keep it under 80 words.`
      : `Write a short, honest explanation of a car repair estimate for the car owner, in simple English. Job: ${context.job}. Estimate items: ${context.items}. Total: Rs ${context.total}. Explain in plain words what each part does and why it is needed, and reassure the owner that no work starts without their approval. Keep it under 90 words.`;
  const system =
    'You write short, clear texts for a car repair app in Pakistan, in simple English. ' +
    'Reply with JSON ONLY, no markdown fences, in exactly this shape: {"message": "..."}. ' +
    'The message must be plain text, no emojis, no markdown, and must keep every car, price and name from the request unchanged.';
  return {
    url: GROQ_URL,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: {
      model: GROQ_MODEL,
      temperature: 0.3,
      max_tokens: 400,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: task },
      ],
    },
  };
}

/** Offline draft — the template engine used when there is no Groq key. */
export function offlineDraft(kind, context) {
  if (kind === 'problem') {
    return `Problem report — ${context.car} (${context.category}, ${context.urgency} urgency): ${context.notes} Please check this first before any other work. A video of the noise is attached to this report.`;
  }
  if (kind === 'estimate') {
    const lines = (context.items || []).map((i) => `${i.label}: Rs ${i.amount}`).join('; ');
    return `Estimate for ${context.job} — ${lines}. Total: Rs ${context.total}. No work starts until you approve this estimate in the app. If anything extra is needed, the mechanic must ask first.`;
  }
  return '';
}

/**
 * Draft a message. With a Groq key, calls Groq for real and returns
 * {message, source:'groq'}. On any failure — or no key — falls back to the
 * offline template engine ({source:'offline', error?}).
 */
export async function generateMessage({ apiKey, kind, context }) {
  const offline = offlineDraft(kind, context);
  if (!apiKey) return { message: offline, source: 'offline', error: 'No Groq API key — offline template used. Add a key in Settings for live AI drafts.' };
  try {
    const req = buildGroqRequest(apiKey, kind, context);
    const res = await fetch(req.url, { method: req.method, headers: req.headers, body: JSON.stringify(req.body) });
    if (!res.ok) throw new Error(`Groq returned HTTP ${res.status}`);
    const data = await res.json();
    const raw = data?.choices?.[0]?.message?.content || '';
    const jsonText = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed.message !== 'string' || parsed.message.length < 10) throw new Error('Groq reply did not match the message shape');
    return { message: parsed.message, source: 'groq', error: null };
  } catch (e) {
    return { message: offline, source: 'offline', error: `Groq call failed (${e.message}) — offline template used instead.` };
  }
}

/** Test the Groq connection with a tiny request. Returns {ok, message}. */
export async function testGroqConnection(apiKey) {
  if (!apiKey) return { ok: false, message: 'Add your Groq API key first.' };
  try {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: GROQ_MODEL, max_tokens: 5, messages: [{ role: 'user', content: 'Say hi.' }] }),
    });
    if (res.ok) return { ok: true, message: 'Groq is live — key works.' };
    return { ok: false, message: `Groq returned HTTP ${res.status} — check the key.` };
  } catch (e) {
    return { ok: false, message: `Could not reach Groq (${e.message}).` };
  }
}

// ---------------------------------------------------------------------------
// Local store (localStorage in the browser; injectable storage for node tests)
// ---------------------------------------------------------------------------

const memFallback = new Map();
const storage = {
  get(k) {
    try { return globalThis.localStorage ? globalThis.localStorage.getItem(k) : memFallback.get(k) ?? null; } catch { return memFallback.get(k) ?? null; }
  },
  set(k, v) {
    try { if (globalThis.localStorage) localStorage.setItem(k, v); else memFallback.set(k, v); } catch { memFallback.set(k, v); }
  },
  del(k) {
    try { if (globalThis.localStorage) localStorage.removeItem(k); else memFallback.delete(k); } catch { memFallback.delete(k); }
  },
};

export const KEYS = {
  mechanics: 'mechanicwala:mechanics:v1',
  jobs: 'mechanicwala:jobs:v1',
  problems: 'mechanicwala:problems:v1',
  reviews: 'mechanicwala:reviews:v1',
  offers: 'mechanicwala:offers:v1',
  disputes: 'mechanicwala:disputes:v1',
  applications: 'mechanicwala:applications:v1',
  settings: 'mechanicwala:settings:v1',
};

function readJson(key, fallback) {
  try { const raw = storage.get(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
function writeJson(key, value) { storage.set(key, JSON.stringify(value)); }

export function loadSettings() {
  return { businessName: 'MechanicWala', city: 'Multan', groqKey: '', role: 'customer', ...readJson(KEYS.settings, {}) };
}
export function saveSettings(s) { writeJson(KEYS.settings, s); }

export function loadMechanics() { return readJson(KEYS.mechanics, []); }
export function loadJobs() { return readJson(KEYS.jobs, []); }
export function loadProblems() { return readJson(KEYS.problems, []); }
export function loadReviews() { return readJson(KEYS.reviews, []); }
export function loadOffers() { return readJson(KEYS.offers, []); }
export function loadDisputes() { return readJson(KEYS.disputes, []); }
export function loadApplications() { return readJson(KEYS.applications, []); }

function saveMechanics(v) { writeJson(KEYS.mechanics, v); }
function saveJobs(v) { writeJson(KEYS.jobs, v); }
function saveProblems(v) { writeJson(KEYS.problems, v); }
function saveReviews(v) { writeJson(KEYS.reviews, v); }
function saveOffers(v) { writeJson(KEYS.offers, v); }
function saveDisputes(v) { writeJson(KEYS.disputes, v); }
function saveApplications(v) { writeJson(KEYS.applications, v); }

export function getMechanic(id) { return loadMechanics().find((m) => m.id === id); }
export function getJob(id) { return loadJobs().find((j) => j.id === id); }
export function getCar(id) { return SEED_CARS.find((c) => c.id === id); }

export function validCnic(cnic) { return /^\d{5}-\d{7}-\d{1}$/.test((cnic || '').trim()); }
export function validPhone(p) { return /^\+92\s?\d{3}\s?\d{7}$/.test((p || '').trim()); }
export function estimateTotal(estimate) {
  if (!estimate) return 0;
  return (estimate.items || []).reduce((s, i) => s + Number(i.amount || 0), 0) + Number(estimate.labour || 0);
}
export function billVariance(job) {
  if (!job || !job.estimate || !job.bill) return 0;
  return Number(job.bill.total || 0) - estimateTotal(job.estimate);
}

// ---------------------------------------------------------------------------
// Find a mechanic (search by service + area, rating, verified-only)
// ---------------------------------------------------------------------------

export function findMechanics({ service = '', area = '', city = '', minRating = 0, verifiedOnly = false } = {}) {
  const q = (service || '').toLowerCase();
  const a = (area || '').toLowerCase();
  return loadMechanics().filter((m) => {
    if (verifiedOnly && !m.verified) return false;
    if (minRating && (m.rating || 0) < minRating) return false;
    if (city && m.city !== city) return false;
    if (a && !`${m.area} ${m.city}`.toLowerCase().includes(a)) return false;
    if (q && !`${m.speciality} ${m.name}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((x, y) => (y.rating || 0) - (x.rating || 0));
}

// ---------------------------------------------------------------------------
// Problem reports — the owner describes the problem, WITH A VIDEO of the noise
// (the video file itself stays on the owner's device; only its name + size
// are saved — a browser demo cannot upload video to a server that does not
// exist, and we never pretend otherwise).
// ---------------------------------------------------------------------------

export function createProblemReport({ carId, category, description, videoName = '', videoSize = 0, urgency = 'Medium', ownerName, ownerPhone, cnic }) {
  if (!carId || !category || !description?.trim()) return { error: 'Car, category and a description are required.' };
  if (!ownerName?.trim() || !ownerPhone?.trim()) return { error: 'Owner name and phone are required.' };
  if (cnic && !validCnic(cnic)) return { error: 'CNIC must be in the format 36302-1234567-1.' };
  const report = {
    id: `PR-${Date.now()}`,
    carId, category, description: description.trim(),
    videoName: videoName || '', videoSize: Number(videoSize) || 0,
    urgency, ownerName: ownerName.trim(), ownerPhone: ownerPhone.trim(), cnic: cnic || '',
    date: TODAY, status: 'open', createdAt: new Date().toISOString(),
  };
  saveProblems([report, ...loadProblems()]);
  return { report };
}

// ---------------------------------------------------------------------------
// Bookings — CNIC at booking; same mechanic + same date + same slot is
// blocked (calendar conflict check). Booking fee Rs 200 is shown up front.
// ---------------------------------------------------------------------------

export function hasSlotConflict(mechanicId, date, time, excludeJobId = null) {
  return loadJobs().some((j) =>
    j.mechanicId === mechanicId && j.date === date && j.time === time &&
    j.id !== excludeJobId && j.status !== 'cancelled');
}

export function createBooking({ problemId = '', mechanicId, type = 'home', date, time, address, customerName, phone, cnic, carId, category, description }) {
  const mech = getMechanic(mechanicId);
  if (!mech) return { error: 'Mechanic not found.' };
  if (!mech.verified) return { error: `${mech.name} is not verified yet — verification is pending. Pick a verified mechanic.` };
  if (!TIME_SLOTS.includes(time)) return { error: 'Pick a valid time slot.' };
  if (!date) return { error: 'Pick a date.' };
  if (!customerName?.trim() || !phone?.trim() || !address?.trim()) return { error: 'Name, phone and address are required.' };
  if (!validCnic(cnic)) return { error: 'CNIC is required at booking, format 36302-1234567-1.' };
  if (hasSlotConflict(mechanicId, date, time)) return { error: `${mech.name} is already booked on ${date} at ${time}. Pick another slot.` };
  const jobs = loadJobs();
  const num = 1045 + jobs.filter((j) => /^MW-1/.test(j.id)).length;
  const job = {
    id: `MW-${num}`, problemId, mechanicId, carId: carId || '', category: category || 'Other',
    description: description || '', customerName: customerName.trim(), phone: phone.trim(), cnic: cnic.trim(),
    type, date, time, address: address.trim(), bookingFee: BOOKING_FEE,
    status: 'requested', estimate: null, bill: null, payment: { method: '', status: 'unpaid' },
    log: [{ at: `${date} ${time}`, text: `Booking created — ${type === 'home' ? 'home visit' : 'workshop visit'} with ${mech.name}. Booking fee Rs ${BOOKING_FEE}.` }],
    createdAt: new Date().toISOString(),
  };
  saveJobs([job, ...jobs]);
  return { job };
}

export function cancelBooking(jobId) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status === 'paid' || job.status === 'done') return { error: 'A finished job cannot be cancelled.' };
  if (job.status === 'cancelled') return { error: 'Already cancelled.' };
  job.status = 'cancelled';
  job.log.push({ at: TODAY, text: 'Booking cancelled by the customer.' });
  saveJobs(jobs);
  return { job };
}

export function rescheduleBooking(jobId, date, time) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status === 'paid' || job.status === 'done' || job.status === 'cancelled') return { error: 'This job cannot be rescheduled.' };
  if (!TIME_SLOTS.includes(time)) return { error: 'Pick a valid time slot.' };
  if (hasSlotConflict(job.mechanicId, date, time, jobId)) return { error: 'That slot is already taken for this mechanic. Pick another.' };
  job.date = date; job.time = time;
  job.log.push({ at: TODAY, text: `Rescheduled to ${date} at ${time}.` });
  saveJobs(jobs);
  return { job };
}

// ---------------------------------------------------------------------------
// Estimate BEFORE work — the anti-overcharge core. No work without approval.
// ---------------------------------------------------------------------------

export function sendEstimate(jobId, items, labour) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status !== 'requested') return { error: `Estimate can only be sent for a requested job (now: ${job.status}).` };
  const cleanItems = (items || []).filter((i) => i.label?.trim() && Number(i.amount) > 0).map((i) => ({ label: i.label.trim(), amount: Number(i.amount) }));
  if (!cleanItems.length && Number(labour || 0) <= 0) return { error: 'Add at least one part or a labour charge.' };
  job.estimate = { items: cleanItems, labour: Number(labour || 0), total: cleanItems.reduce((s, i) => s + i.amount, 0) + Number(labour || 0), status: 'sent', sentAt: TODAY };
  job.status = 'estimate-sent';
  job.log.push({ at: TODAY, text: `Written estimate sent: Rs ${job.estimate.total} (parts + labour). Waiting for owner approval.` });
  saveJobs(jobs);
  return { job };
}

export function approveEstimate(jobId) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status !== 'estimate-sent' || !job.estimate) return { error: 'No estimate is waiting for approval on this job.' };
  job.estimate.status = 'approved';
  job.status = 'approved';
  job.log.push({ at: TODAY, text: `Owner approved the estimate of Rs ${job.estimate.total}. Work may start.` });
  saveJobs(jobs);
  return { job };
}

export function rejectEstimate(jobId) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status !== 'estimate-sent' || !job.estimate) return { error: 'No estimate is waiting for approval on this job.' };
  job.estimate.status = 'rejected';
  job.status = 'requested';
  job.log.push({ at: TODAY, text: 'Owner rejected the estimate — mechanic must revise it.' });
  saveJobs(jobs);
  return { job };
}

// ---------------------------------------------------------------------------
// Job tracking — visible status actions along the pipeline.
// ---------------------------------------------------------------------------

const NEXT_STATUS = { approved: 'en-route', 'en-route': 'in-progress', 'in-progress': 'done' };
const STATUS_TEXT = {
  'en-route': 'Mechanic is on the way.',
  'in-progress': 'Work started — only the approved estimate items.',
  done: 'Work finished. Itemised bill is ready.',
};

export function advanceJob(jobId) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  const next = NEXT_STATUS[job.status];
  if (!next) return { error: `Job in status "${job.status}" cannot advance from here.` };
  job.status = next;
  job.log.push({ at: TODAY, text: STATUS_TEXT[next] });
  if (next === 'done' && !job.bill && job.estimate) {
    job.bill = { items: job.estimate.items.map((i) => ({ ...i })), labour: job.estimate.labour, total: job.estimate.total, method: '', note: 'Bill matches the approved estimate.' };
  }
  saveJobs(jobs);
  return { job };
}

export function setJobStatus(jobId, status) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (![...JOB_STATUSES, 'disputed', 'cancelled'].includes(status)) return { error: 'Unknown status.' };
  job.status = status;
  job.log.push({ at: TODAY, text: `Status set to ${STATUS_LABELS[status] || status}.` });
  saveJobs(jobs);
  return { job };
}

// ---------------------------------------------------------------------------
// Payments & bills — itemised bill, bill-vs-estimate variance flag.
// ---------------------------------------------------------------------------

export function recordPayment(jobId, method) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status !== 'done') return { error: 'Only a finished job can be paid.' };
  if (!job.bill) return { error: 'No bill on this job yet.' };
  if (!['cash', 'online', 'jazzcash', 'easypaisa'].includes(method)) return { error: 'Pick a payment method.' };
  job.bill.method = method;
  job.payment = { method, status: 'paid', paidAt: TODAY };
  job.status = 'paid';
  job.log.push({ at: TODAY, text: `Paid Rs ${job.bill.total} by ${method}.` });
  saveJobs(jobs);
  return { job };
}

// ---------------------------------------------------------------------------
// Ratings & reviews — Uber-style, 1–5 stars after completion.
// ---------------------------------------------------------------------------

export function addReview(jobId, rating, comment) {
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return { error: 'Job not found.' };
  if (job.status !== 'paid' && job.status !== 'done') return { error: 'Only a finished job can be rated.' };
  if (loadReviews().some((r) => r.jobId === jobId)) return { error: 'This job already has a review.' };
  if (!(rating >= 1 && rating <= 5)) return { error: 'Rating must be 1–5 stars.' };
  const review = { id: `rv-${Date.now()}`, jobId, mechanicId: job.mechanicId, owner: job.customerName, rating, comment: (comment || '').trim(), date: TODAY };
  saveReviews([review, ...loadReviews()]);
  const mechanics = loadMechanics();
  const m = mechanics.find((x) => x.id === job.mechanicId);
  if (m) {
    m.ratingSum = Math.round(((m.ratingSum || 0) + rating) * 10) / 10;
    m.ratingCount = (m.ratingCount || 0) + 1;
    m.rating = Math.round((m.ratingSum / m.ratingCount) * 10) / 10;
    saveMechanics(mechanics);
  }
  return { review };
}

// ---------------------------------------------------------------------------
// Service offers / packages — admin CRUD + fixed-price purchase.
// A package price is fixed, so buying one creates a job whose estimate is
// already the package price (pre-approved) — no negotiation, no surprise.
// ---------------------------------------------------------------------------

export function saveOffer(offer) {
  const all = loadOffers();
  const clean = { ...offer, id: offer.id || `off-${Date.now()}`, price: Number(offer.price) || 0, sold: Number(offer.sold) || 0, active: offer.active !== false };
  if (!clean.name?.trim()) return { error: 'Offer name is required.' };
  if (clean.price <= 0) return { error: 'Offer price must be above Rs 0.' };
  const i = all.findIndex((o) => o.id === clean.id);
  if (i >= 0) all[i] = clean; else all.push(clean);
  saveOffers(all);
  return { offer: clean };
}

export function deleteOffer(id) {
  saveOffers(loadOffers().filter((o) => o.id !== id));
}

export function buyOffer(offerId, { mechanicId, customerName, phone, cnic, date, time, address, carId }) {
  const offer = loadOffers().find((o) => o.id === offerId);
  if (!offer) return { error: 'Offer not found.' };
  if (!offer.active) return { error: 'This offer is not active.' };
  const mech = getMechanic(mechanicId);
  if (!mech || !mech.verified) return { error: 'Pick a verified mechanic for this package.' };
  if (!validCnic(cnic)) return { error: 'CNIC is required at booking, format 36302-1234567-1.' };
  if (hasSlotConflict(mechanicId, date, time)) return { error: `${mech.name} is already booked on ${date} at ${time}. Pick another slot.` };
  const jobs = loadJobs();
  const num = 1045 + jobs.filter((j) => /^MW-1/.test(j.id)).length;
  const job = {
    id: `MW-${num}`, problemId: '', mechanicId, carId: carId || '', category: 'Other',
    description: `${offer.name} — ${offer.detail}`, customerName: customerName?.trim() || '', phone: phone?.trim() || '', cnic: cnic.trim(),
    type: 'home', date, time, address: address?.trim() || '', bookingFee: BOOKING_FEE,
    status: 'approved',
    estimate: { items: [{ label: offer.name, amount: offer.price }], labour: 0, total: offer.price, status: 'approved', sentAt: TODAY },
    bill: null, payment: { method: '', status: 'unpaid' },
    log: [{ at: `${date} ${time}`, text: `Package "${offer.name}" bought for Rs ${offer.price} (fixed price, pre-approved).` }],
    createdAt: new Date().toISOString(),
  };
  saveJobs([job, ...jobs]);
  saveOffers(loadOffers().map((o) => (o.id === offerId ? { ...o, sold: (o.sold || 0) + 1 } : o)));
  return { job };
}

// ---------------------------------------------------------------------------
// Mechanic onboarding & verification — CNIC at signup, admin approves.
// ---------------------------------------------------------------------------

export function registerMechanic({ name, cnic, phone, workshop, area, city, speciality, visitFee, experience }) {
  if (!name?.trim() || !workshop?.trim() || !area?.trim() || !city?.trim() || !speciality?.trim()) return { error: 'Name, workshop, area, city and speciality are required.' };
  if (!validCnic(cnic)) return { error: 'CNIC is required at registration, format 36302-1234567-1.' };
  if (!validPhone(phone)) return { error: 'Phone must be in the format +92 300 1234567.' };
  const app = {
    id: `app-${Date.now()}`, name: name.trim(), cnic: cnic.trim(), phone: phone.trim(),
    workshop: workshop.trim(), area: area.trim(), city: city.trim(), speciality: speciality.trim(),
    visitFee: Number(visitFee) || 0, experience: experience || '', languages: 'Urdu',
    status: 'pending', appliedAt: TODAY,
  };
  saveApplications([app, ...loadApplications()]);
  return { application: app };
}

export function decideApplication(appId, approve) {
  const apps = loadApplications();
  const app = apps.find((a) => a.id === appId);
  if (!app) return { error: 'Application not found.' };
  if (app.status !== 'pending') return { error: 'This application was already decided.' };
  app.status = approve ? 'approved' : 'rejected';
  saveApplications(apps);
  if (approve) {
    const mechanics = loadMechanics();
    const m = {
      id: `m-${Date.now()}`, name: app.name, speciality: app.speciality, rating: 0, ratingCount: 0, ratingSum: 0,
      jobsCompleted: 0, area: app.area, city: app.city, visitFee: app.visitFee, verified: true,
      phone: app.phone, cnic: app.cnic, languages: app.languages, workshop: app.workshop, experience: app.experience,
    };
    saveMechanics([...mechanics, m]);
    return { application: app, mechanic: m };
  }
  return { application: app };
}

// ---------------------------------------------------------------------------
// Disputes — bill higher than estimate without approval.
// ---------------------------------------------------------------------------

export function raiseDispute(jobId, reason) {
  const job = getJob(jobId);
  if (!job) return { error: 'Job not found.' };
  if (!job.bill || !job.estimate) return { error: 'This job has no bill/estimate to dispute.' };
  if (loadDisputes().some((d) => d.jobId === jobId && d.status === 'open')) return { error: 'An open dispute already exists for this job.' };
  if (!reason?.trim()) return { error: 'Write the dispute reason.' };
  const dispute = { id: `D-${Date.now()}`, jobId, reason: reason.trim(), status: 'open', resolution: '', createdAt: TODAY };
  saveDisputes([dispute, ...loadDisputes()]);
  const jobs = loadJobs();
  const j = jobs.find((x) => x.id === jobId);
  if (j && j.status !== 'paid') { j.status = 'disputed'; j.log.push({ at: TODAY, text: `Dispute raised: ${reason.trim()}` }); saveJobs(jobs); }
  return { dispute };
}

export function resolveDispute(disputeId, resolution, adjustToEstimate) {
  const disputes = loadDisputes();
  const d = disputes.find((x) => x.id === disputeId);
  if (!d) return { error: 'Dispute not found.' };
  if (d.status !== 'open') return { error: 'This dispute is already resolved.' };
  if (!resolution?.trim()) return { error: 'Write how it was resolved.' };
  d.status = 'resolved';
  d.resolution = resolution.trim();
  saveDisputes(disputes);
  const jobs = loadJobs();
  const job = jobs.find((j) => j.id === d.jobId);
  if (job) {
    if (adjustToEstimate && job.estimate && job.bill) {
      job.bill.total = estimateTotal(job.estimate);
      job.bill.note = 'Bill adjusted to the approved estimate after dispute.';
    }
    if (job.status === 'disputed') job.status = 'done';
    job.log.push({ at: TODAY, text: `Dispute resolved: ${resolution.trim()}` });
    saveJobs(jobs);
  }
  return { dispute: d };
}

// ---------------------------------------------------------------------------
// Stats & revenue — everything reconciles from the job list.
// ---------------------------------------------------------------------------

export function computeRevenue(jobs = loadJobs()) {
  const billed = jobs.filter((j) => j.bill && j.status !== 'cancelled');
  const billTotal = billed.reduce((s, j) => s + Number(j.bill.total || 0), 0);
  const bookingFees = jobs.filter((j) => j.status !== 'cancelled').length * BOOKING_FEE;
  const commission = Math.round((billTotal * COMMISSION_PCT) / 100);
  return { jobs: jobs.filter((j) => j.status !== 'cancelled').length, billTotal, bookingFees, commission, total: bookingFees + commission };
}

export function computeStats(date = TODAY) {
  const mechanics = loadMechanics();
  const jobs = loadJobs();
  const verified = mechanics.filter((m) => m.verified);
  const rated = mechanics.filter((m) => (m.ratingCount || 0) > 0);
  const avgRating = rated.length ? Math.round((rated.reduce((s, m) => s + (m.rating || 0), 0) / rated.length) * 10) / 10 : 0;
  const todayJobs = jobs.filter((j) => j.date === date && j.status !== 'cancelled');
  return {
    mechanics: mechanics.length,
    verified: verified.length,
    pendingVerification: mechanics.filter((m) => !m.verified).length,
    jobsToday: todayJobs.length,
    jobsThisMonth: jobs.filter((j) => j.status !== 'cancelled').length,
    avgRating,
    revenue: computeRevenue(jobs),
    openDisputes: loadDisputes().filter((d) => d.status === 'open').length,
    pendingApplications: loadApplications().filter((a) => a.status === 'pending').length,
    byStatus: JOB_STATUSES.reduce((acc, s) => ({ ...acc, [s]: jobs.filter((j) => j.status === s).length }), { disputed: jobs.filter((j) => j.status === 'disputed').length, cancelled: jobs.filter((j) => j.status === 'cancelled').length }),
  };
}

// ---------------------------------------------------------------------------
// Exports — presentation-quality HTML tables, never raw JSON dumps.
// ---------------------------------------------------------------------------

export function exportTableHtml(title, subtitle, headers, rows) {
  const th = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const trs = rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>
body{font-family:system-ui,sans-serif;color:#1f2937;margin:24px}h1{font-size:20px;margin:0}p{color:#64748b;font-size:13px}
table{border-collapse:collapse;width:100%;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;font-size:13px}
th{background:#ea580c;color:#fff}tr:nth-child(even){background:#fff7ed}
</style></head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p><table><thead><tr>${th}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
}

export function downloadHtml(filename, html) {
  const blob = new Blob([html], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// ---------------------------------------------------------------------------
// Seed demo data (all invented for the build — the video has no demo data)
// ---------------------------------------------------------------------------

function fillerJobs() {
  const out = [];
  const mechs = ['m-rafiq', 'm-bilal', 'm-aslam', 'm-naveed'];
  const services = ['Engine oil + filter', 'Brake pads (pair)', 'Suspension check', 'AC gas refill', 'Full inspection'];
  const cars = ['car-corolla', 'car-civic', 'car-alto', 'car-mehran', 'car-yaris'];
  for (let i = 0; i < 44; i++) {
    const bill = i < 40 ? 4000 : 5500; // 40 x 4000 + 4 x 5500 = 182,000
    const date = i < 4 ? TODAY : `2026-12-0${1 + ((i - 4) % 9)}`;
    const mech = mechs[i % 4];
    const svc = services[i % 5];
    out.push({
      id: `MW-${2001 + i}`, problemId: '', mechanicId: mech, carId: cars[i % 5], category: svc.includes('Brake') ? 'Brakes' : svc.includes('AC') ? 'AC' : svc.includes('Suspension') ? 'Suspension' : svc.includes('Engine') ? 'Engine' : 'Other',
      description: `${svc} — routine job`, customerName: ['Ahmed Raza', 'Sana Malik', 'Usman Ghani', 'Khalid Mehmood', 'Farah Iqbal'][i % 5],
      phone: '+92 300 0000000', cnic: '36302-0000000-1', type: i % 2 ? 'home' : 'workshop',
      date, time: TIME_SLOTS[i % TIME_SLOTS.length], address: 'Multan', bookingFee: BOOKING_FEE,
      status: 'paid',
      estimate: { items: [{ label: svc, amount: bill }], labour: 0, total: bill, status: 'approved', sentAt: date },
      bill: { items: [{ label: svc, amount: bill }], labour: 0, total: bill, method: i % 2 ? 'cash' : 'online', note: 'Bill matches the approved estimate.' },
      payment: { method: i % 2 ? 'cash' : 'online', status: 'paid', paidAt: date },
      log: [{ at: `${date} ${TIME_SLOTS[i % TIME_SLOTS.length]}`, text: `${svc} done and paid Rs ${bill}.` }],
      createdAt: `${date}T08:00:00.000Z`,
    });
  }
  return out;
}

export function seedDemo() {
  if (loadMechanics().length > 0) return false;
  writeJson(KEYS.mechanics, SEED_MECHANICS.map((m) => ({ ...m })));
  writeJson(KEYS.offers, SEED_OFFERS.map((o) => ({ ...o })));
  writeJson(KEYS.reviews, SEED_REVIEWS.map((r) => ({ ...r })));
  writeJson(KEYS.problems, [
    { id: 'PR-1041', carId: 'car-corolla', category: 'Brakes', description: 'Khar khar noise from the front wheel when braking. The noise started two days ago and gets louder at low speed.', videoName: 'corolla-front-wheel-noise.mp4', videoSize: 8200000, urgency: 'High', ownerName: 'Ahmed Raza', ownerPhone: '+92 300 1112233', cnic: '36302-1234567-1', date: TODAY, status: 'open', createdAt: '2026-12-10T07:30:00.000Z' },
    { id: 'PR-1038', carId: 'car-alto', category: 'AC', description: 'AC blows warm air, not cooling at all even on full fan.', videoName: '', videoSize: 0, urgency: 'Medium', ownerName: 'Usman Ghani', phone: '+92 301 2223344', ownerPhone: '+92 301 2223344', cnic: '36302-2345678-2', date: TODAY, status: 'open', createdAt: '2026-12-10T08:00:00.000Z' },
  ]);
  const named = [
    {
      id: 'MW-1041', problemId: 'PR-1041', mechanicId: 'm-bilal', carId: 'car-corolla', category: 'Brakes',
      description: 'Khar khar noise from the front wheel when braking.', customerName: 'Ahmed Raza', phone: '+92 300 1112233', cnic: '36302-1234567-1',
      type: 'home', date: TODAY, time: '10:00', address: 'Gulgasht Colony, Multan', bookingFee: BOOKING_FEE,
      status: 'paid',
      estimate: { items: [{ label: 'Brake pads (pair)', amount: 8000 }], labour: 1500, total: 9500, status: 'approved', sentAt: TODAY },
      bill: { items: [{ label: 'Brake pads (pair)', amount: 8000 }], labour: 1500, total: 9500, method: 'cash', note: 'Bill matches the approved estimate.' },
      payment: { method: 'cash', status: 'paid', paidAt: TODAY },
      log: [
        { at: `${TODAY} 10:00`, text: 'Booking created — home visit with Bilal Hussain. Booking fee Rs 200.' },
        { at: `${TODAY} 10:15`, text: 'Written estimate sent: Rs 9,500 (parts + labour). Waiting for owner approval.' },
        { at: `${TODAY} 10:20`, text: 'Owner approved the estimate of Rs 9,500. Work may start.' },
        { at: `${TODAY} 11:00`, text: 'Mechanic is on the way.' },
        { at: `${TODAY} 11:30`, text: 'Work started — only the approved estimate items.' },
        { at: `${TODAY} 12:15`, text: 'Work finished. Itemised bill is ready.' },
        { at: `${TODAY} 12:20`, text: 'Paid Rs 9,500 by cash.' },
      ],
      createdAt: '2026-12-10T09:00:00.000Z',
    },
    {
      id: 'MW-1038', problemId: 'PR-1038', mechanicId: 'm-aslam', carId: 'car-alto', category: 'AC',
      description: 'AC blows warm air, not cooling at all.', customerName: 'Usman Ghani', phone: '+92 301 2223344', cnic: '36302-2345678-2',
      type: 'workshop', date: TODAY, time: '14:00', address: 'Aslam Car AC & Electric, DHA Phase 5, Lahore', bookingFee: BOOKING_FEE,
      status: 'paid',
      estimate: { items: [{ label: 'AC gas refill', amount: 6000 }], labour: 0, total: 6000, status: 'approved', sentAt: TODAY },
      bill: { items: [{ label: 'AC gas refill', amount: 6000 }], labour: 0, total: 6000, method: 'online', note: 'Bill matches the approved estimate.' },
      payment: { method: 'online', status: 'paid', paidAt: TODAY },
      log: [
        { at: `${TODAY} 14:00`, text: 'Booking created — workshop visit with Chaudhry Aslam. Booking fee Rs 200.' },
        { at: `${TODAY} 14:10`, text: 'Written estimate sent: Rs 6,000 (parts + labour). Waiting for owner approval.' },
        { at: `${TODAY} 14:12`, text: 'Owner approved the estimate of Rs 6,000. Work may start.' },
        { at: `${TODAY} 15:00`, text: 'Work started — only the approved estimate items.' },
        { at: `${TODAY} 15:45`, text: 'Work finished. Itemised bill is ready.' },
        { at: `${TODAY} 15:50`, text: 'Paid Rs 6,000 by online.' },
      ],
      createdAt: '2026-12-10T08:30:00.000Z',
    },
    {
      id: 'MW-1029', problemId: '', mechanicId: 'm-naveed', carId: 'car-mehran', category: 'Gearbox',
      description: 'Gear slipping in 2nd gear.', customerName: 'Khalid Mehmood', phone: '+92 302 4445566', cnic: '36302-4567890-4',
      type: 'home', date: '2026-12-09', time: '11:00', address: 'Hassan Abad, Multan', bookingFee: BOOKING_FEE,
      status: 'disputed',
      estimate: { items: [{ label: 'Gearbox service', amount: 12000 }], labour: 0, total: 12000, status: 'approved', sentAt: '2026-12-09' },
      bill: { items: [{ label: 'Gearbox service', amount: 12000 }, { label: 'Gearbox oil (added without approval)', amount: 3500 }], labour: 0, total: 15500, method: '', note: 'Bill is Rs 3,500 higher than the approved estimate.' },
      payment: { method: '', status: 'unpaid' },
      log: [
        { at: '2026-12-09 11:00', text: 'Booking created — home visit with Naveed Akhtar. Booking fee Rs 200.' },
        { at: '2026-12-09 11:20', text: 'Written estimate sent: Rs 12,000 (parts + labour). Waiting for owner approval.' },
        { at: '2026-12-09 11:25', text: 'Owner approved the estimate of Rs 12,000. Work may start.' },
        { at: '2026-12-09 13:00', text: 'Work finished. Itemised bill is ready.' },
        { at: '2026-12-09 13:10', text: 'Dispute raised: Mechanic added gearbox oil Rs 3,500 without approval — bill higher than estimate.' },
      ],
      createdAt: '2026-12-09T10:00:00.000Z',
    },
  ];
  writeJson(KEYS.jobs, [...named, ...fillerJobs()]);
  writeJson(KEYS.disputes, [
    { id: 'D-1', jobId: 'MW-1029', reason: 'Mechanic added gearbox oil Rs 3,500 without approval — bill higher than the approved estimate.', status: 'open', resolution: '', createdAt: '2026-12-09' },
  ]);
  writeJson(KEYS.applications, [
    { id: 'app-imran', name: 'Imran Sheikh', cnic: '42201-5678901-5', phone: '+92 333 5556677', workshop: 'Sheikh Motors, Gulshan-e-Iqbal', area: 'Gulshan-e-Iqbal', city: 'Karachi', speciality: 'General + Inspection', visitFee: 450, experience: '13 years', languages: 'Urdu, English', status: 'pending', appliedAt: '2026-12-09' },
    { id: 'app-tariq', name: 'Tariq Mehmood', cnic: '36302-6789012-6', phone: '+92 304 6667788', workshop: 'Tariq Diesel Works, Bosan Road', area: 'Bosan Road', city: 'Multan', speciality: 'Diesel Engine', visitFee: 550, experience: '15 years', languages: 'Urdu, Punjabi', status: 'pending', appliedAt: '2026-12-10' },
  ]);
  return true;
}

/** Reset all demo data (Settings danger zone). */
export function resetDemo() {
  for (const k of Object.values(KEYS)) storage.del(k);
  return seedDemo();
}

export function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
