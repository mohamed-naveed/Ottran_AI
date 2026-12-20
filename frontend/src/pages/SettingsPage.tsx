import { useState } from 'react';
import { Settings as SettingsIcon, Moon, Bell, Shield, Database, Save } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    darkMode: true,
    notifications: true,
    autoAcknowledge: false,
    crowdThreshold: 200,
    riskSensitivity: 'medium',
    apiUrl: 'http://localhost:8000',
  });

  const handleSave = () => {
    localStorage.setItem('ottran_settings', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-[--color-text-muted] text-sm mt-1">Configure platform preferences</p>
      </div>

      {/* General Settings */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
          <SettingsIcon className="w-5 h-5 text-[--color-primary-light]" /> General
        </h2>
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Moon className="w-5 h-5 text-[--color-text-muted]" />
              <div>
                <p className="text-sm font-medium text-white">Dark Mode</p>
                <p className="text-xs text-[--color-text-muted]">Use dark theme for the dashboard</p>
              </div>
            </div>
            <button
              onClick={() => setSettings({ ...settings, darkMode: !settings.darkMode })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.darkMode ? 'bg-[--color-primary]' : 'bg-[--color-surface-lighter]'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${settings.darkMode ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-[--color-text-muted]" />
              <div>
                <p className="text-sm font-medium text-white">Push Notifications</p>
                <p className="text-xs text-[--color-text-muted]">Receive alert notifications in browser</p>
              </div>
            </div>
            <button
              onClick={() => setSettings({ ...settings, notifications: !settings.notifications })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.notifications ? 'bg-[--color-primary]' : 'bg-[--color-surface-lighter]'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* AI Configuration */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
          <Shield className="w-5 h-5 text-[--color-accent]" /> AI Configuration
        </h2>
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[--color-text-muted] mb-2">Crowd Density Threshold</label>
            <input
              type="number"
              className="input-field w-40"
              value={settings.crowdThreshold}
              onChange={(e) => setSettings({ ...settings, crowdThreshold: parseInt(e.target.value) || 0 })}
            />
            <p className="text-xs text-[--color-text-muted] mt-1">Alert when crowd count exceeds this number</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-[--color-text-muted] mb-2">Risk Sensitivity</label>
            <select
              className="input-field w-40"
              value={settings.riskSensitivity}
              onChange={(e) => setSettings({ ...settings, riskSensitivity: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </div>

      {/* System */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-5">
          <Database className="w-5 h-5 text-[--color-success]" /> System
        </h2>
        <div>
          <label className="block text-sm font-medium text-[--color-text-muted] mb-2">Backend API URL</label>
          <input
            type="text"
            className="input-field max-w-md"
            value={settings.apiUrl}
            onChange={(e) => setSettings({ ...settings, apiUrl: e.target.value })}
          />
        </div>
      </div>

      <button onClick={handleSave} className="btn-primary">
        <Save className="w-4 h-4" /> Save Settings
      </button>
    </div>
  );
}
