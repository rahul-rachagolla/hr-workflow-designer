import { create } from 'zustand';
import { addEdge, type Node, type Edge, type XYPosition, type Connection } from '@xyflow/react';
import type { WorkflowNodeData, NodeType, SimulationResult } from '../types/workflow';

interface HistoryEntry {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
}

interface WorkflowStore {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  simulationResult: SimulationResult | null;
  isSimulating: boolean;

  // Undo/Redo history
  past: HistoryEntry[];
  future: HistoryEntry[];

  setNodes: (nodes: Node<WorkflowNodeData>[] | ((nds: Node<WorkflowNodeData>[]) => Node<WorkflowNodeData>[])) => void;
  setEdges: (edges: Edge[] | ((eds: Edge[]) => Edge[])) => void;
  addNode: (type: NodeType, position: XYPosition) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  deleteEdge: (edgeId: string) => void;
  setSelectedNode: (nodeId: string | null) => void;
  setSimulationResult: (result: SimulationResult | null) => void;
  setIsSimulating: (isSimulating: boolean) => void;
  clearCanvas: () => void;
  onConnect: (connection: Connection) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
}

const createDefaultNodeData = (type: NodeType): WorkflowNodeData => {
  switch (type) {
    case 'start':
      return { type: 'start', title: 'Start', metadata: {} };
    case 'task':
      return { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: {} };
    case 'approval':
      return { type: 'approval', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 };
    case 'automatedStep':
      return { type: 'automatedStep', title: 'Automated Step', actionId: '', params: {} };
    case 'end':
      return { type: 'end', endMessage: 'Process Complete', summaryFlag: false };
  }
};

const MAX_HISTORY = 50;

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  simulationResult: null,
  isSimulating: false,
  past: [],
  future: [],

  pushHistory: () => set((state) => ({
    past: [...state.past, { nodes: state.nodes, edges: state.edges }].slice(-MAX_HISTORY),
    future: [],
  })),

  setNodes: (nodesOrUpdater) => set((state) => ({
    nodes: typeof nodesOrUpdater === 'function' ? nodesOrUpdater(state.nodes) : nodesOrUpdater
  })),

  setEdges: (edgesOrUpdater) => set((state) => ({
    edges: typeof edgesOrUpdater === 'function' ? edgesOrUpdater(state.edges) : edgesOrUpdater
  })),

  addNode: (type, position) => {
    get().pushHistory();
    set((state) => {
      const newNode: Node<WorkflowNodeData> = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: createDefaultNodeData(type),
      };
      return { nodes: [...state.nodes, newNode] };
    });
  },

  updateNodeData: (nodeId, data) => set((state) => ({
    nodes: state.nodes.map(n =>
      n.id === nodeId
        ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData }
        : n
    )
  })),


  deleteNode: (nodeId) => {
    get().pushHistory();
    set((state) => ({
      nodes: state.nodes.filter(n => n.id !== nodeId),
      edges: state.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    }));
  },

  deleteEdge: (edgeId) => {
    get().pushHistory();
    set((state) => ({
      edges: state.edges.filter(e => e.id !== edgeId)
    }));
  },

  setSelectedNode: (nodeId) => set({ selectedNodeId: nodeId }),

  setSimulationResult: (result) => set({ simulationResult: result }),

  setIsSimulating: (isSimulating) => set({ isSimulating }),

  clearCanvas: () => {
    get().pushHistory();
    set({ nodes: [], edges: [], selectedNodeId: null, simulationResult: null });
  },

  onConnect: (connection) => {
    get().pushHistory();
    const isApproved = connection.sourceHandle === 'approved';
    const isRejected = connection.sourceHandle === 'rejected';

    // Determine edge color by source node type
    const EDGE_COLORS: Record<string, string> = {
      start: '#10b981',
      task: '#3b82f6',
      approval: '#f59e0b',
      automatedStep: '#8b5cf6',
    };
    const sourceNode = get().nodes.find((n) => n.id === connection.source);
    const sourceType = sourceNode?.type ?? 'default';
    const baseColor = EDGE_COLORS[sourceType] ?? '#94a3b8';
    const edgeColor = isApproved ? '#10b981' : isRejected ? '#ef4444' : baseColor;

    set((state) => ({
      edges: addEdge(
        {
          ...connection,
          type: 'smoothstep',
          label: isApproved ? '✓ Approved' : isRejected ? '✗ Rejected' : undefined,
          labelStyle: {
            fill: edgeColor,
            fontWeight: 600,
            fontSize: 11,
          },
          labelBgStyle: { fill: '#ffffff', fillOpacity: 0.9 },
          style: {
            stroke: edgeColor,
            strokeWidth: 2,
          },
          animated: true,
        },
        state.edges
      ),
    }));
  },

  undo: () => set((state) => {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    return {
      past: state.past.slice(0, -1),
      future: [{ nodes: state.nodes, edges: state.edges }, ...state.future].slice(0, MAX_HISTORY),
      nodes: previous.nodes,
      edges: previous.edges,
      selectedNodeId: null,
    };
  }),

  redo: () => set((state) => {
    if (state.future.length === 0) return state;
    const next = state.future[0];
    return {
      future: state.future.slice(1),
      past: [...state.past, { nodes: state.nodes, edges: state.edges }].slice(-MAX_HISTORY),
      nodes: next.nodes,
      edges: next.edges,
      selectedNodeId: null,
    };
  }),
}));
