import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Eye,
  Users,
  Image as ImageIcon,
  Zap,
  ShieldAlert,
  FileText,
  Settings,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { api } from './api';
import type { ActiveView, DashboardData } from './types';
import { Dashboard } from './components/Dashboard';
import { CalendarTracker } from './components/CalendarTracker';
import { OirModule } from './components/OirModule';
import { PpdtGdModule } from './components/PpdtGdModule';
import { TatModule } from './components/TatModule';
import { WatModule } from './components/WatModule';
import { SrtModule } from './components/SrtModule';
import { SdModule } from './components/SdModule';
import { SettingsPanel } from './components/SettingsModal';

export function App() {
  const [view, setView] = useState<ActiveView>('dashboard');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const refreshDashboard = () => {
    setLoadError(null);
    api
      .getDashboard()
      .then((d) => {
        setDashboard(d);
        setLoadError(null);
      })
      .catch((err) => {
        setLoadError(err?.message || 'Unable to connect to SSB server API');
      });
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  const navGroups: Array<{
    label: string;
    items: Array<{ id: ActiveView; title: string; icon: React.ReactNode }>;
  }> = [
    {
      label: 'Command',
      items: [
        { id: 'dashboard', title: 'Dashboard & Tasks', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'calendar', title: 'Prep Calendar', icon: <Calendar className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Stage 1: Screening',
      items: [
        { id: 'oir', title: 'OIR-1 & OIR-2 (15m)', icon: <Eye className="w-4 h-4" /> },
        { id: 'ppdt', title: 'PPDT, Story & Voice GD', icon: <Users className="w-4 h-4" /> },
      ],
    },
    {
      label: 'Stage 2: Psychology',
      items: [
        { id: 'tat', title: 'TAT (15s Blurry + 4m)', icon: <ImageIcon className="w-4 h-4" /> },
        { id: 'wat', title: 'WAT (Words)', icon: <Zap className="w-4 h-4" /> },
        { id: 'srt', title: 'SRT (Situations)', icon: <ShieldAlert className="w-4 h-4" /> },
        { id: 'sd', title: 'SD & Feedback', icon: <FileText className="w-4 h-4" /> },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'settings', title: 'Prep Settings', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const handleNav = (id: ActiveView) => {
    setView(id);
    setMobileMenu(false);
    if (id === 'dashboard') refreshDashboard();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2 font-bold text-slate-100">
          <Shield className="w-5 h-5 text-emerald-400" />
          <span>SSB Command</span>
        </div>
        <button onClick={() => setMobileMenu((m) => !m)} className="p-2 rounded-lg bg-slate-800">
          {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenu ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 border-r border-slate-800 bg-slate-900/60 p-4 space-y-6`}
      >
        <div className="hidden lg:flex items-center gap-2.5 px-2 pt-1">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
            <Shield className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="font-bold text-sm text-slate-100">SSB Command</div>
            <div className="text-[11px] text-slate-400">
              {dashboard ? `Week ${dashboard.week} • Active` : 'Loading...'}
            </div>
          </div>
        </div>

        <nav className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {group.label}
              </div>
              {group.items.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }`}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        {view === 'dashboard' && (
          dashboard ? (
            <Dashboard data={dashboard} onNavigate={handleNav} />
          ) : loadError ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 space-y-3">
              <h2 className="text-lg font-semibold text-rose-300">Unable to load SSB Dashboard</h2>
              <p className="text-sm text-slate-300">
                Make sure this app is deployed as a <strong>Render Web Service</strong> (running{' '}
                <code>npm start</code> with Node 22+/24), not a Static-only site.
              </p>
              <p className="text-xs text-rose-400 font-mono">{loadError}</p>
              <button
                onClick={refreshDashboard}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
              >
                Retry Connection
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-slate-300">
              Loading SSB Command Dashboard...
            </div>
          )
        )}
        {view === 'calendar' && <CalendarTracker />}
        {view === 'oir' && <OirModule onComplete={refreshDashboard} />}
        {view === 'ppdt' && <PpdtGdModule onComplete={refreshDashboard} />}
        {view === 'tat' && <TatModule onComplete={refreshDashboard} />}
        {view === 'wat' && <WatModule onComplete={refreshDashboard} />}
        {view === 'srt' && <SrtModule onComplete={refreshDashboard} />}
        {view === 'sd' && <SdModule onComplete={refreshDashboard} />}
        {view === 'settings' && <SettingsPanel onSaved={refreshDashboard} />}
      </main>
    </div>
  );
}

export default App;
