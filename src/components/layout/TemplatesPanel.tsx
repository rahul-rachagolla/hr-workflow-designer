import React, { useState } from 'react';
import { X, FileText, ChevronRight, CheckCircle } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../../types/workflow';

interface Template {
  id: string;
  name: string;
  description: string;
  badge: string;
  badgeColor: string;
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

const TEMPLATES: Template[] = [
  {
    id: 'onboarding',
    name: 'Employee Onboarding',
    description: 'Full onboarding flow: application → manager review → HR approval → send welcome email.',
    badge: 'HR',
    badgeColor: '#10b981',
    nodes: [
      { id: 'start-1', type: 'start', position: { x: 260, y: 40 }, data: { type: 'start', title: 'Application Received', metadata: {} } },
      { id: 'task-1', type: 'task', position: { x: 260, y: 160 }, data: { type: 'task', title: 'Review Application', description: 'HR team reviews the candidate application', assignee: 'HR Team', dueDate: '', customFields: {} } },
      { id: 'approval-1', type: 'approval', position: { x: 260, y: 300 }, data: { type: 'approval', title: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 0 } },
      { id: 'auto-1', type: 'automatedStep', position: { x: 100, y: 460 }, data: { type: 'automatedStep', title: 'Send Offer Email', actionId: 'send_email', params: { to: '{{candidate.email}}', template: 'offer_letter' } } },
      { id: 'task-2', type: 'task', position: { x: 420, y: 460 }, data: { type: 'task', title: 'Notify Candidate of Rejection', description: 'Send a rejection notice', assignee: 'HR Team', dueDate: '', customFields: {} } },
      { id: 'end-1', type: 'end', position: { x: 100, y: 590 }, data: { type: 'end', endMessage: 'Onboarding Complete', summaryFlag: true } },
      { id: 'end-2', type: 'end', position: { x: 420, y: 590 }, data: { type: 'end', endMessage: 'Application Rejected', summaryFlag: false } },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e2', source: 'task-1', target: 'approval-1', type: 'smoothstep', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
      { id: 'e3', source: 'approval-1', sourceHandle: 'approved', target: 'auto-1', type: 'smoothstep', animated: true, label: '✓ Approved', labelStyle: { fill: '#10b981', fontWeight: 600, fontSize: 11 }, labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 }, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e4', source: 'approval-1', sourceHandle: 'rejected', target: 'task-2', type: 'smoothstep', animated: true, label: '✗ Rejected', labelStyle: { fill: '#ef4444', fontWeight: 600, fontSize: 11 }, labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 }, style: { stroke: '#ef4444', strokeWidth: 2 } },
      { id: 'e5', source: 'auto-1', target: 'end-1', type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
      { id: 'e6', source: 'task-2', target: 'end-2', type: 'smoothstep', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
    ],
  },
  {
    id: 'performance',
    name: 'Performance Review',
    description: 'Annual review cycle: self-assessment → manager review → HRBP sign-off → update HRIS.',
    badge: 'Review',
    badgeColor: '#6366f1',
    nodes: [
      { id: 'start-1', type: 'start', position: { x: 260, y: 40 }, data: { type: 'start', title: 'Review Cycle Begins', metadata: {} } },
      { id: 'task-1', type: 'task', position: { x: 260, y: 160 }, data: { type: 'task', title: 'Self Assessment', description: 'Employee completes self-assessment form', assignee: 'Employee', dueDate: '', customFields: {} } },
      { id: 'task-2', type: 'task', position: { x: 260, y: 290 }, data: { type: 'task', title: 'Manager Evaluation', description: 'Manager rates performance across KPIs', assignee: 'Manager', dueDate: '', customFields: {} } },
      { id: 'approval-1', type: 'approval', position: { x: 260, y: 420 }, data: { type: 'approval', title: 'HRBP Sign-off', approverRole: 'HRBP', autoApproveThreshold: 0 } },
      { id: 'auto-1', type: 'automatedStep', position: { x: 260, y: 580 }, data: { type: 'automatedStep', title: 'Update HRIS Record', actionId: 'update_hris', params: { employeeId: '{{employee.id}}', field: 'performance_rating' } } },
      { id: 'end-1', type: 'end', position: { x: 260, y: 710 }, data: { type: 'end', endMessage: 'Review Cycle Complete', summaryFlag: true } },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'task-1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e2', source: 'task-1', target: 'task-2', type: 'smoothstep', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
      { id: 'e3', source: 'task-2', target: 'approval-1', type: 'smoothstep', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
      { id: 'e4', source: 'approval-1', sourceHandle: 'approved', target: 'auto-1', type: 'smoothstep', animated: true, label: '✓ Approved', labelStyle: { fill: '#10b981', fontWeight: 600, fontSize: 11 }, labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 }, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e5', source: 'auto-1', target: 'end-1', type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
    ],
  },
  {
    id: 'offboarding',
    name: 'Employee Offboarding',
    description: 'Resignation acceptance → access revocation → exit interview → final payroll update.',
    badge: 'Exit',
    badgeColor: '#f59e0b',
    nodes: [
      { id: 'start-1', type: 'start', position: { x: 260, y: 40 }, data: { type: 'start', title: 'Resignation Received', metadata: {} } },
      { id: 'approval-1', type: 'approval', position: { x: 260, y: 160 }, data: { type: 'approval', title: 'Director Acceptance', approverRole: 'Director', autoApproveThreshold: 0 } },
      { id: 'auto-1', type: 'automatedStep', position: { x: 100, y: 320 }, data: { type: 'automatedStep', title: 'Revoke System Access', actionId: 'send_slack', params: { channel: '#it-ops', message: 'Revoke access for {{employee.name}}' } } },
      { id: 'task-1', type: 'task', position: { x: 420, y: 320 }, data: { type: 'task', title: 'Exit Interview', description: 'HR conducts exit interview', assignee: 'HRBP', dueDate: '', customFields: {} } },
      { id: 'auto-2', type: 'automatedStep', position: { x: 260, y: 460 }, data: { type: 'automatedStep', title: 'Update Payroll', actionId: 'update_hris', params: { employeeId: '{{employee.id}}', field: 'status', value: 'terminated' } } },
      { id: 'end-1', type: 'end', position: { x: 260, y: 590 }, data: { type: 'end', endMessage: 'Offboarding Complete', summaryFlag: true } },
    ],
    edges: [
      { id: 'e1', source: 'start-1', target: 'approval-1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e2', source: 'approval-1', sourceHandle: 'approved', target: 'auto-1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e3', source: 'approval-1', sourceHandle: 'approved', target: 'task-1', type: 'smoothstep', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
      { id: 'e4', source: 'auto-1', target: 'auto-2', type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
      { id: 'e5', source: 'task-1', target: 'auto-2', type: 'smoothstep', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
      { id: 'e6', source: 'auto-2', target: 'end-1', type: 'smoothstep', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
    ],
  },
];

interface TemplatesPanelProps {
  onClose: () => void;
}

export const TemplatesPanel: React.FC<TemplatesPanelProps> = ({ onClose }) => {
  const { setNodes, setEdges, pushHistory } = useWorkflowStore();
  const [loaded, setLoaded] = useState<string | null>(null);

  const handleLoad = (template: Template) => {
    pushHistory();
    setNodes(template.nodes);
    setEdges(template.edges);
    setLoaded(template.id);
    setTimeout(onClose, 600);
  };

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
          width: 340,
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
            <FileText className="w-4 h-4" style={{ color: '#6366f1' }} />
            <h2 className="text-sm font-bold" style={{ color: '#0f172a' }}>
              Workflow Templates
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

        <p className="px-5 py-3 text-xs" style={{ color: '#94a3b8', borderBottom: '1px solid #f1f5f9' }}>
          Click <span style={{ color: '#6366f1', fontWeight: 600 }}>Load Template</span> to replace the current canvas with a pre-built workflow.
        </p>

        {/* Template list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
          {TEMPLATES.map((t) => (
            <div
              key={t.id}
              className="rounded-xl p-4 flex flex-col gap-3"
              style={{
                background: '#fafafa',
                border: '1.5px solid #e2e8f0',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{
                        background: `${t.badgeColor}18`,
                        color: t.badgeColor,
                      }}
                    >
                      {t.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold" style={{ color: '#0f172a' }}>
                    {t.name}
                  </h3>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: '#64748b' }}>
                    {t.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px]" style={{ color: '#94a3b8' }}>
                <span>{t.nodes.length} nodes</span>
                <span>·</span>
                <span>{t.edges.length} connections</span>
              </div>

              <button
                onClick={() => handleLoad(t)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: loaded === t.id ? '#ecfdf5' : '#eef2ff',
                  color: loaded === t.id ? '#10b981' : '#6366f1',
                  border: `1.5px solid ${loaded === t.id ? '#a7f3d0' : '#c7d2fe'}`,
                }}
                onMouseEnter={(e) => {
                  if (loaded !== t.id) {
                    e.currentTarget.style.background = '#6366f1';
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.borderColor = '#6366f1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (loaded !== t.id) {
                    e.currentTarget.style.background = '#eef2ff';
                    e.currentTarget.style.color = '#6366f1';
                    e.currentTarget.style.borderColor = '#c7d2fe';
                  }
                }}
              >
                {loaded === t.id ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Loaded!</span>
                  </>
                ) : (
                  <>
                    <ChevronRight className="w-3.5 h-3.5" />
                    <span>Load Template</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
