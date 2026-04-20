import React, { useState } from 'react';
import { X, Settings, Monitor, GitBranch, Keyboard, Info } from 'lucide-react';

interface SettingsPanelProps {
  onClose: () => void;
}

interface AppSettings {
  snapToGrid: boolean;
  snapGridSize: number;
  animateEdges: boolean;
  showMinimap: boolean;
  showKeyboardHints: boolean;
  defaultEdgeType: 'smoothstep' | 'bezier' | 'straight';
  theme: 'light' | 'dark';
}

const DEFAULT_SETTINGS: AppSettings = {
  snapToGrid: false,
  snapGridSize: 15,
  animateEdges: true,
  showMinimap: true,
  showKeyboardHints: true,
  defaultEdgeType: 'smoothstep',
  theme: 'light',
};

// Persist settings in localStorage
const loadSettings = (): AppSettings => {
  try {
    const saved = localStorage.getItem('hr-workflow-settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const saveSettings = (s: AppSettings) => {
  localStorage.setItem('hr-workflow-settings', JSON.stringify(s));
};

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose }) => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveSettings(next);
      return next;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const KEYBOARD_SHORTCUTS = [
    { key: 'Ctrl + Z', label: 'Undo' },
    { key: 'Ctrl + Y', label: 'Redo' },
    { key: 'Ctrl + Shift + Z', label: 'Redo (alt)' },
    { key: 'Backspace / Del', label: 'Delete selected' },
    { key: 'Scroll', label: 'Zoom in / out' },
    { key: 'Click + Drag', label: 'Pan canvas' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgb(15 23 42 / 0.25)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className="fixed top-14 left-56 bottom-0 z-50 flex flex-col"
        style={{
          width: 320,
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          boxShadow: '4px 0 24px -4px rgb(0 0 0 / 0.12)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 shrink-0"
          style={{ borderBottom: '1px solid #e2e8f0' }}
        >
          <div className="flex items-center space-x-2">
            <Settings className="w-4 h-4" style={{ color: '#6366f1' }} />
            <h2 className="text-sm font-bold" style={{ color: '#0f172a' }}>
              Settings
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {saved && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: '#ecfdf5', color: '#10b981' }}>
                Saved ✓
              </span>
            )}
            <button
              onClick={onClose}
              className="flex items-center justify-center w-7 h-7 rounded-lg transition-all"
              style={{ color: '#94a3b8' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.color = '#475569';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#94a3b8';
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {/* Canvas Section */}
          <div className="px-5 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <div className="flex items-center gap-2 mb-4">
              <Monitor className="w-3.5 h-3.5" style={{ color: '#94a3b8' }} />
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Canvas
              </p>
            </div>

            <div className="space-y-4">
              {/* Snap to grid */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#0f172a' }}>Snap to Grid</p>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>Snap nodes to a fixed grid when moving</p>
                </div>
                <Toggle value={settings.snapToGrid} onChange={(v) => update('snapToGrid', v)} />
              </div>

              {settings.snapToGrid && (
                <div>
                  <label className="config-label">Grid Size (px)</label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={settings.snapGridSize}
                    onChange={(e) => update('snapGridSize', Number(e.target.value))}
                    className="config-input"
                    style={{ width: 100 }}
                  />
                </div>
              )}

              {/* Animate edges */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#0f172a' }}>Animated Edges</p>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>Show flowing animation on connections</p>
                </div>
                <Toggle value={settings.animateEdges} onChange={(v) => update('animateEdges', v)} />
              </div>

              {/* Show minimap */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#0f172a' }}>Show Minimap</p>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>Display overview map in bottom-left of canvas</p>
                </div>
                <Toggle value={settings.showMinimap} onChange={(v) => update('showMinimap', v)} />
              </div>

              {/* Keyboard hints */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: '#0f172a' }}>Show Keyboard Hints</p>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>Shortcut hints overlay on canvas</p>
                </div>
                <Toggle value={settings.showKeyboardHints} onChange={(v) => update('showKeyboardHints', v)} />
              </div>
            </div>
          </div>

          {/* Edges Section */}
          <div className="px-5 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <div className="flex items-center gap-2 mb-4">
              <GitBranch className="w-3.5 h-3.5" style={{ color: '#94a3b8' }} />
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Connections
              </p>
            </div>
            <div>
              <label className="config-label">Default Edge Type</label>
              <div className="flex gap-2 mt-1">
                {(['smoothstep', 'bezier', 'straight'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => update('defaultEdgeType', t)}
                    className="flex-1 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
                    style={{
                      background: settings.defaultEdgeType === t ? '#6366f1' : '#f8fafc',
                      color: settings.defaultEdgeType === t ? '#ffffff' : '#64748b',
                      border: `1.5px solid ${settings.defaultEdgeType === t ? '#6366f1' : '#e2e8f0'}`,
                    }}
                  >
                    {t === 'smoothstep' ? 'Curve' : t === 'bezier' ? 'Bezier' : 'Straight'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts Section */}
          <div className="px-5 py-4">
            <div className="flex items-center gap-2 mb-4">
              <Keyboard className="w-3.5 h-3.5" style={{ color: '#94a3b8' }} />
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: '#94a3b8' }}>
                Keyboard Shortcuts
              </p>
            </div>
            <div className="space-y-2">
              {KEYBOARD_SHORTCUTS.map(({ key, label }) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#64748b' }}>{label}</span>
                  <kbd
                    className="text-[10px] font-mono px-2 py-0.5 rounded"
                    style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}
                  >
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-5 py-3 flex items-center gap-2"
          style={{ borderTop: '1px solid #e2e8f0', background: '#fafafa' }}
        >
          <Info className="w-3 h-3 shrink-0" style={{ color: '#cbd5e1' }} />
          <p className="text-[10px]" style={{ color: '#94a3b8' }}>
            Settings are saved automatically to your browser.
          </p>
        </div>
      </div>
    </>
  );
};

// Reusable toggle component
const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    className="relative shrink-0 transition-all duration-200"
    style={{
      width: 40,
      height: 22,
      borderRadius: 11,
      background: value ? '#6366f1' : '#e2e8f0',
      border: 'none',
      cursor: 'pointer',
      padding: 0,
    }}
  >
    <span
      className="absolute transition-all duration-200"
      style={{
        width: 16,
        height: 16,
        borderRadius: '50%',
        background: '#ffffff',
        top: 3,
        left: value ? 21 : 3,
        boxShadow: '0 1px 3px rgb(0 0 0 / 0.2)',
      }}
    />
  </button>
);
