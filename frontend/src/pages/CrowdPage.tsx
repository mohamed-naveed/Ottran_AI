import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Users, MapPin, Thermometer, Loader2, Plus, X } from 'lucide-react';
import { getCrowdSummary, createCrowdZone, getCameras } from '../services/api';

interface ZoneData {
  id: number;
  camera_id: number;
  zone_name: string;
  person_count: number;
  density_level: string;
  max_capacity: number;
  timestamp: string;
}

interface CrowdSummaryData {
  total_count: number;
  active_zones: number;
  highest_density: string;
  zones: ZoneData[];
}

const DENSITY_COLORS: Record<string, string> = {
  LOW: '#10b981',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626',
};

export default function CrowdPage() {
  const [summary, setSummary] = useState<CrowdSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [cameras, setCameras] = useState<any[]>([]);
  const [form, setForm] = useState({
    camera_id: 1,
    zone_name: '',
    person_count: 0,
    density_level: 'LOW',
    max_capacity: 350,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getCrowdSummary();
      setSummary(res.data);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    getCameras().then(r => setCameras(r.data)).catch(() => {});
  }, []);

  const handleAddZone = async (e: React.FormEvent) => {
    e.preventDefault();
    await createCrowdZone(form);
    setShowModal(false);
    setForm({ camera_id: 1, zone_name: '', person_count: 0, density_level: 'LOW', max_capacity: 350 });
    fetchData();
  };

  const zones = summary?.zones || [];
  const totalCount = summary?.total_count ?? 0;
  const activeZones = summary?.active_zones ?? 0;
  const highestDensity = summary?.highest_density ?? 'N/A';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Crowd Analytics</h1>
          <p className="text-[--color-text-muted] text-sm mt-1">Real-time crowd density and occupancy monitoring</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Log Zone Data
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" /></div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99, 102, 241, 0.12)' }}>
                  <Users className="w-5 h-5 text-[--color-primary-light]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">Total Count</p>
                  <p className="text-2xl font-bold text-white">{totalCount}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.12)' }}>
                  <MapPin className="w-5 h-5 text-[--color-warning]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">Active Zones</p>
                  <p className="text-2xl font-bold text-white">{activeZones}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.12)' }}>
                  <Thermometer className="w-5 h-5 text-[--color-danger-light]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">Highest Density</p>
                  <p className="text-2xl font-bold text-white">{highestDensity}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Density Heatmap */}
          {zones.length === 0 ? (
            <div className="glass-card p-16 text-center">
              <Users className="w-12 h-12 text-[--color-text-muted] mx-auto mb-4" />
              <p className="text-[--color-text-muted]">No crowd zone data has been logged yet</p>
              <button onClick={() => setShowModal(true)} className="btn-primary mt-4"><Plus className="w-4 h-4" /> Log First Zone</button>
            </div>
          ) : (
            <>
              <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Density Heatmap</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {zones.map((zone) => {
                    const color = DENSITY_COLORS[zone.density_level] || '#94a3b8';
                    return (
                      <div key={zone.id} className="relative rounded-xl overflow-hidden" style={{ aspectRatio: '1' }}>
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                          <p className="text-sm font-semibold text-white drop-shadow-lg">{zone.zone_name}</p>
                          <p className="text-3xl font-bold text-white drop-shadow-lg mt-1">{zone.person_count}</p>
                          <span className={`badge mt-2 badge-${zone.density_level.toLowerCase()}`}>{zone.density_level}</span>
                        </div>
                        <div className="absolute inset-0" style={{
                          background: `radial-gradient(circle, ${color}40 0%, ${color}15 60%, transparent 100%)`,
                          border: `2px solid ${color}30`,
                          borderRadius: '0.75rem',
                        }} />
                        <div className="absolute inset-0 bg-[--color-surface-light] rounded-xl" />
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-center gap-6 mt-6 text-xs text-[--color-text-muted]">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[--color-success]" /> LOW (0-50)</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[--color-warning]" /> MEDIUM (51-150)</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[--color-danger-light]" /> HIGH (151-300)</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-[--color-danger]" /> CRITICAL (300+)</div>
                </div>
              </div>

              {/* Zone Details Table */}
              <div className="glass-card p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Zone Details</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[--color-border] text-[--color-text-muted]">
                        <th className="text-left py-3 px-4 font-medium">Zone</th>
                        <th className="text-left py-3 px-4 font-medium">Camera</th>
                        <th className="text-left py-3 px-4 font-medium">Person Count</th>
                        <th className="text-left py-3 px-4 font-medium">Density</th>
                        <th className="text-left py-3 px-4 font-medium">Occupancy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {zones.map((zone) => (
                        <tr key={zone.id} className="border-b border-[--color-border]/50 hover:bg-[--color-surface-light]/50 transition-colors">
                          <td className="py-3 px-4 text-white font-medium">{zone.zone_name}</td>
                          <td className="py-3 px-4 text-[--color-text-muted]">Camera #{zone.camera_id}</td>
                          <td className="py-3 px-4 text-white">{zone.person_count}</td>
                          <td className="py-3 px-4"><span className={`badge badge-${zone.density_level.toLowerCase()}`}>{zone.density_level}</span></td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-2 rounded-full bg-[--color-surface-lighter] overflow-hidden">
                                <div className="h-full rounded-full" style={{
                                  width: `${Math.min(100, (zone.person_count / zone.max_capacity) * 100)}%`,
                                  background: DENSITY_COLORS[zone.density_level] || '#94a3b8'
                                }} />
                              </div>
                              <span className="text-[--color-text-muted] text-xs w-10 text-right">{Math.round((zone.person_count / zone.max_capacity) * 100)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Add Zone Modal */}
      {showModal && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="glass-card w-full max-w-md p-6 animate-fade-in relative my-auto">
            {/* Close X button */}
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-[--color-text-muted] hover:text-white hover:bg-[--color-surface-lighter] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-between mb-6 pr-8">
              <h2 className="text-lg font-semibold text-white">Log Crowd Zone Data</h2>
            </div>
            <form onSubmit={handleAddZone} className="space-y-4">
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Camera</label>
                <select className="input-field" value={form.camera_id} onChange={e => setForm({...form, camera_id: parseInt(e.target.value)})}>
                  {cameras.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name} (#{c.id})</option>
                  ))}
                  {cameras.length === 0 && <option value={1}>Camera #1</option>}
                </select>
              </div>
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Zone Name</label>
                <input className="input-field" placeholder="e.g. Main Gate" value={form.zone_name} onChange={e => setForm({...form, zone_name: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-[--color-text-muted] mb-1.5">Person Count</label>
                  <input type="number" className="input-field" value={form.person_count} onChange={e => setForm({...form, person_count: parseInt(e.target.value) || 0})} required />
                </div>
                <div>
                  <label className="block text-sm text-[--color-text-muted] mb-1.5">Density Level</label>
                  <select className="input-field" value={form.density_level} onChange={e => setForm({...form, density_level: e.target.value})}>
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-[--color-text-muted] mb-1.5">Max Capacity</label>
                <input type="number" className="input-field" value={form.max_capacity} onChange={e => setForm({...form, max_capacity: parseInt(e.target.value) || 350})} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Log Zone</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
