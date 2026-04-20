# HR Workflow Designer

A production-style, drag-and-drop workflow builder for HR teams to visually design and simulate internal workflows such as onboarding, leave approvals, and document verification.

---

## Screenshots

### Workflow Canvas with Node Configuration Panel
![Canvas](./screenshots/canvas.png)

### Simulation & Validation Logs
![Simulation](./screenshots/simulation.png)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript + Vite |
| Canvas | @xyflow/react (React Flow) |
| State Management | Zustand |
| Forms & Validation | React Hook Form + Zod |
| Styling | Tailwind CSS v4 |
| Mock API | In-memory pure functions |
| Icons | Lucide React |

---

## How to Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

---

## Architecture

```
src/
  api/
    mockApi.ts                  ← In-memory mock API (getAutomations, simulateWorkflow)
  components/
    canvas/
      WorkflowCanvas.tsx        ← React Flow canvas, drag-drop, edge management
      NodePalette.tsx           ← Left sidebar with draggable node type cards
    nodes/
      StartNode.tsx
      TaskNode.tsx
      ApprovalNode.tsx
      AutomatedStepNode.tsx
      EndNode.tsx
      nodeTypes.ts              ← React Flow nodeTypes registry
    forms/
      NodeConfigPanel.tsx       ← Renders correct form based on selected node type
      StartNodeForm.tsx
      TaskNodeForm.tsx
      ApprovalNodeForm.tsx
      AutomatedStepForm.tsx
      EndNodeForm.tsx
      KeyValueEditor.tsx        ← Reusable key-value pair editor component
    sandbox/
      SimulationPanel.tsx       ← Workflow serialization + simulation output
    layout/
      Header.tsx                ← Top bar: workflow name, export/import, controls
      HistoryPanel.tsx          ← Workflow action history view
      SettingsPanel.tsx         ← App-level settings panel
      TemplatesPanel.tsx        ← Pre-built workflow template starters
  store/
    workflowStore.ts            ← Zustand store: nodes, edges, selection, simulation state
  types/
    workflow.ts                 ← All TypeScript interfaces and union types
  App.tsx
  main.tsx
```

---

## Features

### Canvas
- Drag node types from left sidebar onto the canvas
- Connect nodes with smooth curved edges
- Click any node to open its config form in the right panel
- Delete nodes/edges with Delete or Backspace key
- MiniMap and zoom controls
- Dot-grid canvas background

### Node Types

| Node | Color | Purpose |
|---|---|---|
| Start | Green | Workflow entry point |
| Task | Blue | Human task (collect docs, fill form) |
| Approval | Orange | Manager / HR approval step |
| Automated Step | Purple | System action (send email, generate doc) |
| End | Red | Workflow completion |

### Node Configuration Forms
- Auto-saves on every keystroke using `useWatch()` — no Save button needed
- Fully typed with Zod schemas per node type
- Automated Step form renders dynamic param inputs based on selected action
- Reusable KeyValueEditor for metadata and custom fields

### Mock API

**`getAutomations()`** returns mock automation definitions:
```json
[
  { "id": "send_email", "label": "Send Email", "params": ["to", "subject"] },
  { "id": "generate_doc", "label": "Generate Document", "params": ["template", "recipient"] },
  { "id": "notify_slack", "label": "Slack Notification", "params": ["channel", "message"] }
]
```

**`simulateWorkflow(nodes, edges)`** validates and simulates the graph:
- Checks exactly one Start node and one End node exist
- Detects disconnected (orphan) nodes
- Detects cycles using DFS
- Returns step-by-step execution log with status per node

### Simulation Panel
- Serializes the full workflow graph
- Displays color-coded execution timeline (✓ success / ⚠ warning / ✗ error)
- Shows validation errors clearly

### Export / Import
- Export workflow as `workflow.json`
- Import a previously saved workflow back into the canvas

---

## Design Decisions

**1. In-memory mock API over MSW**
Pure functions in `mockApi.ts` are simpler and more portable than MSW. No service worker setup, no config — easier to run and review.

**2. Auto-save with `useWatch()`**
Every form change immediately updates the Zustand store. This creates a live editing feel without a Save button, similar to Figma or Notion.

**3. Discriminated union for `WorkflowNodeData`**
Using `type: 'start' | 'task' | ...` lets TypeScript narrow types automatically in every conditional block. Adding a new node type is safe and predictable.

**4. Canvas logic separated from node logic**
`WorkflowCanvas.tsx` only handles React Flow wiring. Each node's rendering is isolated in its own file. Adding a new node type never requires touching the canvas.

**5. Zustand over Context + Reducer**
Zustand gives the simplicity of Context without reducer boilerplate, and avoids unnecessary re-renders during frequent updates like node moves and form edits.

---

## What Was Built

- ✅ Drag-and-drop canvas with 5 custom node types
- ✅ Node configuration forms with auto-save and Zod validation
- ✅ Dynamic Automated Step form (params update based on selected action)
- ✅ In-memory mock API (getAutomations + simulateWorkflow)
- ✅ DFS cycle detection and graph validation
- ✅ Step-by-step simulation output panel
- ✅ Export / Import workflow as JSON
- ✅ MiniMap and zoom controls
- ✅ Workflow templates panel
- ✅ History panel
- ✅ Settings panel

## What Would Be Added With More Time

- ⬜ Undo / Redo — Zustand middleware for history stack
- ⬜ Visual validation markers — invalid nodes highlighted directly on canvas
- ⬜ Sub-workflows — nested workflow support
- ⬜ Real backend — Node.js + PostgreSQL for workflow persistence
- ⬜ Expanded test suite — Vitest + React Testing Library for all components

---

## Assumptions

- No real backend or auth needed — this is a prototype
- Workflow execution is simulated, not real
- `simulateWorkflow` uses simplified linear traversal; production would need a proper DAG execution engine
- Tailwind CSS v4 is used (config-less setup via `@tailwindcss/vite`)
