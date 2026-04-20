import React from 'react';
import { Handle, Position } from '@xyflow/react';
import type { ApprovalNodeData } from '../../types/workflow';
import { Shield } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const COLOR = '#f59e0b';
const BG = '#fffbeb';

export const ApprovalNode: React.FC<{ data: ApprovalNodeData; id: string }> = ({ data, id }) => {
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const isSelected = selectedNodeId === id;

  return (
    <div
      className="workflow-node-card overflow-visible"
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
            <Shield className="w-5 h-5" style={{ color: COLOR }} />
          </div>
          <div className="flex-1 overflow-hidden pt-0.5">
            <h3
              className="text-sm font-bold leading-tight truncate"
              style={{ color: '#0f172a' }}
            >
              {data.title || 'Approval'}
            </h3>
            <p className="text-xs mt-0.5 truncate" style={{ color: '#94a3b8' }}>
              {data.approverRole} · Risk &lt;{data.autoApproveThreshold}%
            </p>
          </div>
        </div>
      </div>

      {/* Two labelled output handles */}
      <div
        className="flex justify-between items-center px-4 pb-3 pt-2 text-[10px] font-semibold uppercase tracking-wider"
        style={{ borderTop: '1px solid #f1f5f9' }}
      >
        <div className="flex flex-col items-center gap-2 relative">
          <span style={{ color: '#10b981' }}>Approved</span>
          <Handle
            id="approved"
            type="source"
            position={Position.Bottom}
            style={{
              left: '50%',
              bottom: -8,
              transform: 'translateX(-50%)',
              background: '#10b981',
              width: 10,
              height: 10,
              border: '2px solid white',
              boxShadow: '0 0 0 1px #cbd5e1',
              position: 'relative',
              translate: 'none',
              inset: 'auto',
            }}
          />
        </div>
        <div className="flex flex-col items-center gap-2 relative">
          <span style={{ color: '#ef4444' }}>Rejected</span>
          <Handle
            id="rejected"
            type="source"
            position={Position.Bottom}
            style={{
              right: '50%',
              bottom: -8,
              transform: 'translateX(50%)',
              background: '#ef4444',
              width: 10,
              height: 10,
              border: '2px solid white',
              boxShadow: '0 0 0 1px #cbd5e1',
              position: 'relative',
              translate: 'none',
              inset: 'auto',
            }}
          />
        </div>
      </div>
    </div>
  );
};
