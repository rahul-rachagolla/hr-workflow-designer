import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { TaskNodeData } from '../../types/workflow';
import { CheckSquare } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const COLOR = '#3b82f6';
const BG = '#eff6ff';

export const TaskNode: React.FC<{ data: TaskNodeData; id: string }> = ({ data, id }) => {
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const isSelected = selectedNodeId === id;

  return (
    <div
      className="workflow-node-card"
      style={{
        width: 220,
        borderLeft: `4px solid ${COLOR}`,
        outline: isSelected ? `2px solid #6366f1` : 'none',
        outlineOffset: 2,
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: COLOR,
          width: 10,
          height: 10,
          border: '2px solid white',
          boxShadow: '0 0 0 1px #cbd5e1',
        }}
      />

      <div className="p-4">
        <div className="flex items-start space-x-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: BG }}
          >
            <CheckSquare className="w-5 h-5" style={{ color: COLOR }} />
          </div>
          <div className="flex-1 overflow-hidden pt-0.5">
            <h3
              className="text-sm font-bold leading-tight truncate"
              style={{ color: '#0f172a' }}
            >
              {data.title || 'New Task'}
            </h3>
            <p className="text-xs mt-0.5 truncate" style={{ color: '#94a3b8' }}>
              {data.assignee ? `Assigned to: ${data.assignee}` : 'Unassigned'}
              {data.dueDate && ` · ${data.dueDate}`}
            </p>
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: COLOR,
          width: 10,
          height: 10,
          border: '2px solid white',
          boxShadow: '0 0 0 1px #cbd5e1',
        }}
      />
    </div>
  );
};
