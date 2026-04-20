import { type Node, type Edge } from '@xyflow/react';
import type { WorkflowNodeData, AutomationDefinition, SimulationResult, SimulationLog } from '../types/workflow';

// No fetch, no HTTP. Pure synchronous functions.
export function getAutomations(): AutomationDefinition[] {
  return [
    { id: 'send_email', label: 'Send Email', params: ['to', 'subject'] },
    { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
    { id: 'notify_slack', label: 'Slack Notification', params: ['channel', 'message'] },
    { id: 'update_hris', label: 'Update HRIS Record', params: ['employeeId', 'field', 'value'] },
  ];
}

function hasCycle(nodes: Node<WorkflowNodeData>[], edges: Edge[]): boolean {
  const visited = new Set<string>();
  const recStack = new Set<string>();
  const adjList = new Map<string, string[]>();

  nodes.forEach(node => adjList.set(node.id, []));
  edges.forEach(edge => {
    if (adjList.has(edge.source)) {
      adjList.get(edge.source)!.push(edge.target);
    }
  });

  function dfs(nodeId: string): boolean {
    if (recStack.has(nodeId)) return true;
    if (visited.has(nodeId)) return false;

    visited.add(nodeId);
    recStack.add(nodeId);

    const neighbors = adjList.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (dfs(neighbor)) return true;
    }

    recStack.delete(nodeId);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (dfs(node.id)) return true;
    }
  }

  return false;
}

/** Safely get the display title for any node data type */
function getNodeTitle(data: WorkflowNodeData): string {
  if (data.type === 'end') return data.endMessage || 'End';
  return data.title || 'Untitled';
}

export function simulateWorkflow(nodes: Node<WorkflowNodeData>[], edges: Edge[]): SimulationResult {
  const logs: SimulationLog[] = [];
  const errors: string[] = [];

  // 1. Check exactly one start node
  const startNodes = nodes.filter(n => n.data.type === 'start');
  if (startNodes.length === 0) errors.push('Missing Start node. Add a Start node to begin the workflow.');
  if (startNodes.length > 1) errors.push('Multiple Start nodes found. Only one Start node is allowed.');

  // 2. At least one end node required (multiple are fine — branching workflows end on separate paths)
  const endNodes = nodes.filter(n => n.data.type === 'end');
  if (endNodes.length === 0) errors.push('Missing End node. Add at least one End node to terminate the workflow.');

  // 3. End nodes must not have outgoing connections
  endNodes.forEach(endNode => {
    const hasOutgoing = edges.some(e => e.source === endNode.id);
    if (hasOutgoing) {
      errors.push(`End node "${endNode.data.endMessage || 'End'}" has outgoing connections — End nodes cannot connect to other nodes.`);
    }
  });

  // 4. Start node must not have incoming connections
  startNodes.forEach(startNode => {
    const hasIncoming = edges.some(e => e.target === startNode.id);
    if (hasIncoming) {
      errors.push(`Start node "${startNode.data.title || 'Start'}" has incoming connections — Start nodes cannot receive connections.`);
    }
  });

  // 5. Check disconnected nodes (only when there are enough nodes/edges to matter)
  if (nodes.length > 1) {
    const connectedNodeIds = new Set<string>();
    edges.forEach(e => {
      connectedNodeIds.add(e.source);
      connectedNodeIds.add(e.target);
    });
    nodes.forEach(n => {
      if (!connectedNodeIds.has(n.id)) {
        errors.push(`Node "${getNodeTitle(n.data)}" is disconnected — connect it to the workflow.`);
      }
    });
  }

  // 6. Detect cycle using DFS
  if (hasCycle(nodes, edges)) {
    errors.push('Workflow contains a cycle, which is not supported.');
  }

  if (errors.length > 0) {
    return { success: false, logs, errors };
  }


  // 5. Topological sort (BFS) from Start node and step-by-step logs
  const inDegree = new Map<string, number>();
  const adjList = new Map<string, string[]>();

  nodes.forEach(n => {
    inDegree.set(n.id, 0);
    adjList.set(n.id, []);
  });

  edges.forEach(e => {
    const neighbors = adjList.get(e.source);
    if (neighbors) neighbors.push(e.target);
    inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
  });

  let stepCounter = 1;
  const processed = new Set<string>();

  let currentNodes = nodes.filter(n => inDegree.get(n.id) === 0);

  while (currentNodes.length > 0) {
    const nextBatch: Node<WorkflowNodeData>[] = [];
    currentNodes.forEach(node => {
      processed.add(node.id);

      const typeStr = node.data.type.charAt(0).toUpperCase() + node.data.type.slice(1);
      logs.push({
        step: `Step ${stepCounter++}: ${typeStr} Node`,
        status: 'success',
        message: `Executed "${getNodeTitle(node.data)}"`,
      });

      const neighbors = adjList.get(node.id) || [];
      neighbors.forEach(neighborId => {
        const currentInDegree = inDegree.get(neighborId)! - 1;
        inDegree.set(neighborId, currentInDegree);
        if (currentInDegree === 0) {
          const neighborNode = nodes.find(n => n.id === neighborId);
          if (neighborNode) nextBatch.push(neighborNode);
        }
      });
    });
    currentNodes = nextBatch;
  }

  // Final reachability check
  if (processed.size !== nodes.length) {
    errors.push('Some nodes are unreachable from the Start node.');
    return { success: false, logs, errors };
  }

  return { success: true, logs, errors };
}
