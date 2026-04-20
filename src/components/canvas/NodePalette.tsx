import React, { useState } from 'react';
import {
  PlayCircle, CheckSquare, Shield, Zap, Flag,
  GripVertical, Info,
} from 'lucide-react';
import { TemplatesPanel } from '../layout/TemplatesPanel';
import { HistoryPanel } from '../layout/HistoryPanel';
import { SettingsPanel } from '../layout/SettingsPanel';

const PALETTE_ITEMS = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: PlayCircle,
    color: '#10b981',
    bg: '#ecfdf5',
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Human-assigned action',
    icon: CheckSquare,
    color: '#3b82f6',
    bg: '#eff6ff',
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Approve / Reject branch',
    icon: Shield,
    color: '#f59e0b',
    bg: '#fffbeb',
  },
  {
    type: 'automatedStep',
    label: 'Auto Action',
    description: 'Email, Slack, HRIS update',
    icon: Zap,
    color: '#8b5cf6',
    bg: '#f5f3ff',
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow termination',
    icon: Flag,
    color: '#ef4444',
    bg: '#fef2f2',
  },
];

type ActivePanel = 'templates' | 'history' | 'settings' | null;

const NAV_ITEMS: { id: ActivePanel; label: string }[] = [
  { id: 'templates', label: 'Templates' },
  { id: 'history',   label: 'History'   },
  { id: 'settings',  label: 'Settings'  },
];

export const NodePalette: React.FC = () => {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const togglePanel = (id: ActivePanel) =>
    setActivePanel((prev) => (prev === id ? null : id));

  return (
    <>
      <div
        className="flex flex-col z-10 shrink-0 overflow-hidden"
        style={{
          width: 224,
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
        }}
      >
        {/* Workflows (non-interactive label — current view) */}
        <div className="px-4 pt-5 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#94a3b8' }}>
            Navigation
          </p>
        </div>

        <nav className="px-2 space-y-0.5">
          {/* "Workflows" is always the active canvas view */}
          <div
            className="w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium"
            style={{ background: '#eef2ff', color: '#4f46e5' }}
          >
            Workflows
          </div>

          {NAV_ITEMS.map(({ id, label }) => {
            const isActive = activePanel === id;
            return (
              <button
                key={id}
                onClick={() => togglePanel(id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all text-left"
                style={{
                  background: isActive ? '#f5f3ff' : 'transparent',
                  color: isActive ? '#7c3aed' : '#64748b',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = '#f8fafc';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span>{label}</span>
                {isActive && (
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{ background: '#ede9fe', color: '#7c3aed' }}
                  >
                    open
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Divider */}
        <div className="mx-4 my-4" style={{ height: 1, background: '#e2e8f0' }} />

        {/* Node palette section header */}
        <div className="px-4 pb-2">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#94a3b8' }}>
            Node Palette
          </p>
          <p className="text-[11px] mt-1" style={{ color: '#94a3b8' }}>
            Drag onto canvas
          </p>
        </div>

        {/* Card-style draggable nodes */}
        <div className="flex-1 px-3 py-2 space-y-2 overflow-y-auto custom-scrollbar">
          {PALETTE_ITEMS.map(({ type, label, description, icon: Icon, color, bg }) => (
            <div
              key={type}
              className="group flex items-center space-x-3 p-3 rounded-xl cursor-grab active:cursor-grabbing transition-all duration-150 select-none"
              style={{
                background: '#fafafa',
                border: '1.5px solid #e2e8f0',
                borderLeft: `4px solid ${color}`,
              }}
              draggable
              onDragStart={(e) => onDragStart(e, type)}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 8px -2px rgb(0 0 0 / 0.08)';
                e.currentTarget.style.background = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.background = '#fafafa';
              }}
              title={`Drag to add a ${label} node`}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: bg }}
              >
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-semibold leading-tight" style={{ color: '#0f172a' }}>{label}</p>
                <p className="text-[10px] leading-tight mt-0.5 truncate" style={{ color: '#94a3b8' }}>
                  {description}
                </p>
              </div>
              <GripVertical
                className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                style={{ color: '#cbd5e1' }}
              />
            </div>
          ))}
        </div>

        {/* Pill quick-add palette */}
        <div className="px-3 py-3" style={{ borderTop: '1px solid #e2e8f0' }}>
          <p className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: '#94a3b8' }}>
            Quick Add
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PALETTE_ITEMS.map(({ type, label, icon: Icon, color, bg }) => (
              <div
                key={`pill-${type}`}
                className="node-pill-btn"
                style={{
                  background: bg,
                  color,
                  border: `1.5px solid ${color}30`,
                  fontSize: 11,
                  padding: '4px 10px',
                }}
                draggable
                onDragStart={(e) => onDragStart(e, type)}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.8'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
              >
                <Icon style={{ width: 11, height: 11 }} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tip */}
        <div className="px-3 pb-3">
          <div
            className="flex items-start space-x-2 p-2 rounded-lg"
            style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
          >
            <Info className="w-3 h-3 shrink-0 mt-0.5" style={{ color: '#94a3b8' }} />
            <span className="text-[10px]" style={{ color: '#94a3b8' }}>
              Connect nodes by dragging from a handle (dot) to another node.
            </span>
          </div>
        </div>
      </div>

      {/* Slide-in panels */}
      {activePanel === 'templates' && (
        <TemplatesPanel onClose={() => setActivePanel(null)} />
      )}
      {activePanel === 'history' && (
        <HistoryPanel onClose={() => setActivePanel(null)} />
      )}
      {activePanel === 'settings' && (
        <SettingsPanel onClose={() => setActivePanel(null)} />
      )}
    </>
  );
};
