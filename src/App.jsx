import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  Users,
  FileText,
  CreditCard,
} from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import Landlords from './pages/Landlords';
import Tenants from './pages/Tenants';
import Leases from './pages/Leases';
import RentPayments from './pages/RentPayments';

const PlaceholderPage = ({ title }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
    <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
    <p className="mt-2 text-sm text-slate-500">Ready to build next!</p>
  </div>
);

export default function App() {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/properties', label: 'Buildings & Types', icon: Building2 },
    { to: '/landlords', label: 'Landlords', icon: UserCheck },
    { to: '/tenants', label: 'Tenants', icon: Users },
    { to: '/leases', label: 'Leases', icon: FileText },
    { to: '/payments', label: 'Rent Payments', icon: CreditCard },
  ];

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-100 text-slate-900">
        {/* Sidebar */}
        <aside className="w-64 shrink-0 border-r border-slate-200 bg-slate-900 text-slate-100">
          <div className="border-b border-slate-800 px-6 py-5">
            <h2 className="text-xl font-bold tracking-tight text-white">LeaseTrack</h2>
            <p className="mt-0.5 text-xs text-slate-400">Property & Lease Portal</p>
          </div>
          <nav className="space-y-1 p-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/properties" element={<Properties />} />
              <Route path="/landlords" element={<Landlords />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/leases" element={<Leases />} />
              <Route path="/payments" element={<RentPayments />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}