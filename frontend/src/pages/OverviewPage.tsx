import { useEffect, useState } from 'react';
import { getAlerts, getCameras, getReportSummary, getCurrentRisk } from '../services/api';
import { Camera, Bell, AlertTriangle, Shield, TrendingUp, Activity } from 'lucide-react';

interface SummaryData {
  total_alerts: number;
  new_alerts: number;
  critical_alerts: number;
}

interface RiskData {
  safety_index: number;
  risk_level: string;
  crowd_count: number;
  active_alerts: number;
}

export default function OverviewPage() {
  const [cameras, setCameras] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [risk, setRisk] = useState<RiskData | null>(null);

  useEffect(() => {
    getCameras().then(r => setCameras(r.data)).catch(() => {});
    getAlerts().then(r => setAlerts(r.data)).catch(() => {});
    getReportSummary().then(r => setSummary(r.data)).catch(() => {});
    getCurrentRisk().then(r => setRisk(r.data)).catch(() => {});
  }, []);

  const safetyIndex = risk?.safety_index ?? 0;
  const riskLevel = risk?.risk_level ?? 'N/A';

  const riskColor = riskLevel === 'LOW' ? '#10b981' :
                    riskLevel === 'MEDIUM' ? '#f59e0b' :
                    riskLevel === 'HIGH' ? '#f87171' : '#ef4444';

  const stats = [
    {
      label: 'Active Cameras',
      value: cameras.filter(c => c.is_active).length,
      total: cameras.length,
      icon: Camera,
      color: '#6366f1',
      bg: 'rgba(99, 102, 241, 0.12)',
    },
    {
      label: 'Total Alerts',
      value: summary?.total_alerts ?? 0,
      icon: Bell,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.12)',
    },
    {
      label: 'Critical Alerts',
      value: summary?.critical_alerts ?? 0,
      icon: AlertTriangle,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.12)',
    },
    {
      label: 'Safety Index',
      value: safetyIndex,
      suffix: '%',
      icon: Shield,
      color: riskColor,
      bg: `${riskColor}1f`,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-[--color-text-muted] text-sm mt-1">Real-time public safety monitoring</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, total, suffix, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[--color-text-muted] uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-bold text-white mt-2">
                  {value}{suffix}
                  {total !== undefined && <span className="text-base font-normal text-[--color-text-muted]"> / {total}</span>}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Alerts */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-[--color-primary-light]" />
              Recent Alerts
            </h2>
            <span className="badge badge-medium">{alerts.length} total</span>
          </div>
          {alerts.length === 0 ? (
            <p className="text-[--color-text-muted] text-sm py-8 text-center">No alerts recorded yet</p>
          ) : (
            <div className="space-y-3">
              {alerts.slice(0, 5).map((alert: any) => (
                <div key={alert.id} className="flex items-center gap-4 p-3 rounded-xl bg-[--color-surface] border border-[--color-border]">
                  <div className={`w-2 h-2 rounded-full ${
                    alert.severity === 'CRITICAL' ? 'bg-[--color-danger]' :
                    alert.severity === 'HIGH' ? 'bg-[--color-danger-light]' :
                    alert.severity === 'MEDIUM' ? 'bg-[--color-warning]' : 'bg-[--color-success]'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{alert.alert_type}</p>
                    <p className="text-xs text-[--color-text-muted]">Camera #{alert.camera_id}</p>
                  </div>
                  <span className={`badge badge-${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Camera Status */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
            <Camera className="w-5 h-5 text-[--color-accent]" />
            Camera Status
          </h2>
          {cameras.length === 0 ? (
            <p className="text-[--color-text-muted] text-sm py-8 text-center">No cameras added yet</p>
          ) : (
            <div className="space-y-3">
              {cameras.map((cam: any) => (
                <div key={cam.id} className="flex items-center gap-3 p-3 rounded-xl bg-[--color-surface] border border-[--color-border]">
                  <div className={`w-2.5 h-2.5 rounded-full ${cam.is_active ? 'bg-[--color-success]' : 'bg-[--color-danger]'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{cam.name}</p>
                    <p className="text-xs text-[--color-text-muted]">{cam.location || 'No location'}</p>
                  </div>
                  <span className="text-xs text-[--color-text-muted]">{cam.camera_type.toUpperCase()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Risk Level Indicator */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5" style={{ color: riskColor }} />
          Current Risk Assessment
        </h2>
        <div className="flex items-center gap-6">
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(51, 65, 85, 0.5)" strokeWidth="10" />
              <circle cx="60" cy="60" r="52" fill="none" stroke={riskColor} strokeWidth="10"
                strokeDasharray={`${safetyIndex * 3.267} ${326.7 - safetyIndex * 3.267}`}
                strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">{safetyIndex}</span>
              <span className="text-xs text-[--color-text-muted]">{riskLevel}</span>
            </div>
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-3">
              {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(level => (
                <div key={level} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${
                    level === 'LOW' ? 'bg-[--color-success]' :
                    level === 'MEDIUM' ? 'bg-[--color-warning]' :
                    level === 'HIGH' ? 'bg-[--color-danger-light]' : 'bg-[--color-danger]'
                  }`} />
                  <span className={`text-sm ${riskLevel === level ? 'text-white font-semibold' : 'text-[--color-text-muted]'}`}>{level}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-[--color-text-muted] mt-3">
              Current risk level is <strong style={{ color: riskColor }}>{riskLevel}</strong>.
              {risk && <> Crowd: {risk.crowd_count} people, {risk.active_alerts} active alert{risk.active_alerts !== 1 ? 's' : ''}.</>}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
