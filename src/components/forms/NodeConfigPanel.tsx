import React from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { StartNodeForm } from './StartNodeForm';
import { TaskNodeForm } from './TaskNodeForm';
import { ApprovalNodeForm } from './ApprovalNodeForm';
import { AutomatedStepForm } from './AutomatedStepForm';
import { EndNodeForm } from './EndNodeForm';
import type { WorkflowNodeData } from '../../types/workflow';
import {
  Trash2, MousePointerClick, PlayCircle, CheckSquare,
  Shield, Zap, Flag,
} from 'lucide-react';

const NODE_META: Record<
  string,
  { label: string; color: string; bg: string; icon: React.ElementType }
> = {
  start: { label: 'Start Node', color: '#10b981', bg: '#ecfdf5', icon: PlayCircle },
  task: { label: 'Manual Task', color: '#3b82f6', bg: '#eff6ff', icon: CheckSquare },
  approval: { label: 'Approval Step', color: '#f59e0b', bg: '#fffbeb', icon: Shield },
  automatedStep: { label: 'Auto Action', color: '#8b5cf6', bg: '#f5f3ff', icon: Zap },
  end: { label: 'End Node', color: '#ef4444', bg: '#fef2f2', icon: Flag },
};

export const NodeConfigPanel: React.FC = () => {
  const { nodes, selectedNodeId, deleteNode } = useWorkflowStore();
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  if (!selectedNode) {
    return (
      <div
        className="flex flex-col h-full shrink-0"
        style={{
          width: 320,
          background: '#ffffff',
          borderLeft: '1px solid #e2e8f0',
        }}
      >
        <div className="px-5 py-4" style={{ borderBottom: '1px solid #e2e8f0' }}>
          <h2
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: '#94a3b8' }}
          >
            Properties
          </h2>
        </div>
        <div className="flex flex-col items-center justify-center h-full p-6 text-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: '#f8fafc', border: '2px dashed #e2e8f0' }}
          >
            <MousePointerClick className="w-6 h-6" style={{ color: '#cbd5e1' }} />
          </div>
          <p className="text-sm font-semibold" style={{ color: '#94a3b8' }}>
            No node selected
          </p>
          <p
            className="text-xs mt-1 leading-relaxed max-w-[180px]"
            style={{ color: '#cbd5e1' }}
          >
            Click any node on the canvas to configure its properties.
          </p>
        </div>
      </div>
    );
  }

  const { data } = selectedNode;
  const meta = NODE_META[data.type] ?? {
    label: data.type,
    color: '#64748b',
    bg: '#f8fafc',
    icon: MousePointerClick,
  };
  const Icon = meta.icon;

  const renderForm = () => {
    switch (data.type) {
      case 'start':
        return (
          <StartNodeForm
            key={selectedNode.id}
            nodeId={selectedNode.id}
            data={data as Extract<WorkflowNodeData, { type: 'start' }>}
          />
        );
      case 'task':
        return (
          <TaskNodeForm
            key={selectedNode.id}
            nodeId={selectedNode.id}
            data={data as Extract<WorkflowNodeData, { type: 'task' }>}
          />
        );
      case 'approval':
        return (
          <ApprovalNodeForm
            key={selectedNode.id}
            nodeId={selectedNode.id}
            data={data as Extract<WorkflowNodeData, { type: 'approval' }>}
          />
        );
      case 'automatedStep':
        return (
          <AutomatedStepForm
            key={selectedNode.id}
            nodeId={selectedNode.id}
            data={data as Extract<WorkflowNodeData, { type: 'automatedStep' }>}
          />
        );
      case 'end':
        return (
          <EndNodeForm
            key={selectedNode.id}
            nodeId={selectedNode.id}
            data={data as Extract<WorkflowNodeData, { type: 'end' }>}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="flex flex-col h-full shrink-0 custom-scrollbar overflow-y-auto"
      style={{
        width: 320,
        background: '#ffffff',
        borderLeft: '1px solid #e2e8f0',
      }}
    >
      {/* Sticky header */}
      <div
        className="sticky top-0 z-10 px-5 py-4 flex items-center justify-between"
        style={{
          background: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.04)',
        }}
      >
        <div className="flex items-center space-x-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: meta.bg }}
          >
            <Icon className="w-5 h-5" style={{ color: meta.color }} />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: '#0f172a' }}>
              {meta.label}
            </h2>
            <p
              className="text-[10px] font-mono mt-0.5 truncate max-w-[160px]"
              style={{ color: '#94a3b8' }}
            >
              {selectedNode.id}
            </p>
          </div>
        </div>
        <button
          onClick={() => deleteNode(selectedNode.id)}
          title="Delete this node"
          className="flex items-center justify-center w-8 h-8 rounded-lg transition-all"
          style={{ color: '#ef4444' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Form body */}
      <div className="p-5 pb-8">{renderForm()}</div>
    </div>
  );
};
