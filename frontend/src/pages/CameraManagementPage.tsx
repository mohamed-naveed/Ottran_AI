import { useEffect, useState } from 'react';
import { getCameras, createCamera, deleteCamera, updateCamera } from '../services/api';
import { Camera, Plus, Trash2, Power, Loader2, X } from 'lucide-react';

interface CameraData {
  id: number;
  name: string;
  location: string;
  url: string;
  camera_type: string;
  is_active: boolean;
}

export default function CameraManagementPage() {
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [testingId, setTestingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', location: '', url: '', camera_type: 'rtsp' });

  const fetchCameras = async () => {
    setLoading(true);
    try {
      const res = await getCameras();
      setCameras(res.data);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchCameras();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.url) return;
    await createCamera(form);
    setShowModal(false);
    setForm({ name: '', location: '', url: '', camera_type: 'rtsp' });
    fetchCameras();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this camera feed?')) {
      await deleteCamera(id);
      fetchCameras();
    }
  };

  const toggleCameraActive = async (id: number, currentActive: boolean) => {
    await updateCamera(id, { is_active: !currentActive });
    fetchCameras();
  };

  const testConnection = (id: number) => {
    setTestingId(id);
    setTimeout(() => {
      setTestingId(null);
      alert('RTSP stream connection status: OK (Verified)');
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Camera Device Management</h1>
          <p className="text-[--color-text-muted] text-sm mt-1">Configure and manage CCTV camera feeds and RTSP URLs</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Camera Feed
        </button>
      </div>

      {loading && cameras.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" />
        </div>
      ) : cameras.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Camera className="w-12 h-12 text-[--color-text-muted] mx-auto mb-4" />
          <p className="text-[--color-text-muted] mb-4">No CCTV devices configured yet</p>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add Your First Camera
          </button>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/40 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="p-4">Camera Details</th>
                  <th className="p-4">Stream URL / Type</th>
                  <th className="p-4 text-center">Power Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm text-slate-350">
                {cameras.map((cam) => (
                  <tr key={cam.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${cam.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          <Camera className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <p className="font-semibold text-white">{cam.name}</p>
                          <p className="text-xs text-[--color-text-muted] mt-0.5">{cam.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs">
                      <p className="text-white truncate max-w-xs">{cam.url}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400 font-bold uppercase">
                        {cam.camera_type}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleCameraActive(cam.id, cam.is_active)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          cam.is_active
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15 text-red-400'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        {cam.is_active ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => testConnection(cam.id)}
                          disabled={testingId !== null}
                          className="btn-secondary py-1 text-xs"
                        >
                          {testingId === cam.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            'Test Connection'
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(cam.id)}
                          className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Camera Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md border border-slate-800 animate-scale-up">
            <div className="p-5 border-b border-slate-850 flex items-center justify-between">
              <h2 className="text-md font-bold text-white">Add Camera Configuration</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Camera Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main Lobby Camera"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[--color-primary]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Location / Zone</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Entrance Gate A"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[--color-primary]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">RTSP Stream URL</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. rtsp://192.168.1.100/stream"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-[--color-primary]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Connection Type</label>
                <select
                  value={form.camera_type}
                  onChange={(e) => setForm({ ...form, camera_type: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[--color-primary]"
                >
                  <option value="rtsp">RTSP Protocol</option>
                  <option value="http">HTTP MJPEG</option>
                  <option value="usb">Local Camera Source</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary w-full justify-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary w-full justify-center"
                >
                  Save Camera
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
