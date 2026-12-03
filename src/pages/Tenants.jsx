import { useEffect, useState } from 'react';
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function Tenants() {
  const [alert, setAlert] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [landlords, setLandlords] = useState([]);

  // Filters: B1 (lastName) & C4 (landlordId)
  const [lastNameFilter, setLastNameFilter] = useState('');
  const [landlordFilterId, setLandlordFilterId] = useState('');

  // Form state (A2)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [editingTenant, setEditingTenant] = useState(null);

  // Inspect modal (GET /tenants/{id})
  const [detailModal, setDetailModal] = useState(null);

  const loadAllTenants = async () => {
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

  useEffect(() => {
    loadAllTenants();
  }, []);

  // B1: Search tenants by lastName (case-insensitive, sorted by firstName A-Z)
  const handleSearchLastName = async (e) => {
    e.preventDefault();
    setLandlordFilterId('');
    try {
      if (!lastNameFilter.trim()) {
        const res = await api.get('/tenants/all');
        setTenants(res.data);
        return;
      }
      const res = await api.get(
        `/tenants/by-last-name?lastName=${encodeURIComponent(lastNameFilter)}`
      );
      setTenants(res.data);
      setAlert({
        type: 'success',
        message: `Found ${res.data.length} tenant(s) with last name "${lastNameFilter}"`,
      });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // C4: Filter tenants of a specific landlord
  const handleFilterByLandlord = async (landlordId) => {
    setLandlordFilterId(landlordId);
    setLastNameFilter('');
    if (!landlordId) {
      loadAllTenants();
      return;
    }
    try {
      const res = await api.get(`/tenants/of-landlord/${landlordId}`);
      setTenants(res.data);
      setAlert({
        type: 'success',
        message: `Showing ${res.data.length} distinct tenant(s) for selected landlord`,
      });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // A2: Create or Update Tenant
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { firstName, lastName, nationalId, phone, email };

    try {
      if (editingTenant) {
        const res = await api.put(`/tenants/update/${editingTenant.id}`, payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Tenant updated successfully',
        });
        setEditingTenant(null);
      } else {
        const res = await api.post('/tenants/save', payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Tenant saved successfully',
        });
      }
      setFirstName('');
      setLastName('');
      setNationalId('');
      setPhone('');
      setEmail('');
      loadAllTenants();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleEdit = (t) => {
    setEditingTenant(t);
    setFirstName(t.firstName);
    setLastName(t.lastName);
    setNationalId(t.nationalId);
    setPhone(t.phone);
    setEmail(t.email);
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/tenants/delete/${id}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Tenant deleted successfully',
      });
      loadAllTenants();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleInspect = async (id) => {
    try {
      const res = await api.get(`/tenants/${id}`);
      setDetailModal({ title: 'Tenant Details (GET /tenants/{id})', data: res.data });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Tenants Directory</h1>
        <p className="text-sm text-slate-500">
          Manage tenants (A2), search by last name (B1), and filter by landlord (C4)
        </p>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {/* B1 & C4 Filter Bar */}
      <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2">
        {/* B1: Last Name Search */}
        <form onSubmit={handleSearchLastName} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search by last name (e.g. shema) - B1"
            value={lastNameFilter}
            onChange={(e) => setLastNameFilter(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-900"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </form>

        {/* C4: Filter by Landlord */}
        <div className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 shrink-0 text-slate-500" />
          <select
            value={landlordFilterId}
            onChange={(e) => handleFilterByLandlord(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Tenants (or filter by Landlord - C4)</option>
            {landlords.map((l) => (
              <option key={l.id} value={l.id}>
                {l.firstName} {l.lastName}
              </option>
            ))}
          </select>
          {(lastNameFilter || landlordFilterId) && (
            <button
              type="button"
              onClick={() => {
                setLastNameFilter('');
                setLandlordFilterId('');
                loadAllTenants();
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* A2: Add / Edit Tenant Form */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
          <Users className="h-5 w-5 text-blue-600" />
          {editingTenant ? 'Edit Tenant' : 'Register New Tenant (A2)'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-6">
          <input
            type="text"
            placeholder="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="National ID (16 digits)"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              {editingTenant ? 'Update' : 'Save'}
            </button>
            {editingTenant && (
              <button
                type="button"
                onClick={() => {
                  setEditingTenant(null);
                  setFirstName('');
                  setLastName('');
                  setNationalId('');
                  setPhone('');
                  setEmail('');
                }}
                className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tenants Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">National ID</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tenants.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-500">
                    No tenants found.
                  </td>
                </tr>
              ) : (
                tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {t.firstName} {t.lastName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{t.nationalId}</td>
                    <td className="px-4 py-3 text-slate-600">{t.phone}</td>
                    <td className="px-4 py-3 text-slate-600">{t.email}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleInspect(t.id)}
                          title="Inspect by ID"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(t)}
                          title="Edit"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(t.id)}
                          title="Delete"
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