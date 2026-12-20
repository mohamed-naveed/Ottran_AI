import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Camera, Bell, FileBarChart, Settings,
  Shield, LogOut, Users, Activity, UserCheck
} from 'lucide-react';

const sections = [
  {
    title: 'Monitor',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
      { to: '/dashboard/live-cameras', icon: Camera, label: 'Live Cameras' },
      { to: '/dashboard/crowd', icon: Users, label: 'Crowd Analytics' },
    ]
  },
  {
    title: 'Respond',
    items: [
      { to: '/dashboard/alerts', icon: Bell, label: 'Alerts' },
      { to: '/dashboard/timeline', icon: Activity, label: 'Incident Timeline' },
      { to: '/dashboard/missing-persons', icon: UserCheck, label: 'Missing Persons' },
    ]
  },
  {
    title: 'Manage',
    items: [
      { to: '/dashboard/camera-management', icon: Settings, label: 'Camera Management' },
      { to: '/dashboard/reports', icon: FileBarChart, label: 'Reports' },
      { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
    ]
  }
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const username = localStorage.getItem('ottran_user') || 'Admin';

  const handleLogout = () => {
    localStorage.removeItem('ottran_token');
    localStorage.removeItem('ottran_user');
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col border-r border-[--color-border]" style={{
        background: 'linear-gradient(180deg, #0f172a 0%, #1a1f3a 100%)'
      }}>
        {/* Logo */}
        <div className="p-5 flex items-center gap-3 border-b border-[--color-border]">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
            background: 'linear-gradient(135deg, #6366f1, #06b6d4)'
          }}>
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-tight">Ottran AI</h1>
            <p className="text-xs text-[--color-text-muted]">Safety Platform</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="text-[10px] font-bold text-[--color-text-muted] uppercase tracking-wider px-4 mb-2">
                {section.title}
              </p>
              {section.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/dashboard'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-[--color-primary] text-white shadow-lg shadow-[--color-primary]/20'
                        : 'text-[--color-text-muted] hover:bg-[--color-surface-light] hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-[18px] h-[18px]" />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-[--color-border]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-[--color-primary] flex items-center justify-center text-sm font-bold text-white">
              {username.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{username}</p>
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3 text-[--color-success]" />
                <span className="text-xs text-[--color-success]">Online</span>
              </div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary w-full justify-center text-xs py-2">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-[--color-surface]">
        <div className="p-6 max-w-[1440px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
