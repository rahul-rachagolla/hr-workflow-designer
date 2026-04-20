import React, { useState } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import {
  Undo2, Redo2, Download, Upload, Trash2,
  Menu, Play, GitBranch,
} from 'lucide-react';

export const Header: React.FC = () => {
  const { nodes, edges, clearCanvas, setNodes, setEdges, undo, redo, past, future } =
    useWorkflowStore();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [workflowName, setWorkflowName] = useState('Untitled Workflow');
  const [isEditingName, setIsEditingName] = useState(false);

  const handleExport = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const content = event.target?.result as string;
          const parsed = JSON.parse(content);
          if (parsed.nodes && parsed.edges) {
            setNodes(parsed.nodes);
            setEdges(parsed.edges);
          }
        } catch (err) {
          console.error('Failed to parse JSON', err);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    }
  };

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  return (
    <header
      className="h-14 flex items-center justify-between px-4 shrink-0 z-20"
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.06)',
      }}
    >
      {/* Left: Logo + hamburger */}
      <div className="flex items-center space-x-3 w-56 shrink-0">
        <button
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
          title="Menu"
        >
          <Menu className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
        </button>
        <div className="flex items-center space-x-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            <GitBranch className="w-4 h-4 text-white" />
          </div>
          <span
            className="text-sm font-bold tracking-tight"
            style={{ color: '#0f172a' }}
          >
            HR Designer
          </span>
        </div>
      </div>

      {/* Center: Editable workflow name */}
      <div className="flex-1 flex justify-center">
        {isEditingName ? (
          <input
            className="workflow-title-input"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === 'Escape') setIsEditingName(false);
            }}
            autoFocus
          />
        ) : (
          <button
            className="workflow-title-input text-left"
            onClick={() => setIsEditingName(true)}
            title="Click to rename workflow"
          >
            {workflowName}
          </button>
        )}
      </div>

      {/* Right: Action buttons */}
      <div className="flex items-center space-x-1 w-56 justify-end shrink-0">
        {/* Undo / Redo */}
        <button
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{
            color: canUndo ? '#64748b' : '#cbd5e1',
            cursor: canUndo ? 'pointer' : 'not-allowed',
          }}
          onMouseEnter={(e) => canUndo && (e.currentTarget.style.background = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{
            color: canRedo ? '#64748b' : '#cbd5e1',
            cursor: canRedo ? 'pointer' : 'not-allowed',
          }}
          onMouseEnter={(e) => canRedo && (e.currentTarget.style.background = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="w-px h-5 mx-1" style={{ background: '#e2e8f0' }} />

        {/* Import */}
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Import JSON workflow"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{ color: '#64748b' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Upload className="w-4 h-4" />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".json"
          onChange={handleImport}
        />

        {/* Export */}
        <button
          onClick={handleExport}
          title="Export workflow as JSON"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{ color: '#64748b' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Download className="w-4 h-4" />
        </button>

        {/* Run Simulation shortcut */}
        <div className="w-px h-5 mx-1" style={{ background: '#e2e8f0' }} />

        <button
          title="Run Simulation"
          className="flex items-center space-x-1.5 px-3 h-8 rounded-lg text-xs font-semibold text-white transition-all"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          <Play className="w-3.5 h-3.5" />
          <span>Run</span>
        </button>

        <div className="w-px h-5 mx-1" style={{ background: '#e2e8f0' }} />

        {/* Clear */}
        <button
          onClick={clearCanvas}
          title="Clear all nodes and edges"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{ color: '#ef4444' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
