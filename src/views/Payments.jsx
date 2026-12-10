import { useRef, useState } from 'react';
import { billVariance, downloadHtml, estimateTotal, exportTableHtml, getMechanic, loadJobs, recordPayment } from '../lib/engine.js';
import { Card, Empty, Pill } from '../components/ui.jsx';
import { STATUS_LABELS } from '../lib/engine.js';

export default function Payments() {
  const [jobs, setJobs] = useState(() => loadJobs());
  const [msg, setMsg] = useState(null);
  const [printJob, setPrintJob] = useState(null);
  const printRef = useRef(null);

  const billed = jobs.filter((j) => j.bill);

  const pay = (job, method) => {
    const r = recordPayment(job.id, method);
    setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: `${job.id} paid Rs ${r.job.bill.total.toLocaleString()} by ${method}.` });
    setJobs(loadJobs());
  };

  const exportBills = () => {
    const rows = billed.map((j) => {
      const m = getMechanic(j.mechanicId);
      return [j.id, j.customerName, m?.name || '', j.date, `Rs ${estimateTotal(j.estimate).toLocaleString()}`, `Rs ${j.bill.total.toLocaleString()}`, `Rs ${billVariance(j).toLocaleString()}`, j.bill.method || 'unpaid', STATUS_LABELS[j.status] || j.status];
    });
    downloadHtml('mechanicwala-bills-2026-12-10.html', exportTableHtml(
      'MechanicWala — Bills & Payments',
      'All billed jobs · Thursday, 10 December 2026 · Bill must match the written estimate; variance above Rs 0 is flagged.',
      ['Job', 'Customer', 'Mechanic', 'Date', 'Estimate', 'Final bill', 'Variance', 'Payment', 'Status'],
      rows,
    ));
    setMsg({ ok: true, text: 'Bills exported as a presentation HTML table (downloaded).' });
  };

  return (
    <div className="space-y-5">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-slate-800">Payments &amp; Bills</h1>
        <p className="text-slate-500">Itemised bills, booking fee and commission visible. Any bill above its estimate is flagged in red.</p>
      </div>

      {msg && <p className={`no-print text-sm rounded-lg px-3 py-2 ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <Card title="Bills" action={<button className="btn-secondary no-print" onClick={exportBills}>Export HTML table</button>}>
        {billed.length === 0 ? <Empty text="No bills yet." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b"><th className="py-2">Job</th><th className="py-2">Customer / mechanic</th><th className="py-2 text-right">Estimate</th><th className="py-2 text-right">Final bill</th><th className="py-2 text-right">Variance</th><th className="py-2">Payment</th><th className="py-2">Actions</th></tr></thead>
              <tbody>
                {billed.map((j) => {
                  const m = getMechanic(j.mechanicId);
                  const v = billVariance(j);
                  return (
                    <tr key={j.id} className="border-b align-top">
                      <td className="py-2 font-medium">{j.id}<div className="text-xs text-slate-400 font-normal">{j.date}</div></td>
                      <td className="py-2">{j.customerName}<div className="text-xs text-slate-500">{m?.name}</div></td>
                      <td className="py-2 text-right">Rs {estimateTotal(j.estimate).toLocaleString()}</td>
                      <td className="py-2 text-right font-medium">Rs {j.bill.total.toLocaleString()}</td>
                      <td className={`py-2 text-right font-medium ${v === 0 ? 'text-emerald-700' : 'text-red-700'}`}>{v === 0 ? 'Rs 0 ✓' : `+Rs ${v.toLocaleString()}`}</td>
                      <td className="py-2">{j.payment.status === 'paid' ? <Pill tone="green">Paid · {j.payment.method}</Pill> : <Pill tone="amber">Unpaid</Pill>}</td>
                      <td className="py-2">
                        <div className="flex flex-wrap gap-1">
                          {j.status === 'done' && (
                            <>
                              <button className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => pay(j, 'cash')}>Cash</button>
                              <button className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => pay(j, 'online')}>Online</button>
                              <button className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => pay(j, 'jazzcash')}>JazzCash</button>
                              <button className="btn-secondary !px-2 !py-1 !text-xs" onClick={() => pay(j, 'easypaisa')}>Easypaisa</button>
                            </>
                          )}
                          <button className="btn-secondary !px-2 !py-1 !text-xs no-print" onClick={() => { setPrintJob(j); setTimeout(() => window.print(), 50); }}>Print bill</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-slate-500 mt-2 no-print">Platform revenue on each bill: booking fee Rs 200 + 10% commission (admin view). The customer never pays more than the approved estimate unless they approve the extra work first.</p>
      </Card>

      {printJob && (
        <div ref={printRef} className="print-area rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">MechanicWala — Bill {printJob.id}</h2>
          <p className="text-sm text-slate-500">Thursday, 10 December 2026 · {printJob.customerName} · {getMechanic(printJob.mechanicId)?.name}</p>
          <table className="w-full text-sm mt-4">
            <thead><tr className="text-left border-b"><th className="py-2">Item</th><th className="py-2 text-right">Amount</th></tr></thead>
            <tbody>
              {printJob.bill.items.map((it, i) => (
                <tr key={i} className="border-b"><td className="py-2">{it.label}</td><td className="py-2 text-right">Rs {it.amount.toLocaleString()}</td></tr>
              ))}
              <tr className="border-b"><td className="py-2">Labour</td><td className="py-2 text-right">Rs {printJob.bill.labour.toLocaleString()}</td></tr>
              <tr><td className="py-2 font-semibold">Total</td><td className="py-2 text-right font-bold">Rs {printJob.bill.total.toLocaleString()}</td></tr>
            </tbody>
          </table>
          <p className="text-sm mt-3">Approved estimate: Rs {estimateTotal(printJob.estimate).toLocaleString()} · Variance: Rs {billVariance(printJob).toLocaleString()} · Booking fee: Rs {printJob.bookingFee} · Payment: {printJob.payment.status === 'paid' ? `${printJob.payment.method} (paid)` : 'unpaid'}</p>
          <p className="text-xs text-slate-500 mt-2">MechanicWala — trust first, car second.</p>
        </div>
      )}
    </div>
  );
}
