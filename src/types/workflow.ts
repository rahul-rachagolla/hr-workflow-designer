export type NodeType = 'start' | 'task' | 'approval' | 'automatedStep' | 'end';

export interface StartNodeData extends Record<string, unknown> {
  type: 'start';
  title: string;
  metadata: Record<string, string>;
}

export interface TaskNodeData extends Record<string, unknown> {
  type: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: Record<string, string>;
}

export interface ApprovalNodeData extends Record<string, unknown> {
  type: 'approval';
  title: string;
  approverRole: 'Manager' | 'HRBP' | 'Director';
  autoApproveThreshold: number;
}

export interface AutomatedStepNodeData extends Record<string, unknown> {
  type: 'automatedStep';
  title: string;
  actionId: string;
  params: Record<string, string>;
}

export interface EndNodeData extends Record<string, unknown> {
  type: 'end';
  endMessage: string;
  summaryFlag: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData;

export interface AutomationDefinition {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationLog {
  step: string;
  status: 'success' | 'warning' | 'error';
  message: string;
}

export interface SimulationResult {
  success: boolean;
  logs: SimulationLog[];
  errors: string[];
}
