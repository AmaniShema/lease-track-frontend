import { useEffect, useState } from 'react';
import {
  Building2,
  Tags,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Filter,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/api';
import AlertBanner from '../components/AlertBanner';

export default function Properties() {
  const [alert, setAlert] = useState(null);

  // Buildings state
  const [buildings, setBuildings] = useState([]);
  const [freeOnly, setFreeOnly] = useState(false);
  const [bNumber, setBNumber] = useState('');
  const [bName, setBName] = useState('');
  const [editingBuilding, setEditingBuilding] = useState(null);

  // PropertyTypes state
  const [propertyTypes, setPropertyTypes] = useState([]);
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [ptName, setPtName] = useState('');
  const [editingPt, setEditingPt] = useState(null);

  // Detail modal state (tests GET /{id})
  const [detailModal, setDetailModal] = useState(null);

  const fetchBuildings = async (onlyFree = freeOnly) => {
    try {
      const url = onlyFree ? '/buildings/free' : '/buildings/all';
      const res = await api.get(url);
      setBuildings(res.data);
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const fetchPropertyTypes = async (onlyUnused = unusedOnly) => {
    try {
      const url = onlyUnused ? '/property-types/unused' : '/property-types/all';
      const res = await api.get(url);
      setPropertyTypes(res.data);
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  useEffect(() => {
    fetchBuildings(freeOnly);
  }, [freeOnly]);

  useEffect(() => {
    fetchPropertyTypes(unusedOnly);
  }, [unusedOnly]);

  // --- BUILDINGS HANDLERS ---
  const handleBuildingSubmit = async (e) => {
    e.preventDefault();
    const payload = { buildingNumber: Number(bNumber), name: bName };
    try {
      if (editingBuilding) {
        const res = await api.put(`/buildings/update/${editingBuilding.id}`, payload);
        setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'Building updated successfully' });
        setEditingBuilding(null);
      } else {
        const res = await api.post('/buildings/save', payload);
        setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'Building saved successfully' });
      }
      setBNumber('');
      setBName('');
      fetchBuildings();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleEditBuilding = (b) => {
    setEditingBuilding(b);
    setBNumber(b.buildingNumber);
    setBName(b.name);
  };

  const handleDeleteBuilding = async (id) => {
    try {
      const res = await api.delete(`/buildings/delete/${id}`);
      setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'Building deleted successfully' });
      fetchBuildings();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleInspectBuilding = async (id) => {
    try {
      const res = await api.get(`/buildings/${id}`);
      setDetailModal({ title: 'Building Details (GET /buildings/{id})', data: res.data });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  // --- PROPERTY TYPES HANDLERS ---
  const handlePtSubmit = async (e) => {
    e.preventDefault();
    const payload = { name: ptName };
    try {
      if (editingPt) {
        const res = await api.put(`/property-types/update/${editingPt.id}`, payload);
        setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'PropertyType updated successfully' });
        setEditingPt(null);
      } else {
        const res = await api.post('/property-types/save', payload);
        setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'PropertyType saved successfully' });
      }
      setPtName('');
      fetchPropertyTypes();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleEditPt = (pt) => {
    setEditingPt(pt);
    setPtName(pt.name);
  };

  const handleDeletePt = async (id) => {
    try {
      const res = await api.delete(`/property-types/delete/${id}`);
      setAlert({ type: 'success', message: typeof res.data === 'string' ? res.data : 'PropertyType deleted successfully' });
      fetchPropertyTypes();
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  const handleInspectPt = async (id) => {
    try {
      const res = await api.get(`/property-types/${id}`);
      setDetailModal({ title: 'PropertyType Details (GET /property-types/{id})', data: res.data });
    } catch (err) {
      setAlert({ type: 'error', message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Buildings & Property Types</h1>
        <p className="text-sm text-slate-500">
          Manage physical buildings (A2, C2) and property classifications (A2, C3)
        </p>
      </div>

      <AlertBanner alert={alert} onClose={() => setAlert(null)} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* LEFT COLUMN: BUILDINGS */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-slate-900">Buildings</h2>
            </div>
            <button
              onClick={() => setFreeOnly(!freeOnly)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                freeOnly
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              {freeOnly ? 'Showing Free Only (C2)' : 'Filter Free Buildings (C2)'}
            </button>
          </div>

          <form onSubmit={handleBuildingSubmit} className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="number"
              placeholder="Number (e.g. 5)"
              value={bNumber}
              onChange={(e) => setBNumber(e.target.value)}
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Building Name"
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              required
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                {editingBuilding ? 'Update' : 'Add'}
              </button>
              {editingBuilding && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBuilding(null);
                    setBNumber('');
                    setBName('');
                  }}
                  className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">No.</th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {buildings.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-3 py-6 text-center text-slate-500">
                      No buildings found.
                    </td>
                  </tr>
                ) : (
                  buildings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-semibold text-slate-900">#{b.buildingNumber}</td>
                      <td className="px-3 py-2.5 text-slate-700">{b.name}</td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleInspectBuilding(b.id)}
                            title="Inspect by ID"
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEditBuilding(b)}
                            title="Edit"
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteBuilding(b.id)}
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

        {/* RIGHT COLUMN: PROPERTY TYPES */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tags className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900">Property Types</h2>
            </div>
            <button
              onClick={() => setUnusedOnly(!unusedOnly)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                unusedOnly
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              {unusedOnly ? 'Showing Unused Only (C3)' : 'Filter Unused Types (C3)'}
            </button>
          </div>

          <form onSubmit={handlePtSubmit} className="mb-5 flex gap-3">
            <input
              type="text"
              placeholder="Property Type Name (e.g. Duplex)"
              value={ptName}
              onChange={(e) => setPtName(e.target.value)}
              required
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              {editingPt ? 'Update' : 'Add'}
            </button>
            {editingPt && (
              <button
                type="button"
                onClick={() => {
                  setEditingPt(null);
                  setPtName('');
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Classification Name</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {propertyTypes.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="px-3 py-6 text-center text-slate-500">
                      No property types found.
                    </td>
                  </tr>
                ) : (
                  propertyTypes.map((pt) => (
                    <tr key={pt.id} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-medium text-slate-900">{pt.name}</td>
                      <td className="px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => handleInspectPt(pt.id)}
                            title="Inspect by ID"
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleEditPt(pt)}
                            title="Edit"
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePt(pt.id)}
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
      </div>

      {/* JSON Detail Modal (GET /{id}) */}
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