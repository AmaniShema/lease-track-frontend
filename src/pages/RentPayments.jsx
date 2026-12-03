import { useEffect, useState } from 'react';
import {
  CreditCard,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  User,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function RentPayments() {
  const [alert, setAlert] = useState(null);
  const [leases, setLeases] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [payments, setPayments] = useState([]);

  // E1: Record Payment form state
  const [selectedLeaseId, setSelectedLeaseId] = useState('');
  const [monthCovered, setMonthCovered] = useState('November 2026');
  const [reference, setReference] = useState('');
  const [amount, setAmount] = useState('');

  // E2: Tenant National ID History search
  const [searchNationalId, setSearchNationalId] = useState('');
  const [historyLabel, setHistoryLabel] = useState('All Recorded Payments');

  const loadInitialData = async () => {
    try {
      const [lRes, tRes] = await Promise.all([
        api.get('/leases/all'),
        api.get('/tenants/all'),
      ]);
      setLeases(lRes.data);
      setTenants(tRes.data);

      // Try loading all payments if GET /rent-payments/all exists, otherwise load David Murenzi's history
      try {
        const pRes = await api.get('/rent-payments/all');
        setPayments(pRes.data);
        setHistoryLabel('All Recorded Payments');
      } catch {
        const activeLease = lRes.data.find((l) => l.status === 'ACTIVE' && l.tenant?.nationalId);
        if (activeLease) {
          const nid = activeLease.tenant.nationalId;
          setSearchNationalId(nid);
          const histRes = await api.get(`/rent-payments/tenant/${nid}`);
          setPayments(histRes.data);
          setHistoryLabel(`Payment History for ${activeLease.tenant.firstName} ${activeLease.tenant.lastName} (${nid})`);
        }
      }
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // E1: Save Rent Payment (POST /rent-payments/save?leaseId=...)
  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedLeaseId) {
      setAlert({ type: 'error', message: 'Please select a lease first.' });
      return;
    }

    const payload = {
      monthCovered,
      reference,
      amount: Number(amount),
    };

    try {
      const res = await api.post(`/rent-payments/save?leaseId=${selectedLeaseId}`, payload);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Rent payment saved successfully',
      });
      setReference('');
      setAmount('');

      // Refresh payment list for the lease's tenant if available
      const paidLease = leases.find((l) => l.id === selectedLeaseId);
      if (paidLease?.tenant?.nationalId) {
        const nid = paidLease.tenant.nationalId;
        setSearchNationalId(nid);
        const histRes = await api.get(`/rent-payments/tenant/${nid}`);
        setPayments(histRes.data);
        setHistoryLabel(`Payment History for ${paidLease.tenant.firstName} ${paidLease.tenant.lastName} (${nid})`);
      } else {
        loadInitialData();
      }
    } catch (err) {
      // Displays 400 "Rent payments are only for ACTIVE leases" or 404 cleanly!
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // E2: Search Payment History by Tenant National ID
  const handleSearchHistory = async (e) => {
    e.preventDefault();
    if (!searchNationalId.trim()) {
      loadInitialData();
      return;
    }
    try {
      const res = await api.get(`/rent-payments/tenant/${encodeURIComponent(searchNationalId.trim())}`);
      setPayments(res.data);
      setHistoryLabel(`Payment History for National ID: ${searchNationalId.trim()} (E2)`);
      setAlert({
        type: 'success',
        message: `Found ${res.data.length} payment record(s) for National ID ${searchNationalId.trim()}`,
      });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // E3: Delete Rent Payment (DELETE /rent-payments/delete/{id})
  const handleDeletePayment = async (id) => {
    try {
      const res = await api.delete(`/rent-payments/delete/${id}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Rent payment deleted successfully',
      });
      setPayments((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Rent Payments</h1>
        <p className="text-sm text-slate-500">
          Record payments on active leases (E1), query tenant payment history (E2), and manage records (E3)
        </p>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {/* E1: Record Rent Payment Form */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 flex items-center gap-2 text-base font-semibold text-slate-900">
          <CreditCard className="h-5 w-5 text-emerald-600" />
          Record New Rent Payment (E1)
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Note: Selecting a non-ACTIVE lease lets you test the backend&apos;s 400 validation rule directly.
        </p>

        <form onSubmit={handleRecordPayment} className="grid grid-cols-1 gap-4 sm:grid-cols-5">
          <select
            value={selectedLeaseId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedLeaseId(id);
              const found = leases.find((l) => l.id === id);
              if (found && !amount) setAmount(found.monthlyRent || '');
            }}
            required
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">-- Select Lease (Unit • Tenant • Status) --</option>
            {leases.map((l) => (
              <option key={l.id} value={l.id}>
                Unit {l.unitNumber} — {l.tenant ? `${l.tenant.firstName} ${l.tenant.lastName}` : 'No Tenant'} [{l.status}]
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Month (e.g. November 2026)"
            value={monthCovered}
            onChange={(e) => setMonthCovered(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Ref (e.g. BK-88412)"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Amount (RWF)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Pay
            </button>
          </div>
        </form>
      </div>

      {/* E2: Search Tenant Payment History by National ID */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Tenant Payment History Lookup (E2)
              </h3>
              <p className="text-xs text-slate-500">
                Queries GET /api/rent-payments/tenant/&#123;nationalId&#125; (newest paidDate first)
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchHistory} className="flex flex-wrap items-center gap-2">
            <select
              value={searchNationalId}
              onChange={(e) => setSearchNationalId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Quick pick tenant...</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.nationalId}>
                  {t.firstName} {t.lastName} ({t.nationalId})
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Or type 16-digit National ID"
              value={searchNationalId}
              onChange={(e) => setSearchNationalId(e.target.value)}
              className="w-56 rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900"
            >
              <Search className="h-4 w-4" />
              Lookup (E2)
            </button>
          </form>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
            {historyLabel}
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-white text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Paid Date</th>
                <th className="px-4 py-3">Month Covered</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Unit / Lease</th>
                <th className="px-4 py-3 text-right">Actions (E3)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                    No rent payments found for this selection.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        {p.paidDate}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{p.monthCovered}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.reference}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">
                      {p.amount?.toLocaleString()} RWF
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {p.lease ? `Unit ${p.lease.unitNumber}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDeletePayment(p.id)}
                        title="Delete Rent Payment (E3)"
                        className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}