import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Header } from './components/layout/Header';
import { NodePalette } from './components/canvas/NodePalette';
import { WorkflowCanvas } from './components/canvas/WorkflowCanvas';
import { NodeConfigPanel } from './components/forms/NodeConfigPanel';
import { SimulationPanel } from './components/sandbox/SimulationPanel';

function App() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ background: 'var(--canvas-bg)' }}>
      <Header />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        <NodePalette />

        <ReactFlowProvider>
          <div className="flex flex-col flex-1 min-w-0 min-h-0">
            {/* Canvas takes all available space above the simulation panel */}
            <div className="flex flex-1 min-h-0 overflow-hidden">
              <WorkflowCanvas />
            </div>
            {/* Simulation panel sits inline at the bottom of the canvas column */}
            <SimulationPanel />
          </div>
        </ReactFlowProvider>

        <NodeConfigPanel />
      </div>
    </div>
  );
}

export default App;
