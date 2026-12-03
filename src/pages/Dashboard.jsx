import { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  Building2,
  CalendarClock,
  FileText,
  CreditCard,
  Search,
  RefreshCw,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [statusStats, setStatusStats] = useState([]);
  const [rangeLeases, setRangeLeases] = useState([]);
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-11-30');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryRes, statsRes, rangeRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/leases/stats/by-status'),
        api.get(`/leases/between?start=${startDate}&end=${endDate}`),
      ]);
      setSummary(summaryRes.data);
      setStatusStats(statsRes.data);
      setRangeLeases(rangeRes.data);
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleDateFilter = async (e) => {
    e.preventDefault();
    try {
      const res = await api.get(`/leases/between?start=${startDate}&end=${endDate}`);
      setRangeLeases(res.data);
      setAlert({
        type: 'success',
        message: `Found ${res.data.length} lease(s) between ${startDate} and ${endDate}`,
      });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const kpiCards = summary
    ? [
        { label: 'Total Tenants', value: summary.tenants ?? 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
        { label: 'Landlords', value: summary.landlords ?? 0, icon: UserCheck, color: 'text-indigo-600 bg-indigo-50' },
        { label: 'Free Buildings', value: summary.freeBuildings ?? 0, icon: Building2, color: 'text-emerald-600 bg-emerald-50' },
        { label: 'Starting Today', value: summary.leasesStartingToday ?? 0, icon: CalendarClock, color: 'text-amber-600 bg-amber-50' },
        { label: 'Drafted Leases', value: summary.drafted ?? 0, icon: FileText, color: 'text-purple-600 bg-purple-50' },
        { label: 'Rent Payments', value: summary.rentPayments ?? 0, icon: CreditCard, color: 'text-teal-600 bg-teal-50' },
      ]
    : [];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">LeaseTrack Dashboard</h1>
          <p className="text-sm text-slate-500">Live overview from PostgreSQL & Spring Boot API</p>
        </div>
        <button
          onClick={loadDashboardData}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {/* Bonus +5: KPI Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-sm font-medium text-slate-500">{item.label}</p>
                <p className="mt-1 text-3xl font-bold text-slate-900">{item.value}</p>
              </div>
              <div className={`rounded-xl p-3 ${item.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* F1: Leases Stats by Status */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Leases Breakdown by Status (F1)
        </h2>
        {statusStats.length === 0 ? (
          <p className="text-sm text-slate-500">No lease statistics available yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {statusStats.map(([status, count]) => (
              <div
                key={status}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center"
              >
                <span className="inline-block rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold tracking-wide text-slate-800">
                  {status}
                </span>
                <p className="mt-2 text-2xl font-bold text-slate-900">{count}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* B3: Leases Between Dates */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Leases by Date Range (B3)
            </h2>
            <p className="text-xs text-slate-500">
              Queries GET /api/leases/between (inclusive, sorted by startDate)
            </p>
          </div>
          <form onSubmit={handleDateFilter} className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="mt-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Search className="h-4 w-4" />
              Filter
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Monthly Rent</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Landlord</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rangeLeases.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-center text-slate-500">
                    No leases found in this date range.
                  </td>
                </tr>
              ) : (
                rangeLeases.map((lease) => (
                  <tr key={lease.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{lease.unitNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{lease.startDate}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                        {lease.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lease.monthlyRent?.toLocaleString()} RWF
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lease.tenant ? `${lease.tenant.firstName} ${lease.tenant.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lease.landlord ? `${lease.landlord.firstName} ${lease.landlord.lastName}` : '—'}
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