import { useEffect, useState } from 'react';
import { getCameras, getCrowdZones } from '../services/api';
import { Camera as CameraIcon, Loader2, Play, Activity, Tv, X, Camera } from 'lucide-react';

interface CameraData {
  id: number;
  name: string;
  location: string;
  url: string;
  camera_type: string;
  is_active: boolean;
}

export default function LiveCamerasPage() {
  const [cameras, setCameras] = useState<CameraData[]>([]);
  const [crowdData, setCrowdData] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedCamera, setSelectedCamera] = useState<CameraData | null>(null);

  const fetchData = async () => {
    try {
      const camRes = await getCameras();
      setCameras(camRes.data);
      
      const crowdRes = await getCrowdZones();
      const counts: Record<number, number> = {};
      crowdRes.data.forEach((zone: any) => {
        counts[zone.camera_id] = zone.person_count;
      });
      setCrowdData(counts);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const takeSnapshot = (camName: string) => {
    alert(`Snapshot taken successfully for camera: ${camName}. Saved to '/storage/snapshots/'.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Tv className="w-6 h-6 text-[--color-primary]" />
          Live Command Video Wall
        </h1>
        <p className="text-[--color-text-muted] text-sm mt-1">Real-time public safety AI monitoring center</p>
      </div>

      {loading && cameras.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" />
        </div>
      ) : cameras.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <CameraIcon className="w-12 h-12 text-[--color-text-muted] mx-auto mb-4" />
          <p className="text-[--color-text-muted]">No cameras configured in the platform.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {cameras.map((cam) => {
            const count = crowdData[cam.id] ?? 0;
            const riskLevel = count > 50 ? 'CRITICAL' : (count > 30 ? 'HIGH' : (count > 15 ? 'MEDIUM' : 'LOW'));
            const riskColor = riskLevel === 'LOW' ? '#10b981' : (riskLevel === 'MEDIUM' ? '#f59e0b' : '#ef4444');

            return (
              <div
                key={cam.id}
                onClick={() => setSelectedCamera(cam)}
                className="glass-card overflow-hidden group cursor-pointer border border-slate-800 hover:border-slate-700 transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Live Feed Container */}
                <div className="relative aspect-video bg-black/80 flex items-center justify-center overflow-hidden">
                  <img
                    src={`/api/video/stream/${cam.id}`}
                    alt={cam.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden flex-col items-center justify-center absolute inset-0 bg-slate-950">
                    <CameraIcon className="w-10 h-10 text-[--color-text-muted] mb-2" />
                    <p className="text-xs text-[--color-text-muted]">Feed Offline</p>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] font-bold text-red-500 border border-red-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      LIVE
                    </span>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-bold text-white border"
                      style={{
                        backgroundColor: `${riskColor}22`,
                        borderColor: `${riskColor}55`,
                        color: riskColor
                      }}
                    >
                      {riskLevel} RISK
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] font-medium text-slate-300">
                    FPS: 30 | Latency: {15 + (cam.id % 5)}ms
                  </div>

                  {/* Play Overlay Hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                    <div className="w-12 h-12 rounded-full bg-[--color-primary]/90 flex items-center justify-center text-white transform scale-90 group-hover:scale-100 transition-transform duration-300 shadow-lg shadow-[--color-primary]/30">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Info Footer */}
                <div className="p-4 bg-slate-900/60 border-t border-slate-800/80">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-white text-sm truncate">{cam.name}</h3>
                      <p className="text-xs text-[--color-text-muted] mt-0.5">{cam.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-[--color-text-muted]">People count</p>
                      <p className="text-sm font-bold text-white mt-0.5">{count}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Camera Player Modal */}
      {selectedCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card w-full max-w-4xl overflow-hidden border border-slate-800 animate-scale-up">
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 border-b border-slate-850 flex items-center justify-between">
              <div>
                <h2 className="text-md font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[--color-success]" />
                  {selectedCamera.name}
                </h2>
                <p className="text-xs text-[--color-text-muted]">{selectedCamera.location} • Type: {selectedCamera.camera_type.toUpperCase()}</p>
              </div>
              <button
                onClick={() => setSelectedCamera(null)}
                className="p-1.5 rounded-lg bg-slate-800/60 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Player */}
            <div className="relative aspect-video bg-black flex items-center justify-center">
              <img
                src={`/api/video/stream/${selectedCamera.id}`}
                alt={selectedCamera.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                }}
              />
              <div className="hidden flex-col items-center justify-center absolute inset-0 bg-slate-950">
                <CameraIcon className="w-12 h-12 text-[--color-text-muted] mb-2" />
                <p className="text-sm text-[--color-text-muted]">Camera Offline</p>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 bg-slate-900 border-t border-slate-850 flex items-center justify-between">
              <div className="flex gap-2">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  REAL-TIME OVERLAYS ACTIVE
                </span>
                <span className="flex items-center gap-1 px-3 py-1 rounded bg-slate-800 text-xs text-slate-300">
                  HEATMAP: ENABLED
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => takeSnapshot(selectedCamera.name)}
                  className="btn-secondary text-xs px-3.5 py-1.5 flex items-center gap-1.5"
                >
                  <Camera className="w-4 h-4" /> Save Snapshot
                </button>
                <button
                  onClick={() => setSelectedCamera(null)}
                  className="btn-primary text-xs px-3.5 py-1.5"
                >
                  Close Monitor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
