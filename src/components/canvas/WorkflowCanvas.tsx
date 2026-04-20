import React, { useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  MiniMap,
  useReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useWorkflowStore } from '../../store/workflowStore';
import { nodeTypes } from '../nodes/nodeTypes';
import type { NodeType } from '../../types/workflow';

// Edge color by source node type
export const EDGE_COLORS: Record<string, string> = {
  start: '#10b981',
  task: '#3b82f6',
  approval: '#f59e0b',
  automatedStep: '#8b5cf6',
  default: '#94a3b8',
};

export const WorkflowCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const {
    nodes,
    edges,
    onConnect,
    setNodes,
    setEdges,
    addNode,
    setSelectedNode,
    deleteNode,
    deleteEdge,
    undo,
    redo,
  } = useWorkflowStore();

  // Keyboard shortcuts: Ctrl+Z undo, Ctrl+Y / Ctrl+Shift+Z redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.ctrlKey && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        undo();
      } else if (e.ctrlKey && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNode(type, position);
    },
    [screenToFlowPosition, addNode],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) =>
        applyNodeChanges(changes, nds as Parameters<typeof applyNodeChanges>[1]) as typeof nds,
      );
    },
    [setNodes],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    [setEdges],
  );

  return (
    <div className="flex-1 min-h-0 relative canvas-dot-grid" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onNodeClick={(_, node) => setSelectedNode(node.id)}
        onPaneClick={() => setSelectedNode(null)}
        fitView
        style={{ background: 'transparent' }}
        deleteKeyCode={['Backspace', 'Delete']}
        onNodesDelete={(deleted) => {
          deleted.forEach((node) => deleteNode(node.id));
        }}
        onEdgesDelete={(deleted) => {
          deleted.forEach((edge) => deleteEdge(edge.id));
        }}
        defaultEdgeOptions={{
          type: 'smoothstep',
          animated: true,
          style: { stroke: EDGE_COLORS.default, strokeWidth: 2 },
        }}
        proOptions={{ hideAttribution: true }}
      >
        {/* No Background component — we use CSS dot grid on parent */}
        <Controls />
        <MiniMap
          position="bottom-left"
          nodeColor={(n) => {
            if (n.type === 'start') return '#10b981';
            if (n.type === 'task') return '#3b82f6';
            if (n.type === 'approval') return '#f59e0b';
            if (n.type === 'automatedStep') return '#8b5cf6';
            if (n.type === 'end') return '#ef4444';
            return '#64748b';
          }}
          nodeStrokeWidth={3}
          maskColor="rgb(15 23 42 / 0.4)"
          pannable
          zoomable
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 10,
            width: 140,
            height: 90,
          }}
        />
      </ReactFlow>

      {/* Keyboard shortcut hints */}
      <div
        className="absolute bottom-4 right-4 text-[10px] space-y-0.5 pointer-events-none select-none text-right"
        style={{ color: '#94a3b8' }}
      >
        <div>Ctrl+Z — Undo</div>
        <div>Ctrl+Y — Redo</div>
        <div>Del / ⌫ — Delete selected</div>
      </div>
    </div>
  );
};
