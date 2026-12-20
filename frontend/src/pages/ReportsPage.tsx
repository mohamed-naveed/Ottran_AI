import { useEffect, useState } from 'react';
import { getReportSummary, downloadAlertsCsv, getAlertsByDay, getAlertsBySeverity } from '../services/api';
import { FileBarChart, Download, BarChart3, TrendingUp, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Summary {
  total_alerts: number;
  new_alerts: number;
  critical_alerts: number;
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#dc2626'];

export default function ReportsPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [severityData, setSeverityData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [sumRes, dayRes, sevRes] = await Promise.all([
          getReportSummary(),
          getAlertsByDay(7),
          getAlertsBySeverity(),
        ]);
        setSummary(sumRes.data);
        setWeeklyData(dayRes.data);
        setSeverityData(sevRes.data);
      } catch { /* empty */ }
      setLoading(false);
    };
    fetchAll();
  }, []);

  const handleDownload = async () => {
    try {
      const res = await downloadAlertsCsv(30);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'alerts_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch { /* empty */ }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports</h1>
          <p className="text-[--color-text-muted] text-sm mt-1">Generate and export analytical reports</p>
        </div>
        <button onClick={handleDownload} className="btn-primary">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" /></div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(99, 102, 241, 0.12)' }}>
                  <BarChart3 className="w-5 h-5 text-[--color-primary-light]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">Total Alerts</p>
                  <p className="text-2xl font-bold text-white">{summary?.total_alerts ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.12)' }}>
                  <FileBarChart className="w-5 h-5 text-[--color-warning]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">New Alerts</p>
                  <p className="text-2xl font-bold text-white">{summary?.new_alerts ?? 0}</p>
                </div>
              </div>
            </div>
            <div className="glass-card p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: 'rgba(239, 68, 68, 0.12)' }}>
                  <TrendingUp className="w-5 h-5 text-[--color-danger-light]" />
                </div>
                <div>
                  <p className="text-xs text-[--color-text-muted] uppercase tracking-wider">Critical</p>
                  <p className="text-2xl font-bold text-white">{summary?.critical_alerts ?? 0}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Alerts Bar Chart */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Weekly Alert Trend</h2>
              {weeklyData.length === 0 ? (
                <p className="text-[--color-text-muted] text-sm py-16 text-center">No alert data available for the past 7 days</p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          background: '#1e293b',
                          border: '1px solid #334155',
                          borderRadius: '0.75rem',
                          color: '#f1f5f9',
                          fontSize: '0.875rem',
                        }}
                      />
                      <Bar dataKey="alerts" fill="#6366f1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Severity Distribution Pie Chart */}
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Severity Distribution</h2>
              {severityData.every(d => d.value === 0) ? (
                <p className="text-[--color-text-muted] text-sm py-16 text-center">No alerts to display severity breakdown</p>
              ) : (
                <>
                  <div className="h-64 flex items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={severityData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                          {severityData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            background: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '0.75rem',
                            color: '#f1f5f9',
                            fontSize: '0.875rem',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-2">
                    {severityData.map((entry, i) => (
                      <div key={entry.name} className="flex items-center gap-1.5 text-xs text-[--color-text-muted]">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        {entry.name} ({entry.value})
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
