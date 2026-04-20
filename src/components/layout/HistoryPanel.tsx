import React from 'react';
import { X, Clock, Undo2, Redo2, Layers, ChevronRight } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

interface HistoryPanelProps {
  onClose: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ onClose }) => {
  const { past, future, nodes, edges, undo, redo } = useWorkflowStore();

  const totalSteps = past.length + 1 + future.length; // +1 for current state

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
          width: 300,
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
            <Clock className="w-4 h-4" style={{ color: '#6366f1' }} />
            <h2 className="text-sm font-bold" style={{ color: '#0f172a' }}>
              Edit History
            </h2>
          </div>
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

        {/* Quick undo/redo */}
        <div className="px-4 py-3 flex gap-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
          <button
            onClick={undo}
            disabled={past.length === 0}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: past.length > 0 ? '#eef2ff' : '#f8fafc',
              color: past.length > 0 ? '#6366f1' : '#cbd5e1',
              border: `1.5px solid ${past.length > 0 ? '#c7d2fe' : '#e2e8f0'}`,
              cursor: past.length > 0 ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={(e) => {
              if (past.length > 0) {
                e.currentTarget.style.background = '#6366f1';
                e.currentTarget.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (past.length > 0) {
                e.currentTarget.style.background = '#eef2ff';
                e.currentTarget.style.color = '#6366f1';
              }
            }}
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: future.length > 0 ? '#eef2ff' : '#f8fafc',
              color: future.length > 0 ? '#6366f1' : '#cbd5e1',
              border: `1.5px solid ${future.length > 0 ? '#c7d2fe' : '#e2e8f0'}`,
              cursor: future.length > 0 ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={(e) => {
              if (future.length > 0) {
                e.currentTarget.style.background = '#6366f1';
                e.currentTarget.style.color = '#ffffff';
              }
            }}
            onMouseLeave={(e) => {
              if (future.length > 0) {
                e.currentTarget.style.background = '#eef2ff';
                e.currentTarget.style.color = '#6366f1';
              }
            }}
          >
            <Redo2 className="w-3.5 h-3.5" />
            Redo
          </button>
        </div>

        {/* Stats */}
        <div className="px-5 py-3 flex items-center gap-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
          <div className="text-center">
            <p className="text-lg font-bold" style={{ color: '#0f172a' }}>{totalSteps}</p>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: '#94a3b8' }}>Total Steps</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold" style={{ color: '#6366f1' }}>{past.length}</p>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: '#94a3b8' }}>Can Undo</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold" style={{ color: '#f59e0b' }}>{future.length}</p>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: '#94a3b8' }}>Can Redo</p>
          </div>
        </div>

        {/* History list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-3 space-y-1">
          {past.length === 0 && future.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <Clock className="w-8 h-8 mb-3" style={{ color: '#e2e8f0' }} />
              <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>No history yet</p>
              <p className="text-xs mt-1" style={{ color: '#cbd5e1' }}>
                Start editing the canvas to build up a history of changes.
              </p>
            </div>
          ) : (
            <>
              {/* Future states (greyed out, can redo) */}
              {[...future].reverse().map((entry, i) => (
                <div
                  key={`future-${i}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{
                    background: '#fafafa',
                    border: '1px solid #f1f5f9',
                    opacity: 0.5,
                  }}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" style={{ color: '#cbd5e1' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: '#94a3b8' }}>
                      State ({entry.nodes.length}N / {entry.edges.length}E)
                    </p>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: '#f1f5f9', color: '#94a3b8' }}>
                    redo
                  </span>
                </div>
              ))}

              {/* Current state */}
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                style={{
                  background: '#eef2ff',
                  border: '1.5px solid #c7d2fe',
                }}
              >
                <ChevronRight className="w-3.5 h-3.5 shrink-0" style={{ color: '#6366f1' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate" style={{ color: '#4f46e5' }}>
                    Current State
                  </p>
                  <p className="text-[10px]" style={{ color: '#818cf8' }}>
                    {nodes.length} nodes · {edges.length} edges
                  </p>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold" style={{ background: '#6366f1', color: '#ffffff' }}>
                  now
                </span>
              </div>

              {/* Past states */}
              {[...past].reverse().map((entry, i) => (
                <div
                  key={`past-${i}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg"
                  style={{
                    background: '#fafafa',
                    border: '1px solid #f1f5f9',
                  }}
                >
                  <Layers className="w-3.5 h-3.5 shrink-0" style={{ color: '#cbd5e1' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: '#64748b' }}>
                      State ({entry.nodes.length}N / {entry.edges.length}E)
                    </p>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: '#f1f5f9', color: '#94a3b8' }}>
                    undo
                  </span>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="px-4 pb-4 pt-2" style={{ borderTop: '1px solid #f1f5f9' }}>
          <p className="text-[10px] text-center" style={{ color: '#cbd5e1' }}>
            Tip: Use Ctrl+Z / Ctrl+Y on the canvas to quickly undo/redo.
          </p>
        </div>
      </div>
    </>
  );
};
