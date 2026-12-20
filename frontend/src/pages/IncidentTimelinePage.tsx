import { useEffect, useState } from 'react';
import { getAlerts, updateAlertStatus } from '../services/api';
import { Clock, CheckCircle2, ShieldAlert, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';

interface AlertData {
  id: number;
  camera_id: number;
  alert_type: string;
  severity: string;
  status: string;
  description: string;
  timestamp: string;
}

export default function IncidentTimelinePage() {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const res = await getAlerts();
      // Sort newest first
      const sorted = res.data.sort((a: AlertData, b: AlertData) => {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });
      setAlerts(sorted);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (id: number, nextStatus: string) => {
    await updateAlertStatus(id, nextStatus);
    fetchAlerts();
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return '#ef4444'; // Red
      case 'HIGH': return '#f87171'; // Light Red
      case 'MEDIUM': return '#f59e0b'; // Amber
      default: return '#10b981'; // Green
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Clock className="w-6 h-6 text-[--color-primary]" />
          Incident Log & Timeline
        </h1>
        <p className="text-[--color-text-muted] text-sm mt-1">Real-time chronicle of security events and status updates</p>
      </div>

      {loading && alerts.length === 0 ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <ShieldCheck className="w-12 h-12 text-[--color-success] mx-auto mb-4" />
          <p className="text-white font-semibold">System Secure</p>
          <p className="text-[--color-text-muted] text-sm mt-1">No alerts or security events logged in the timeline.</p>
        </div>
      ) : (
        <div className="relative border-l border-slate-800 ml-6 pl-8 space-y-8 py-4">
          {alerts.map((alert) => {
            const timeStr = new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = new Date(alert.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
            const color = getSeverityColor(alert.severity);

            return (
              <div key={alert.id} className="relative group animate-fade-in">
                {/* Timeline Bubble Point */}
                <span
                  className="absolute -left-12 top-1.5 w-8 h-8 rounded-full border border-slate-900 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: `${color}15`,
                    borderColor: color,
                    color: color,
                    backdropFilter: 'blur(8px)'
                  }}
                >
                  <ShieldAlert className="w-4.5 h-4.5" />
                </span>

                <div className="glass-card p-5 border border-slate-850 hover:border-slate-800 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded">
                        {dateStr} • {timeStr}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold border"
                        style={{
                          backgroundColor: `${color}11`,
                          borderColor: `${color}33`,
                          color: color
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`badge badge-${alert.status.toLowerCase()} text-[10px]`}>
                        {alert.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-md font-bold text-white mb-1.5">{alert.alert_type}</h3>
                  <p className="text-sm text-slate-350">{alert.description || 'No detailed log description provided.'}</p>
                  
                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[--color-text-muted]">
                    <span>Logged by: Camera #{alert.camera_id}</span>
                    
                    <div className="flex gap-2">
                      {alert.status === 'NEW' && (
                        <button
                          onClick={() => handleUpdateStatus(alert.id, 'ACKNOWLEDGED')}
                          className="btn-secondary py-1 text-[11px] px-3 inline-flex items-center gap-1"
                        >
                          Acknowledge <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      {alert.status !== 'RESOLVED' && (
                        <button
                          onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                          className="btn-primary py-1 text-[11px] px-3 bg-emerald-600 hover:bg-emerald-500 border-emerald-600/40 inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Resolve Incident
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
