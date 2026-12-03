import { useEffect, useState } from 'react';
import {
  FileText,
  Plus,
  Pencil,
  Trash2,
  Eye,
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

const LEASE_STATUSES = ['DRAFTED', 'SIGNED', 'ACTIVE', 'TERMINATED'];

export default function Leases() {
  const [alert, setAlert] = useState(null);
  const [leases, setLeases] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [landlords, setLandlords] = useState([]);

  // View mode: 'all' | 'status' | 'paged'
  const [viewMode, setViewMode] = useState('all');
  const [statusFilter, setStatusFilter] = useState('DRAFTED');
  const [page, setPage] = useState(0);
  const [pageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  // Create / Update form state (D1 / A2)
  const [unitNumber, setUnitNumber] = useState('');
  const [startDate, setStartDate] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [landlordId, setLandlordId] = useState('');
  const [editingLease, setEditingLease] = useState(null);

  // F2: Bulk Cancel Day state
  const [cancelLandlordId, setCancelLandlordId] = useState('');
  const [cancelDate, setCancelDate] = useState('');

  // Inspect modal (GET /leases/{id})
  const [detailModal, setDetailModal] = useState(null);

  const loadDropdowns = async () => {
    try {
      const [tRes, lRes] = await Promise.all([
        api.get('/tenants/all'),
        api.get('/landlords/all'),
      ]);
      setTenants(tRes.data);
      setLandlords(lRes.data);
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const loadLeases = async () => {
    try {
      if (viewMode === 'status') {
        const res = await api.get(`/leases/by-status?status=${statusFilter}`);
        setLeases(res.data);
      } else if (viewMode === 'paged') {
        const res = await api.get(`/leases/paged?page=${page}&size=${pageSize}`);
        setLeases(res.data.content || []);
        setTotalPages(res.data.totalPages || 1);
      } else {
        const res = await api.get('/leases/all');
        setLeases(res.data);
      }
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadDropdowns();
  }, []);

  useEffect(() => {
    loadLeases();
  }, [viewMode, statusFilter, page]);

  // D1 / A2: Save or Update Lease
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      unitNumber,
      startDate,
      monthlyRent: Number(monthlyRent),
      tenant: tenantId ? { id: tenantId } : null,
      landlord: landlordId ? { id: landlordId } : null,
    };

    try {
      if (editingLease) {
        const res = await api.put(`/leases/update/${editingLease.id}`, payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Lease updated successfully',
        });
        setEditingLease(null);
      } else {
        const res = await api.post('/leases/save', payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Lease saved successfully',
        });
      }
      setUnitNumber('');
      setStartDate('');
      setMonthlyRent('');
      setTenantId('');
      setLandlordId('');
      loadLeases();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleEdit = (lease) => {
    setEditingLease(lease);
    setUnitNumber(lease.unitNumber);
    setStartDate(lease.startDate);
    setMonthlyRent(lease.monthlyRent);
    setTenantId(lease.tenant?.id || '');
    setLandlordId(lease.landlord?.id || '');
  };

  // A2 & E3: Delete Lease (shows 409 Conflict if rent payments exist)
  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/leases/delete/${id}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Lease deleted successfully',
      });
      loadLeases();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleInspect = async (id) => {
    try {
      const res = await api.get(`/leases/${id}`);
      setDetailModal({ title: 'Lease Details (GET /leases/{id})', data: res.data });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // D2: Update Lease Status
  const handleStatusChange = async (leaseId, newStatus) => {
    try {
      const res = await api.patch(`/leases/${leaseId}/status?status=${newStatus}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Lease status updated successfully',
      });
      loadLeases();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // F2: Bulk Cancel Landlord Day
  const handleCancelDay = async (e) => {
    e.preventDefault();
    if (!cancelLandlordId || !cancelDate) {
      setAlert({ type: 'error', message: 'Select both a landlord and a date to cancel.' });
      return;
    }
    try {
      const res = await api.patch(
        `/leases/cancel-day?landlordId=${cancelLandlordId}&date=${cancelDate}`
      );
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Matching leases cancelled',
      });
      loadLeases();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const statusBadgeColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-800';
      case 'SIGNED':
        return 'bg-blue-100 text-blue-800';
      case 'TERMINATED':
        return 'bg-rose-100 text-rose-800';
      default:
        return 'bg-amber-100 text-amber-800';
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Leases Management</h1>
        <p className="text-sm text-slate-500">
          Safe Save (D1), Status Flow (D2), Status Filter (B2), Bulk Cancel Day (F2), and Pagination (+5)
        </p>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {/* D1 / A2: Create / Edit Lease Form */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
          <FileText className="h-5 w-5 text-blue-600" />
          {editingLease ? 'Update Lease (A2)' : 'Create New Lease (D1 Safe Save)'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
          <input
            type="text"
            placeholder="Unit (e.g. B204)"
            value={unitNumber}
            onChange={(e) => setUnitNumber(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            placeholder="Monthly Rent (RWF)"
            value={monthlyRent}
            onChange={(e) => setMonthlyRent(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            required
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">-- Select Tenant --</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.firstName} {t.lastName}
              </option>
            ))}
          </select>
          <select
            value={landlordId}
            onChange={(e) => setLandlordId(e.target.value)}
            required
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">-- Select Landlord --</option>
            {landlords.map((l) => (
              <option key={l.id} value={l.id}>
                {l.firstName} {l.lastName}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              {editingLease ? 'Update' : 'Save'}
            </button>
            {editingLease && (
              <button
                type="button"
                onClick={() => {
                  setEditingLease(null);
                  setUnitNumber('');
                  setStartDate('');
                  setMonthlyRent('');
                  setTenantId('');
                  setLandlordId('');
                }}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* F2: Bulk Cancel Landlord Day */}
      <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50/50 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CalendarX2 className="h-5 w-5 text-rose-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Landlord Absent — Bulk Cancel Day (F2)
              </h3>
              <p className="text-xs text-slate-600">
                Terminates all DRAFTED or SIGNED leases for a landlord on a specific date
              </p>
            </div>
          </div>
          <form onSubmit={handleCancelDay} className="flex flex-wrap items-center gap-2">
            <select
              value={cancelLandlordId}
              onChange={(e) => setCancelLandlordId(e.target.value)}
              required
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">Select Landlord...</option>
              {landlords.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.firstName} {l.lastName}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={cancelDate}
              onChange={(e) => setCancelDate(e.target.value)}
              required
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-rose-700"
            >
              Cancel Day
            </button>
          </form>
        </div>
      </div>

      {/* View Mode & Filter Bar (All vs B2 Status vs +5 Paged) */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setViewMode('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Leases (A2)
          </button>
          <button
            onClick={() => setViewMode('status')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'status'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Filter by Status (B2)
          </button>
          <button
            onClick={() => {
              setPage(0);
              setViewMode('paged');
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              viewMode === 'paged'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Paginated View (+5)
          </button>
        </div>

        {/* B2 Status Selector */}
        {viewMode === 'status' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
            >
              {LEASE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* +5 Pagination Controls */}
        {viewMode === 'paged' && (
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="text-xs font-medium text-slate-600">
              Page {page + 1} of {Math.max(1, totalPages)}
            </span>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Leases Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">Monthly Rent</th>
                <th className="px-4 py-3">Tenant</th>
                <th className="px-4 py-3">Landlord</th>
                <th className="px-4 py-3">Status & Transition (D2)</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {leases.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                    No leases found.
                  </td>
                </tr>
              ) : (
                leases.map((lease) => (
                  <tr key={lease.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-900">{lease.unitNumber}</td>
                    <td className="px-4 py-3 text-slate-600">{lease.startDate}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {lease.monthlyRent?.toLocaleString()} RWF
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lease.tenant ? `${lease.tenant.firstName} ${lease.tenant.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {lease.landlord
                        ? `${lease.landlord.firstName} ${lease.landlord.lastName}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeColor(
                            lease.status
                          )}`}
                        >
                          {lease.status}
                        </span>
                        {/* D2 Transition Buttons (allows testing both valid and invalid transitions!) */}
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) handleStatusChange(lease.id, e.target.value);
                          }}
                          className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs text-slate-700"
                        >
                          <option value="">Move to...</option>
                          {LEASE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleInspect(lease.id)}
                          title="Inspect by ID"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(lease)}
                          title="Edit"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(lease.id)}
                          title="Delete (E3 Guarded)"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">{detailModal.title}</h3>
              <button
                onClick={() => setDetailModal(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-emerald-400">
              {JSON.stringify(detailModal.data, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}