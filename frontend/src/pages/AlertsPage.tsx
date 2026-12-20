import { useEffect, useState } from 'react';
import { getAlerts, updateAlertStatus } from '../services/api';
import { Bell, CheckCircle, AlertTriangle, Clock, Filter } from 'lucide-react';

interface AlertData {
  id: number;
  camera_id: number;
  alert_type: string;
  severity: string;
  timestamp: string;
  status: string;
  description: string | null;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [filter, setFilter] = useState<string>('');

  const fetchAlerts = async () => {
    try {
      const res = await getAlerts(filter || undefined);
      setAlerts(res.data);
    } catch { /* empty */ }
  };

  useEffect(() => { fetchAlerts(); }, [filter]);

  const handleAcknowledge = async (id: number) => {
    await updateAlertStatus(id, 'ACKNOWLEDGED');
    fetchAlerts();
  };

  const handleResolve = async (id: number) => {
    await updateAlertStatus(id, 'RESOLVED');
    fetchAlerts();
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Alert Management</h1>
          <p className="text-[--color-text-muted] text-sm mt-1">Monitor and respond to safety alerts</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[--color-text-muted]" />
          <select
            className="input-field w-auto py-2 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All Alerts</option>
            <option value="NEW">New</option>
            <option value="ACKNOWLEDGED">Acknowledged</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Alert Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.12)' }}>
            <AlertTriangle className="w-5 h-5 text-[--color-danger-light]" />
          </div>
          <div>
            <p className="text-xs text-[--color-text-muted]">New Alerts</p>
            <p className="text-xl font-bold text-white">{alerts.filter(a => a.status === 'NEW').length}</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.12)' }}>
            <Clock className="w-5 h-5 text-[--color-warning]" />
          </div>
          <div>
            <p className="text-xs text-[--color-text-muted]">Acknowledged</p>
            <p className="text-xl font-bold text-white">{alerts.filter(a => a.status === 'ACKNOWLEDGED').length}</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16, 185, 129, 0.12)' }}>
            <CheckCircle className="w-5 h-5 text-[--color-success]" />
          </div>
          <div>
            <p className="text-xs text-[--color-text-muted]">Resolved</p>
            <p className="text-xl font-bold text-white">{alerts.filter(a => a.status === 'RESOLVED').length}</p>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="glass-card overflow-hidden">
        {alerts.length === 0 ? (
          <div className="p-16 text-center">
            <Bell className="w-12 h-12 text-[--color-text-muted] mx-auto mb-4" />
            <p className="text-[--color-text-muted]">No alerts to display</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[--color-border] text-[--color-text-muted] bg-[--color-surface-light]/50">
                  <th className="text-left py-3 px-5 font-medium">Type</th>
                  <th className="text-left py-3 px-5 font-medium">Camera</th>
                  <th className="text-left py-3 px-5 font-medium">Severity</th>
                  <th className="text-left py-3 px-5 font-medium">Time</th>
                  <th className="text-left py-3 px-5 font-medium">Status</th>
                  <th className="text-right py-3 px-5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.id} className="border-b border-[--color-border]/50 hover:bg-[--color-surface-light]/30 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={`w-4 h-4 ${
                          alert.severity === 'CRITICAL' ? 'text-[--color-danger]' :
                          alert.severity === 'HIGH' ? 'text-[--color-danger-light]' :
                          'text-[--color-warning]'
                        }`} />
                        <span className="text-white font-medium">{alert.alert_type}</span>
                      </div>
                      {alert.description && <p className="text-xs text-[--color-text-muted] mt-0.5 ml-6">{alert.description}</p>}
                    </td>
                    <td className="py-3.5 px-5 text-[--color-text-muted]">Camera #{alert.camera_id}</td>
                    <td className="py-3.5 px-5"><span className={`badge badge-${alert.severity.toLowerCase()}`}>{alert.severity}</span></td>
                    <td className="py-3.5 px-5 text-[--color-text-muted] text-xs">{formatTime(alert.timestamp)}</td>
                    <td className="py-3.5 px-5">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-md ${
                        alert.status === 'NEW' ? 'bg-[--color-danger]/10 text-[--color-danger-light]' :
                        alert.status === 'ACKNOWLEDGED' ? 'bg-[--color-warning]/10 text-[--color-warning]' :
                        'bg-[--color-success]/10 text-[--color-success]'
                      }`}>{alert.status}</span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {alert.status === 'NEW' && (
                          <button onClick={() => handleAcknowledge(alert.id)} className="btn-secondary text-xs py-1.5 px-3">Acknowledge</button>
                        )}
                        {alert.status !== 'RESOLVED' && (
                          <button onClick={() => handleResolve(alert.id)} className="btn-primary text-xs py-1.5 px-3">Resolve</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
