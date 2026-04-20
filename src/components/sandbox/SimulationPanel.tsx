import React, { useState } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { simulateWorkflow } from '../../api/mockApi';
import {
  Play, RotateCcw, CheckCircle, AlertTriangle, XCircle,
  ChevronUp, ChevronDown, Activity,
} from 'lucide-react';

export const SimulationPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const {
    nodes,
    edges,
    simulationResult,
    setSimulationResult,
    isSimulating,
    setIsSimulating,
  } = useWorkflowStore();

  const handleSimulate = () => {
    setIsSimulating(true);
    setSimulationResult(null);
    setTimeout(() => {
      const result = simulateWorkflow(nodes, edges);
      setSimulationResult(result);
      setIsSimulating(false);
      setIsOpen(true);
    }, 800);
  };

  const handleClear = () => {
    setSimulationResult(null);
  };

  const hasResult = !!simulationResult;
  const isSuccess = hasResult && simulationResult!.success;

  return (
    <div
      className="w-full shrink-0 transition-all duration-300 ease-in-out"
      style={{
        background: '#1e293b',
        borderTop: '1px solid #334155',
        height: isOpen ? 224 : 44,
      }}
    >
      {/* Header bar */}
      <div
        className="flex items-center justify-between px-4 cursor-pointer select-none"
        style={{ height: 44 }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center space-x-2">
          {isOpen ? (
            <ChevronDown className="w-4 h-4" style={{ color: '#475569' }} />
          ) : (
            <ChevronUp className="w-4 h-4" style={{ color: '#475569' }} />
          )}
          <Activity className="w-3.5 h-3.5" style={{ color: '#6366f1' }} />
          <span className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
            Simulation &amp; Validation Logs
          </span>

          {/* Status indicator dot */}
          {hasResult && (
            <div className="flex items-center space-x-1.5 ml-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: isSuccess ? '#10b981' : '#ef4444' }}
              />
              <span
                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  background: isSuccess ? 'rgb(16 185 129 / 0.15)' : 'rgb(239 68 68 / 0.15)',
                  color: isSuccess ? '#34d399' : '#f87171',
                }}
              >
                {isSuccess
                  ? 'Passed'
                  : `${simulationResult!.errors.length} Error${simulationResult!.errors.length > 1 ? 's' : ''}`}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] hidden sm:inline" style={{ color: '#475569' }}>
            {nodes.length} nodes · {edges.length} edges
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            disabled={!hasResult}
            title="Clear results"
            className="flex items-center justify-center w-7 h-7 rounded-lg transition-all"
            style={{
              color: hasResult ? '#64748b' : '#334155',
              cursor: hasResult ? 'pointer' : 'not-allowed',
            }}
            onMouseEnter={(e) => hasResult && (e.currentTarget.style.background = '#334155')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSimulate();
            }}
            disabled={isSimulating || nodes.length === 0}
            className="flex items-center space-x-1.5 px-3 h-7 rounded-lg text-xs font-semibold text-white transition-all"
            style={{
              background:
                isSimulating || nodes.length === 0
                  ? 'rgb(99 102 241 / 0.4)'
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              cursor: isSimulating || nodes.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {isSimulating ? (
              <>
                <div
                  className="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: '#a5b4fc', borderTopColor: 'transparent' }}
                />
                <span>Running…</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                <span>Run Simulation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Log body */}
      {isOpen && (
        <div
          className="dark-scrollbar overflow-y-auto px-4 py-3"
          style={{
            height: 'calc(100% - 44px)',
            background: 'rgb(15 23 42 / 0.5)',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          }}
        >
          {!simulationResult && !isSimulating && (
            <div
              className="flex flex-col items-center justify-center h-full text-center space-y-2"
              style={{ color: '#334155' }}
            >
              <Activity className="w-6 h-6" style={{ color: '#1e3a5f' }} />
              <p className="text-sm" style={{ color: '#475569' }}>
                Click{' '}
                <span style={{ color: '#818cf8', fontWeight: 600 }}>Run Simulation</span> to
                validate and execute your workflow.
              </p>
            </div>
          )}

          {isSimulating && (
            <div
              className="flex items-center justify-center h-full space-x-2"
              style={{ color: '#818cf8' }}
            >
              <div
                className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: '#6366f1', borderTopColor: 'transparent' }}
              />
              <span className="text-sm">Analyzing workflow execution paths…</span>
            </div>
          )}

          {simulationResult && (
            <div className="space-y-3">
              {simulationResult.errors.length > 0 && (
                <div
                  className="rounded-lg p-3 text-xs"
                  style={{
                    background: 'rgb(239 68 68 / 0.08)',
                    border: '1px solid rgb(239 68 68 / 0.2)',
                    color: '#fca5a5',
                  }}
                >
                  <div className="font-bold mb-2 flex items-center space-x-1.5">
                    <XCircle className="w-4 h-4" style={{ color: '#ef4444' }} />
                    <span>Validation Errors ({simulationResult.errors.length})</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1" style={{ color: '#fca5a5' }}>
                    {simulationResult.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {simulationResult.logs.length > 0 && (
                <div className="space-y-1.5">
                  <h4
                    className="text-[10px] font-bold uppercase tracking-widest mb-2"
                    style={{ color: '#475569' }}
                  >
                    Execution Timeline
                  </h4>
                  <div className="space-y-1">
                    {simulationResult.logs.map((log, i) => (
                      <div
                        key={i}
                        className="flex items-start space-x-2.5 text-xs px-3 py-2 rounded-lg"
                        style={{
                          background: 'rgb(30 41 59 / 0.7)',
                          border: '1px solid #1e3a5f',
                        }}
                      >
                        {log.status === 'success' && (
                          <CheckCircle
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: '#10b981' }}
                          />
                        )}
                        {log.status === 'warning' && (
                          <AlertTriangle
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: '#f59e0b' }}
                          />
                        )}
                        {log.status === 'error' && (
                          <XCircle
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: '#ef4444' }}
                          />
                        )}
                        <div>
                          <span className="font-semibold" style={{ color: '#e2e8f0' }}>
                            {log.step}:
                          </span>{' '}
                          <span style={{ color: '#94a3b8' }}>{log.message}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
