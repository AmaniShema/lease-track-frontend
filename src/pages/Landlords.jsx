import { useEffect, useState } from 'react';
import {
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Search,
  Building2,
  Tags,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function Landlords() {
  const [alert, setAlert] = useState(null);
  const [landlords, setLandlords] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [propertyTypes, setPropertyTypes] = useState([]);

  // Filter C1
  const [typeFilter, setTypeFilter] = useState('');

  // Create / Update form state (A2)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [editingLandlord, setEditingLandlord] = useState(null);

  // Per-row selections for D3 (Add PropertyType) and D4 (Move Building)
  const [selectedPtMap, setSelectedPtMap] = useState({});
  const [moveBuildingMap, setMoveBuildingMap] = useState({});

  // Inspect modal (GET /landlords/{id})
  const [detailModal, setDetailModal] = useState(null);

  const loadAll = async () => {
    try {
      const [lRes, bRes, ptRes] = await Promise.all([
        api.get('/landlords/all'),
        api.get('/buildings/all'),
        api.get('/property-types/all'),
      ]);
      setLandlords(lRes.data);
      setBuildings(bRes.data);
      setPropertyTypes(ptRes.data);
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // C1: Search landlords by property type name
  const handleFilterByType = async (e) => {
    e.preventDefault();
    try {
      if (!typeFilter.trim()) {
        const res = await api.get('/landlords/all');
        setLandlords(res.data);
        return;
      }
      const res = await api.get(`/landlords/by-property-type?name=${encodeURIComponent(typeFilter)}`);
      setLandlords(res.data);
      setAlert({
        type: 'success',
        message: `Found ${res.data.length} landlord(s) matching "${typeFilter}"`,
      });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // A2: Save or Update Landlord
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName,
      lastName,
      phone,
      building: selectedBuildingId ? { id: selectedBuildingId } : null,
    };

    try {
      if (editingLandlord) {
        const res = await api.put(`/landlords/update/${editingLandlord.id}`, payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Landlord updated successfully',
        });
        setEditingLandlord(null);
      } else {
        const res = await api.post('/landlords/save', payload);
        setAlert({
          type: 'success',
          message: typeof res.data === 'string' ? res.data : 'Landlord saved successfully',
        });
      }
      setFirstName('');
      setLastName('');
      setPhone('');
      setSelectedBuildingId('');
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleEdit = (l) => {
    setEditingLandlord(l);
    setFirstName(l.firstName);
    setLastName(l.lastName);
    setPhone(l.phone);
    setSelectedBuildingId(l.building?.id || '');
  };

  const handleDelete = async (id) => {
    try {
      const res = await api.delete(`/landlords/delete/${id}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Landlord deleted successfully',
      });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleInspect = async (id) => {
    try {
      const res = await api.get(`/landlords/${id}`);
      setDetailModal({ title: 'Landlord Details (GET /landlords/{id})', data: res.data });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // D3: Add one property type to a landlord
  const handleAddPropertyType = async (landlordId) => {
    const ptId = selectedPtMap[landlordId];
    if (!ptId) {
      setAlert({ type: 'error', message: 'Please select a property type first.' });
      return;
    }
    try {
      const res = await api.put(`/landlords/${landlordId}/property-types/${ptId}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Property type added to the landlord',
      });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // D4: Move a landlord to another building by buildingNumber
  const handleMoveBuilding = async (landlordId) => {
    const bNum = moveBuildingMap[landlordId];
    if (!bNum) {
      setAlert({ type: 'error', message: 'Please enter or select a building number.' });
      return;
    }
    try {
      const res = await api.patch(`/landlords/${landlordId}/building?buildingNumber=${bNum}`);
      setAlert({
        type: 'success',
        message: typeof res.data === 'string' ? res.data : 'Building changed successfully',
      });
      loadAll();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Landlords Management</h1>
          <p className="text-sm text-slate-500">
            CRUD (A2), search by property type (C1), assign property types (D3), and move buildings (D4)
          </p>
        </div>

        {/* C1 Filter Form */}
        <form onSubmit={handleFilterByType} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Filter by property type (e.g. apart)"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-64 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-900"
          >
            <Search className="h-4 w-4" />
            Search (C1)
          </button>
          {typeFilter && (
            <button
              type="button"
              onClick={() => {
                setTypeFilter('');
                loadAll();
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      {/* A2: Add / Edit Landlord Form */}
      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
          <UserCheck className="h-5 w-5 text-blue-600" />
          {editingLandlord ? 'Edit Landlord' : 'Register New Landlord (A2)'}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-5">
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
            placeholder="Phone (+250...)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={selectedBuildingId}
            onChange={(e) => setSelectedBuildingId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">-- No Building --</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                #{b.buildingNumber} - {b.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              {editingLandlord ? 'Update' : 'Save'}
            </button>
            {editingLandlord && (
              <button
                type="button"
                onClick={() => {
                  setEditingLandlord(null);
                  setFirstName('');
                  setLastName('');
                  setPhone('');
                  setSelectedBuildingId('');
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Landlords Directory & D3/D4 Actions */}
      <div className="space-y-4">
        {landlords.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No landlords found.
          </div>
        ) : (
          landlords.map((l) => (
            <div
              key={l.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {l.firstName} {l.lastName}
                  </h3>
                  <p className="text-sm text-slate-500">{l.phone}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      <Building2 className="h-3.5 w-3.5" />
                      {l.building
                        ? `Building #${l.building.buildingNumber} (${l.building.name})`
                        : 'No Building Assigned'}
                    </span>
                    {l.propertyTypes && l.propertyTypes.length > 0 ? (
                      l.propertyTypes.map((pt) => (
                        <span
                          key={pt.id}
                          className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                        >
                          <Tags className="h-3 w-3" />
                          {pt.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs italic text-slate-400">No property types</span>
                    )}
                  </div>
                </div>

                {/* CRUD Action Icons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleInspect(l.id)}
                    title="Inspect by ID"
                    className="rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(l)}
                    title="Edit"
                    className="rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(l.id)}
                    title="Delete"
                    className="rounded p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* D3 & D4 Interactive Controls */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* D3: Add Property Type */}
                <div className="flex items-center gap-2">
                  <select
                    value={selectedPtMap[l.id] || ''}
                    onChange={(e) =>
                      setSelectedPtMap({ ...selectedPtMap, [l.id]: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="">Select PropertyType to add (D3)...</option>
                    {propertyTypes.map((pt) => (
                      <option key={pt.id} value={pt.id}>
                        {pt.name}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAddPropertyType(l.id)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    + Assign Type
                  </button>
                </div>

                {/* D4: Move Landlord to Building */}
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Building # (e.g. 4) for D4"
                    value={moveBuildingMap[l.id] || ''}
                    onChange={(e) =>
                      setMoveBuildingMap({ ...moveBuildingMap, [l.id]: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                  />
                  <button
                    onClick={() => handleMoveBuilding(l.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    Move Building
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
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