import { useState, useCallback, useRef, useEffect } from "react";

// ─── Colour tokens ────────────────────────────────────────────────────────────
const C = {
  bg: "#0d0f14",
  surface: "#13161e",
  surfaceHover: "#1a1e2a",
  border: "#232736",
  borderHover: "#343a52",
  accent: "#4f7cff",
  accentDim: "#4f7cff22",
  green: "#22d3a4",
  greenDim: "#22d3a422",
  amber: "#f5a623",
  amberDim: "#f5a62322",
  red: "#f25c5c",
  redDim: "#f25c5c22",
  purple: "#a78bfa",
  purpleDim: "#a78bfa22",
  text: "#e8eaf0",
  textMuted: "#6b7280",
  textDim: "#3a3f52",
};

// ─── Prebuilt agents ──────────────────────────────────────────────────────────
const PREBUILT_AGENTS = [
  {
    id:"a1",
    name:"TAA Agent",
    tag:"TAA · Agent 01",
    color:C.accent,
    icon:"🔍",
    desc:"User Story, Test Case and Defect Governance Assessment.",
    model:"TAA",
    category:"SmartQEdge"
  },

  {
    id:"a2",
    name:"Client Landscape Profiler",
    tag:"CLP · Agent 02",
    color:C.green,
    icon:"🏢",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  },

  {
    id:"a3",
    name:"Business Impact Analyzer",
    tag:"BIA · Agent 03",
    color:C.amber,
    icon:"📊",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  },

  {
    id:"a4",
    name:"QA SWOT Analyzer",
    tag:"SWOT · Agent 04",
    color:C.purple,
    icon:"🎯",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  },

  {
    id:"a5",
    name:"Risk Coverage Analyzer",
    tag:"RCA · Agent 05",
    color:C.red,
    icon:"⚠️",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  },

  {
    id:"a6",
    name:"Transformation Roadmap Generator",
    tag:"TRG · Agent 06",
    color:C.accent,
    icon:"🗺️",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  },

  {
    id:"a7",
    name:"Executive Reporting Agent",
    tag:"ERA · Agent 07",
    color:C.green,
    icon:"📄",
    desc:"Placeholder Agent - Future SmartQEdge capability.",
    model:"placeholder",
    category:"SmartQEdge"
  }
];

// ─── Prebuilt workflows ───────────────────────────────────────────────────────
const PREBUILT_WORKFLOWS = [
  {
    id:"w1",
    name:"SmartQEdge Assessment",
    icon:"🏥",
    desc:"End-to-end SmartQEdge assessment workflow.",
    nodeCount:6,
    color:C.accent
  }
];

// ─── Node type definitions ────────────────────────────────────────────────────
const NODE_TYPES = [
  { type:"trigger",   label:"Trigger",   color:C.green,  icon:"▶", desc:"Starts the workflow" },
  { type:"agent",     label:"Agent",     color:C.accent, icon:"🤖", desc:"Run an AI agent" },
  { type:"workflow",  label:"Workflow",  color:C.purple, icon:"⚡", desc:"Embed a sub-workflow" },
  { type:"router",    label:"Router",    color:C.amber,  icon:"⑂", desc:"Conditional branching" },
  { type:"transform", label:"Transform", color:C.red,    icon:"⇄", desc:"Reshape data" },
  { type:"output",    label:"Output",    color:C.green,  icon:"✓", desc:"Workflow endpoint" },
];

// ─── Initial canvas nodes ─────────────────────────────────────────────────────
const INITIAL_NODES = [
  { id:"n1", type:"trigger",  x:80,   y:180, label:"Manual Trigger",    color:C.green,  icon:"▶", status:"idle",    agentId:null },
  { id:"n2", type:"agent",    x:280,  y:80,  label:"TAA Agent",color:C.accent, icon:"🤖", status:"done",  agentId:"a1" },
  { id:"n3", type:"agent",    x:280,  y:280, label:"Client Landscape Profiler",  color:C.green,  icon:"🤖", status:"idle", agentId:"a2" },
  { id:"n4", type:"router",   x:520,  y:180, label:"SmartQEdge Router",       color:C.amber,  icon:"⑂", status:"idle",   agentId:null },
  { id:"n5", type:"agent",    x:720,  y:80,  label:"Business Impact Analyzer",   color:C.amber,  icon:"🤖", status:"idle",   agentId:"a3" },
  { id:"n6", type:"agent",    x:720,  y:280, label:"QA SWOT Analyzer",color:C.purple,icon:"🤖", status:"idle",  agentId:"a4" },
  { id:"n7", type:"agent",    x:940,  y:180, label:"Executive Reporting Agent",  color:C.green,  icon:"🤖", status:"idle",   agentId:"a7" },
  { id:"n8", type:"output",   x:1140, y:180, label:"SmartQEdge Report",  color:C.green,  icon:"✓", status:"idle",   agentId:null },
];

const INITIAL_EDGES = [
  { id:"e1", from:"n1", to:"n2" },
  { id:"e2", from:"n1", to:"n3" },
  { id:"e3", from:"n2", to:"n4" },
  { id:"e4", from:"n3", to:"n4" },
  { id:"e5", from:"n4", to:"n5" },
  { id:"e6", from:"n4", to:"n6" },
  { id:"e7", from:"n5", to:"n7" },
  { id:"e8", from:"n6", to:"n7" },
  { id:"e9", from:"n7", to:"n8" },
];

const LOG_ENTRIES = [
  {
    time:"09:41:02",
    node:"TAA Agent",
    status:"done",
    msg:"Completed User Story, Test Case and Defect Governance Assessment"
  },

  {
    time:"09:41:18",
    node:"Client Landscape Profiler",
    status:"running",
    msg:"Profiling client landscape and QA ecosystem"
  },

  {
    time:"09:40:51",
    node:"Manual Trigger",
    status:"done",
    msg:"Workflow started by user"
  },
];

// ─── Tiny ID generator ────────────────────────────────────────────────────────
let _id = 100;
const uid = () => `n${++_id}`;
const eid = () => `e${++_id}`;

// ─── Canvas SVG arrows ────────────────────────────────────────────────────────
function Arrows({ nodes, edges, connecting, mousePos }) {
  const getCenter = (n) => ({ x: n.x + 90, y: n.y + 36 });
  return (
    <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none", overflow:"visible" }}>
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={C.borderHover} />
        </marker>
        <marker id="arrowhead-active" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={C.accent} />
        </marker>
      </defs>
      {edges.map(e => {
        const from = nodes.find(n => n.id === e.from);
        const to   = nodes.find(n => n.id === e.to);
        if (!from || !to) return null;
        const f = getCenter(from), t = getCenter(to);
        const dx = t.x - f.x, cx = f.x + dx * 0.5;
        const path = `M${f.x},${f.y} C${cx},${f.y} ${cx},${t.y} ${t.x},${t.y}`;
        return (
          <path key={e.id} d={path} fill="none" stroke={C.borderHover}
            strokeWidth="1.5" markerEnd="url(#arrowhead)" />
        );
      })}
      {connecting && mousePos && (() => {
        const from = nodes.find(n => n.id === connecting);
        if (!from) return null;
        const f = getCenter(from);
        const dx = mousePos.x - f.x, cx = f.x + dx * 0.5;
        return <path d={`M${f.x},${f.y} C${cx},${f.y} ${cx},${mousePos.y} ${mousePos.x},${mousePos.y}`}
          fill="none" stroke={C.accent} strokeWidth="1.5" strokeDasharray="6 3" markerEnd="url(#arrowhead-active)" />;
      })()}
    </svg>
  );
}

// ─── Single canvas node ───────────────────────────────────────────────────────
function CanvasNode({ node, selected, onSelect, onStartConnect, onEndConnect, onDragStart, connecting }) {
  const statusColor = node.status==="done" ? C.green : node.status==="running" ? C.amber : C.textMuted;
  const statusLabel = node.status==="done" ? "Done" : node.status==="running" ? "Running" : "Idle";
  return (
    <div
      onMouseDown={(e) => { e.stopPropagation(); onDragStart(e, node.id); onSelect(node.id); }}
      onMouseUp={() => connecting && connecting !== node.id && onEndConnect(node.id)}
      style={{
        position:"absolute", left:node.x, top:node.y,
        width:180, background:selected ? "#1e2235" : C.surface,
        border:`1.5px solid ${selected ? node.color : C.border}`,
        borderRadius:10, cursor:"grab", userSelect:"none",
        transition:"border-color .15s, box-shadow .15s",
        boxShadow: selected ? `0 0 0 3px ${node.color}28` : "none",
      }}
    >
      <div style={{ padding:"8px 10px 6px", borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
          <span style={{ fontSize:14 }}>{node.icon}</span>
          <span style={{ fontSize:11, fontWeight:600, color:node.color, letterSpacing:.5 }}>
            {NODE_TYPES.find(t=>t.type===node.type)?.label.toUpperCase() || "NODE"}
          </span>
        </div>
        <div style={{ fontSize:12, fontWeight:500, color:C.text, lineHeight:1.3 }}>{node.label}</div>
      </div>
      <div style={{ padding:"6px 10px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background:statusColor, display:"block",
            animation: node.status==="running" ? "pulse 1.2s infinite" : "none" }} />
          <span style={{ fontSize:10, color:statusColor }}>{statusLabel}</span>
        </div>
        <button
          onMouseDown={(e) => { e.stopPropagation(); onStartConnect(node.id); }}
          style={{ width:18, height:18, borderRadius:"50%", background:node.color+"33",
            border:`1.5px solid ${node.color}`, color:node.color, fontSize:10,
            cursor:"crosshair", display:"flex", alignItems:"center", justifyContent:"center",
            fontWeight:700, lineHeight:1 }}
          title="Connect to another node"
        >+</button>
      </div>
    </div>
  );
}

// ─── Property panel ───────────────────────────────────────────────────────────
function PropertyPanel({ node, agents, onUpdate, onDelete, onClose }) {
  const agent = agents.find(a => a.id === node.agentId);
  const [prompt, setPrompt] = useState("You are a specialist QA analyst. Analyse the provided test artefacts and return a structured quality report.");
  const [model, setModel] = useState(agent?.model || "claude-sonnet-4-6");
  const [timeout, setTimeout_] = useState(30);
  const [retries, setRetries] = useState(2);

  return (
    <div style={{ width:300, background:C.surface, borderLeft:`1px solid ${C.border}`,
      display:"flex", flexDirection:"column", overflow:"hidden", flexShrink:0 }}>
      <div style={{ padding:"14px 16px 10px", borderBottom:`1px solid ${C.border}`,
        display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:10, color:C.textMuted, letterSpacing:.5, marginBottom:2 }}>NODE PROPERTIES</div>
          <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{node.label}</div>
        </div>
        <button onClick={onClose} style={{ background:"none", border:"none", color:C.textMuted,
          cursor:"pointer", fontSize:16, padding:"2px 4px" }}>✕</button>
      </div>
      <div style={{ flex:1, overflowY:"auto", padding:16 }}>
        <Field label="Node label">
          <input defaultValue={node.label} style={inputStyle}
            onChange={e => onUpdate(node.id, { label: e.target.value })} />
        </Field>
        <Field label="Node type">
          <div style={{ ...inputStyle, color:node.color, fontWeight:500 }}>
            {NODE_TYPES.find(t=>t.type===node.type)?.label || node.type}
          </div>
        </Field>
        {node.type === "agent" && (
          <>
            <Field label="Assigned agent">
              <select value={node.agentId || ""} style={inputStyle}
                onChange={e => onUpdate(node.id, { agentId: e.target.value })}>
                <option value="">— select agent —</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </Field>
            <Field label="Model">
              <select value={model} onChange={e => setModel(e.target.value)} style={inputStyle}>
                <option value="claude-sonnet-4-6">claude-sonnet-4-6</option>
                <option value="claude-haiku-4-5">claude-haiku-4-5</option>
                <option value="claude-opus-4-6">claude-opus-4-6</option>
              </select>
            </Field>
            <Field label="System prompt">
              <textarea value={prompt} onChange={e => setPrompt(e.target.value)}
                rows={5} style={{ ...inputStyle, resize:"vertical", fontFamily:"monospace", fontSize:11 }} />
            </Field>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
              <Field label="Timeout (s)">
                <input type="number" value={timeout} min={5} max={300} style={inputStyle}
                  onChange={e => setTimeout_(+e.target.value)} />
              </Field>
              <Field label="Retries">
                <input type="number" value={retries} min={0} max={5} style={inputStyle}
                  onChange={e => setRetries(+e.target.value)} />
              </Field>
            </div>
          </>
        )}
        {node.type === "router" && (
          <Field label="Condition">
            <textarea defaultValue={'if output.riskScore >= 70:\n  → High Risk branch\nelse:\n  → Standard branch'}
              rows={4} style={{ ...inputStyle, resize:"vertical", fontFamily:"monospace", fontSize:11 }} />
          </Field>
        )}
        {node.type === "trigger" && (
          <Field label="Trigger type">
            <select style={inputStyle} defaultValue="manual">
              <option value="manual">Manual</option>
              <option value="webhook">Webhook</option>
              <option value="schedule">Schedule (cron)</option>
              <option value="event">Event-based</option>
            </select>
          </Field>
        )}
        <div style={{ marginTop:8, padding:"10px 12px", background:C.bg,
          borderRadius:8, border:`1px solid ${C.border}` }}>
          <div style={{ fontSize:10, color:C.textMuted, marginBottom:6 }}>INPUT SCHEMA</div>
          <code style={{ fontSize:10, color:C.green, display:"block", lineHeight:1.6 }}>
            {`{\n  "artefacts": "string[]",\n  "moduleId": "string"\n}`}
          </code>
        </div>
        <div style={{ marginTop:8, padding:"10px 12px", background:C.bg,
          borderRadius:8, border:`1px solid ${C.border}` }}>
          <div style={{ fontSize:10, color:C.textMuted, marginBottom:6 }}>OUTPUT SCHEMA</div>
          <code style={{ fontSize:10, color:C.accent, display:"block", lineHeight:1.6 }}>
            {`{\n  "score": "number",\n  "findings": "Finding[]",\n  "status": "string"\n}`}
          </code>
        </div>
      </div>
      <div style={{ padding:"10px 16px", borderTop:`1px solid ${C.border}`, display:"flex", gap:8 }}>
        <button style={{ ...btnStyle, background:C.accent+"22", color:C.accent, flex:1 }}>Save</button>
        <button onClick={() => onDelete(node.id)}
          style={{ ...btnStyle, background:C.red+"22", color:C.red }}>Delete</button>
      </div>
    </div>
  );
}

// ─── Create Agent modal ───────────────────────────────────────────────────────
function CreateAgentModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [model, setModel] = useState("claude-sonnet-4-6");
  const [category, setCategory] = useState("QA");
  const [prompt, setPrompt] = useState("");
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.65)", display:"flex",
      alignItems:"center", justifyContent:"center", zIndex:1000 }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:12,
        width:520, maxHeight:"80vh", overflow:"auto" }}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.border}`,
          display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:14, fontWeight:600, color:C.text }}>Create new agent</span>
          <button onClick={onClose} style={{ background:"none", border:"none", color:C.textMuted, cursor:"pointer", fontSize:16 }}>✕</button>
        </div>
        <div style={{ padding:20 }}>
          <Field label="Agent name"><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Regression Analyser" style={inputStyle} /></Field>
          <Field label="Description"><textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={2} placeholder="What does this agent do?" style={{ ...inputStyle, resize:"vertical" }} /></Field>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Field label="Model">
              <select value={model} onChange={e=>setModel(e.target.value)} style={inputStyle}>
                <option value="claude-sonnet-4-6">claude-sonnet-4-6</option>
                <option value="claude-haiku-4-5">claude-haiku-4-5</option>
                <option value="claude-opus-4-6">claude-opus-4-6</option>
              </select>
            </Field>
            <Field label="Category">
              <select value={category} onChange={e=>setCategory(e.target.value)} style={inputStyle}>
                <option>QA</option><option>Reporting</option><option>Risk</option><option>Custom</option>
              </select>
            </Field>
          </div>
          <Field label="System prompt">
            <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={6}
              placeholder="You are a specialist AI agent. Your role is to…"
              style={{ ...inputStyle, resize:"vertical", fontFamily:"monospace", fontSize:11 }} />
          </Field>
        </div>
        <div style={{ padding:"12px 20px", borderTop:`1px solid ${C.border}`, display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button onClick={onClose} style={{ ...btnStyle, color:C.textMuted }}>Cancel</button>
          <button onClick={() => { if(name) onSave({ id:`a${Date.now()}`, name, desc, model, category, color:C.accent, icon:"🤖", tag:`Custom · ${category}` }); }}
            style={{ ...btnStyle, background:C.accent, color:"#fff", border:"none" }}>Create agent</button>
        </div>
      </div>
    </div>
  );
}

// ─── Shared small components ──────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ fontSize:10, color:C.textMuted, letterSpacing:.5, marginBottom:5 }}>{label.toUpperCase()}</div>
      {children}
    </div>
  );
}

const inputStyle = {
  width:"100%", background:C.bg, border:`1px solid ${C.border}`, borderRadius:6,
  color:C.text, fontSize:12, padding:"7px 10px", outline:"none", boxSizing:"border-box",
};
const btnStyle = {
  padding:"7px 14px", borderRadius:6, border:`1px solid ${C.border}`,
  background:"none", color:C.text, cursor:"pointer", fontSize:12, fontWeight:500,
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("canvas"); // canvas | agents | workflows
  const [nodes, setNodes] = useState(INITIAL_NODES);
  const [edges, setEdges] = useState(INITIAL_EDGES);
  const [agents, setAgents] = useState(PREBUILT_AGENTS);
  const [selectedNode, setSelectedNode] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x:0, y:0 });
  const [connecting, setConnecting] = useState(null);
  const [mousePos, setMousePos] = useState(null);
  const [showLog, setShowLog] = useState(true);
  const [workflowName, setWorkflowName] = useState("SmartQEdge AI Agent Orchestration Platform");
  const [showCreateAgent, setShowCreateAgent] = useState(false);
  const [showCreateWorkflow, setShowCreateWorkflow] = useState(false);
  const [sideTab, setSideTab] = useState("agents"); // agents | workflows | nodes
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState(LOG_ENTRIES);
  const canvasRef = useRef(null);

  const handleCanvasMouseMove = useCallback((e) => {
    if (draggingNode) {
      setNodes(prev => prev.map(n => n.id === draggingNode
        ? { ...n, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y } : n));
    }
    if (connecting) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  }, [draggingNode, dragOffset, connecting]);

  const handleCanvasMouseUp = useCallback(() => {
    setDraggingNode(null);
    setConnecting(null);
    setMousePos(null);
  }, []);

  const handleDragStart = useCallback((e, id) => {
    const node = nodes.find(n => n.id === id);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left + rect.width / 2 - 90, y: e.clientY - rect.top + rect.height / 2 - 36 });
    setDraggingNode(id);
  }, [nodes]);

  const handleStartConnect = useCallback((id) => setConnecting(id), []);

  const handleEndConnect = useCallback((toId) => {
    if (connecting && connecting !== toId) {
      const exists = edges.some(e => e.from === connecting && e.to === toId);
      if (!exists) setEdges(prev => [...prev, { id: eid(), from: connecting, to: toId }]);
    }
    setConnecting(null); setMousePos(null);
  }, [connecting, edges]);

  const handleDeleteNode = useCallback((id) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setEdges(prev => prev.filter(e => e.from !== id && e.to !== id));
    setSelectedNode(null);
  }, []);

  const handleUpdateNode = useCallback((id, updates) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, ...updates } : n));
  }, []);

  const dropAgentOnCanvas = (agent) => {
    const newNode = {
      id: uid(), type:"agent", x:360, y:200,
      label: agent.name, color: agent.color, icon:"🤖",
      status:"idle", agentId: agent.id,
    };
    setNodes(prev => [...prev, newNode]);
    setSelectedNode(newNode.id);
    setView("canvas");
  };

  const addNodeType = (nodeType) => {
    const newNode = {
      id: uid(), type: nodeType.type, x:360, y:200,
      label: nodeType.label, color: nodeType.color, icon: nodeType.icon,
      status:"idle", agentId:null,
    };
    setNodes(prev => [...prev, newNode]);
    setSelectedNode(newNode.id);
  };

  const runWorkflow = () => {

    setRunning(true);
    setShowLog(true);

    setLog([
      {
        time: new Date().toLocaleTimeString("en-GB"),
        node: "Manual Trigger",
        status: "running",
        msg: "SmartQEdge workflow started"
      }
    ]);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "TAA Agent",
          status: "running",
          msg: "Analyzing User Stories, Test Cases and Defects"
        },
        ...prev
      ]);
    }, 1000);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "TAA Agent",
          status: "done",
          msg: "Governance assessment completed"
        },
        ...prev
      ]);
    }, 3000);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "Client Landscape Profiler",
          status: "running",
          msg: "Profiling client QA landscape"
        },
        ...prev
      ]);
    }, 4000);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "Client Landscape Profiler",
          status: "done",
          msg: "Client profiling completed"
        },
        ...prev
      ]);
    }, 6000);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "Business Impact Analyzer",
          status: "running",
          msg: "Generating business impact insights"
        },
        ...prev
      ]);
    }, 7000);

    setTimeout(() => {
      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "Business Impact Analyzer",
          status: "done",
          msg: "Business impact analysis completed"
        },
        ...prev
      ]);
    }, 9000);

    setTimeout(() => {
      setRunning(false);

      setLog(prev => [
        {
          time: new Date().toLocaleTimeString("en-GB"),
          node: "System",
          status: "done",
          msg: "SmartQEdge workflow completed successfully"
        },
        ...prev
      ]);
    }, 10000);
  };

  const selectedNodeObj = nodes.find(n => n.id === selectedNode);

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh", background:C.bg,
      fontFamily:"'DM Sans', system-ui, sans-serif", color:C.text, overflow:"hidden" }}>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
        @keyframes spin { to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
        input, select, textarea { color-scheme: dark; }
        button { transition: opacity .15s; } button:hover { opacity: .85; }
      `}</style>

      {/* ── Top bar ── */}
      <div style={{ height:48, background:C.surface, borderBottom:`1px solid ${C.border}`,
        display:"flex", alignItems:"center", padding:"0 16px", gap:16, flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginRight:8 }}>
          <div style={{ width:28, height:28, background:C.accent, borderRadius:7,
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>⚡</div>
          <span style={{ fontSize:13, fontWeight:700, color:C.text, letterSpacing:-.3 }}>SmartQEdge</span>
        </div>

        {["canvas","agents","workflows"].map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            ...btnStyle, border:"none",
            color: view===v ? C.accent : C.textMuted,
            background: view===v ? C.accentDim : "none",
            borderRadius:6, fontSize:12, padding:"5px 12px",
          }}>{v.charAt(0).toUpperCase()+v.slice(1)}</button>
        ))}

        <div style={{ flex:1, display:"flex", justifyContent:"center" }}>
          {view==="canvas" && (
            <input value={workflowName} onChange={e=>setWorkflowName(e.target.value)}
              style={{ ...inputStyle, width:300, textAlign:"center", fontWeight:500,
                fontSize:13, border:"none", background:"none" }} />
          )}
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:8 }}>

          {view==="canvas" && (
            <>
              <button style={{ ...btnStyle, fontSize:11 }}>
                Save
              </button>

              <button style={{ ...btnStyle, fontSize:11 }}>
                Version history
              </button>

              <button
                onClick={runWorkflow}
                disabled={running}
                style={{
                  ...btnStyle,
                  background: running ? C.amberDim : C.accent,
                  color: running ? C.amber : "#fff",
                  border:"none",
                  fontSize:11,
                  display:"flex",
                  alignItems:"center",
                  gap:6
                }}
              >
                {running
                  ? (
                    <>
                      <span
                        style={{
                          display:"inline-block",
                          animation:"spin 1s linear infinite"
                        }}
                      >
                        ↻
                      </span>
                      Running…
                    </>
                  )
                  : "▶ Run Workflow"}
              </button>

              <button
                onClick={() =>
                  window.open(
                    "https://taa-platform-u4v85awgrugrworggydmhx.streamlit.app/",
                    "_blank"
                  )
                }
                style={{
                  ...btnStyle,
                  background:"#10b981",
                  color:"#fff",
                  border:"none",
                  fontSize:11
                }}
              >
                🚀 Launch TAA Agent
              </button>

            </>
          )}

          {view==="agents" && (
            <button
              onClick={()=>setShowCreateAgent(true)}
              style={{
                ...btnStyle,
                background:C.accent,
                color:"#fff",
                border:"none",
                fontSize:11
              }}
            >
              + New agent
            </button>
          )}

          {view==="workflows" && (
            <button
              onClick={()=>setShowCreateWorkflow(true)}
              style={{
                ...btnStyle,
                background:C.accent,
                color:"#fff",
                border:"none",
                fontSize:11
              }}
            >
              + New workflow
            </button>
          )}

        </div>
      </div>

      {/* ── Canvas view ── */}
      {view==="canvas" && (
        <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

          {/* Left sidebar */}
          <div style={{ width:220, background:C.surface, borderRight:`1px solid ${C.border}`,
            display:"flex", flexDirection:"column", flexShrink:0 }}>
            <div style={{ display:"flex", borderBottom:`1px solid ${C.border}` }}>
              {[["agents","Agents"],["workflows","Flows"],["nodes","Nodes"]].map(([k,l]) => (
                <button key={k} onClick={()=>setSideTab(k)} style={{
                  flex:1, padding:"9px 4px", border:"none", background:"none",
                  color: sideTab===k ? C.accent : C.textMuted,
                  borderBottom: sideTab===k ? `2px solid ${C.accent}` : "2px solid transparent",
                  fontSize:11, fontWeight:500, cursor:"pointer",
                }}>{l}</button>
              ))}
            </div>
            <div style={{ flex:1, overflowY:"auto", padding:10 }}>
              {sideTab==="agents" && agents.map(a => (
                <div key={a.id} draggable onDragEnd={() => dropAgentOnCanvas(a)}
                  onClick={() => dropAgentOnCanvas(a)}
                  style={{ padding:"8px 10px", background:C.bg, border:`1px solid ${C.border}`,
                    borderRadius:8, marginBottom:6, cursor:"grab" }}>
                  <div style={{ fontSize:10, color:a.color, fontWeight:600, marginBottom:2 }}>{a.tag}</div>
                  <div style={{ fontSize:11, color:C.text, fontWeight:500 }}>{a.name}</div>
                  <div style={{ fontSize:10, color:C.textMuted, marginTop:2, lineHeight:1.4 }}>{a.desc.slice(0,55)}…</div>
                </div>
              ))}
              {sideTab==="workflows" && PREBUILT_WORKFLOWS.map(w => (
                <div key={w.id} style={{ padding:"8px 10px", background:C.bg, border:`1px solid ${C.border}`,
                  borderRadius:8, marginBottom:6, cursor:"pointer" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                    <span style={{ fontSize:14 }}>{w.icon}</span>
                    <span style={{ fontSize:11, fontWeight:500, color:C.text }}>{w.name}</span>
                  </div>
                  <div style={{ fontSize:10, color:C.textMuted, lineHeight:1.4 }}>{w.desc.slice(0,60)}…</div>
                  <div style={{ fontSize:10, color:w.color, marginTop:4 }}>{w.nodeCount} nodes</div>
                </div>
              ))}
              {sideTab==="nodes" && NODE_TYPES.map(nt => (
                <div key={nt.type} onClick={() => addNodeType(nt)}
                  style={{ padding:"8px 10px", background:C.bg, border:`1px solid ${C.border}`,
                    borderRadius:8, marginBottom:6, cursor:"pointer", display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:28, height:28, borderRadius:7, background:nt.color+"22",
                    border:`1.5px solid ${nt.color}`, display:"flex", alignItems:"center",
                    justifyContent:"center", fontSize:14, color:nt.color, flexShrink:0 }}>{nt.icon}</div>
                  <div>
                    <div style={{ fontSize:11, fontWeight:500, color:C.text }}>{nt.label}</div>
                    <div style={{ fontSize:10, color:C.textMuted }}>{nt.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Canvas */}
          <div ref={canvasRef} style={{ flex:1, position:"relative", overflow:"hidden",
            backgroundImage:`radial-gradient(${C.border} 1px, transparent 1px)`,
            backgroundSize:"28px 28px", cursor: connecting ? "crosshair" : "default" }}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onClick={() => { setSelectedNode(null); setConnecting(null); }}>
            <Arrows nodes={nodes} edges={edges} connecting={connecting} mousePos={mousePos} />
            {nodes.map(n => (
              <CanvasNode key={n.id} node={n} selected={selectedNode===n.id}
                onSelect={setSelectedNode} onStartConnect={handleStartConnect}
                onEndConnect={handleEndConnect} onDragStart={handleDragStart}
                connecting={connecting} />
            ))}
            <div style={{ position:"absolute", bottom:12, right:12, display:"flex", gap:6 }}>
              <button style={{ ...btnStyle, fontSize:11, padding:"5px 10px" }}>−</button>
              <button style={{ ...btnStyle, fontSize:11, padding:"5px 10px" }}>100%</button>
              <button style={{ ...btnStyle, fontSize:11, padding:"5px 10px" }}>+</button>
            </div>
            <div style={{ position:"absolute", top:12, right:12, background:C.surface+"cc",
              border:`1px solid ${C.border}`, borderRadius:6, padding:"6px 10px", fontSize:10, color:C.textMuted }}>
              {nodes.length} nodes · {edges.length} edges · Drag nodes to move · + button to connect
            </div>
          </div>

          {/* Right: property panel or log */}
          <div style={{ display:"flex", flexDirection:"column", flexShrink:0 }}>
            {selectedNodeObj && (
              <PropertyPanel node={selectedNodeObj} agents={agents}
                onUpdate={handleUpdateNode} onDelete={handleDeleteNode}
                onClose={() => setSelectedNode(null)} />
            )}
            {!selectedNodeObj && (
              <div style={{ width:240, background:C.surface, borderLeft:`1px solid ${C.border}`,
                display:"flex", flexDirection:"column" }}>
                <div style={{ padding:"12px 14px", borderBottom:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:10, color:C.textMuted, letterSpacing:.5, marginBottom:8 }}>EXECUTION LOG</div>
                  <button onClick={()=>setShowLog(!showLog)} style={{ fontSize:10, color:C.textMuted,
                    background:"none", border:"none", cursor:"pointer", padding:0 }}>
                    {showLog?"▼ hide":"▶ show"}
                  </button>
                </div>
                {showLog && (
                  <div style={{ flex:1, overflowY:"auto", padding:10 }}>
                    {log.map((l, i) => (
                      <div key={i} style={{ marginBottom:10, padding:"8px 10px", background:C.bg,
                        borderRadius:7, border:`1px solid ${C.border}`,
                        borderLeft:`3px solid ${l.status==="done"?C.green:l.status==="running"?C.amber:C.border}` }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                          <span style={{ fontSize:10, fontWeight:600, color:C.text }}>{l.node}</span>
                          <span style={{ fontSize:9, color:C.textMuted }}>{l.time}</span>
                        </div>
                        <div style={{ fontSize:10, color:C.textMuted, lineHeight:1.4 }}>{l.msg}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Agents view ── */}
      {view==="agents" && (
        <div style={{ flex:1, overflowY:"auto", padding:28 }}>
          <div style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:18, fontWeight:600, color:C.text, marginBottom:4 }}>Agent library</h2>
            <p style={{ fontSize:13, color:C.textMuted }}>Prebuilt and custom agents available for orchestration</p>
          </div>
          {["QA","Reporting","Risk","Custom"].map(cat => {
            const catAgents = agents.filter(a => a.category===cat || (!["QA","Reporting","Risk"].includes(a.category) && cat==="Custom"));
            if (!catAgents.length) return null;
            return (
              <div key={cat} style={{ marginBottom:28 }}>
                <div style={{ fontSize:11, fontWeight:600, color:C.textMuted, letterSpacing:.8,
                  marginBottom:12, textTransform:"uppercase" }}>{cat}</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(260px, 1fr))", gap:12 }}>
                  {catAgents.map(a => (
                    <div key={a.id} style={{ background:C.surface, border:`1px solid ${C.border}`,
                      borderRadius:10, padding:"14px 16px", cursor:"pointer",
                      transition:"border-color .15s" }}
                      onMouseEnter={e=>e.currentTarget.style.borderColor=a.color}
                      onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                      <div style={{ display:"flex", alignItems:"flex-start", gap:12, marginBottom:10 }}>
                        <div style={{ width:36, height:36, borderRadius:9, background:a.color+"22",
                          border:`1.5px solid ${a.color}`, display:"flex", alignItems:"center",
                          justifyContent:"center", fontSize:18, flexShrink:0 }}>{a.icon}</div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:10, color:a.color, fontWeight:600, marginBottom:2 }}>{a.tag}</div>
                          <div style={{ fontSize:13, fontWeight:500, color:C.text }}>{a.name}</div>
                        </div>
                      </div>
                      <p style={{ fontSize:12, color:C.textMuted, lineHeight:1.5, marginBottom:12 }}>{a.desc}</p>
                      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        <span style={{ fontSize:10, color:C.textMuted, fontFamily:"monospace" }}>{a.model}</span>
                        <div style={{ display:"flex", gap:6 }}>
                          <button onClick={()=>dropAgentOnCanvas(a)}
                            style={{ ...btnStyle, fontSize:10, padding:"4px 10px",
                              background:a.color+"22", color:a.color, border:`1px solid ${a.color}44` }}>
                            + Add to canvas
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Workflows view ── */}
      {view==="workflows" && (
        <div style={{ flex:1, overflowY:"auto", padding:28 }}>
          <div style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:18, fontWeight:600, color:C.text, marginBottom:4 }}>Workflow library</h2>
            <p style={{ fontSize:13, color:C.textMuted }}>Prebuilt and saved orchestration workflows</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:14 }}>
            {PREBUILT_WORKFLOWS.map(w => (
              <div key={w.id} style={{ background:C.surface, border:`1px solid ${C.border}`,
                borderRadius:10, overflow:"hidden", cursor:"pointer" }}
                onMouseEnter={e=>e.currentTarget.style.borderColor=w.color}
                onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <div style={{ height:6, background:w.color }} />
                <div style={{ padding:"14px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <span style={{ fontSize:22 }}>{w.icon}</span>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:C.text }}>{w.name}</div>
                      <div style={{ fontSize:10, color:C.textMuted }}>{w.nodeCount} nodes</div>
                    </div>
                  </div>
                  <p style={{ fontSize:12, color:C.textMuted, lineHeight:1.5, marginBottom:14 }}>{w.desc}</p>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={()=>{setWorkflowName(w.name);setView("canvas");}}
                      style={{ ...btnStyle, fontSize:11, background:w.color+"22",
                        color:w.color, border:`1px solid ${w.color}44`, flex:1 }}>
                      Open in canvas
                    </button>
                    <button style={{ ...btnStyle, fontSize:11 }}>Clone</button>
                  </div>
                </div>
              </div>
            ))}
            <div onClick={()=>setShowCreateWorkflow(true)}
              style={{ background:"none", border:`2px dashed ${C.border}`, borderRadius:10,
                padding:"24px 16px", cursor:"pointer", display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center", gap:8, color:C.textMuted,
                minHeight:180 }}>
              <span style={{ fontSize:28 }}>+</span>
              <span style={{ fontSize:12 }}>Create new workflow</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Modals ── */}
      {showCreateAgent && (
        <CreateAgentModal onClose={()=>setShowCreateAgent(false)}
          onSave={(agent) => { setAgents(prev=>[...prev,agent]); setShowCreateAgent(false);
            alert(`Agent "${agent.name}" created and added to your library.`); }} />
      )}
      {showCreateWorkflow && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.65)", display:"flex",
          alignItems:"center", justifyContent:"center", zIndex:1000 }}>
          <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:12,
            width:460, padding:24 }}>
            <div style={{ fontSize:14, fontWeight:600, color:C.text, marginBottom:16 }}>Create new workflow</div>
            <Field label="Workflow name"><input placeholder="e.g. Module Coverage Sprint" style={inputStyle} /></Field>
            <Field label="Description"><textarea rows={2} placeholder="What does this workflow do?" style={{ ...inputStyle, resize:"vertical" }} /></Field>
            <Field label="Trigger type">
              <select style={inputStyle}>
                <option>Manual</option><option>Webhook</option><option>Schedule</option><option>Event</option>
              </select>
            </Field>
            <div style={{ display:"flex", gap:8, justifyContent:"flex-end", marginTop:8 }}>
              <button onClick={()=>setShowCreateWorkflow(false)} style={{ ...btnStyle, color:C.textMuted }}>Cancel</button>
              <button onClick={()=>{ setView("canvas"); setShowCreateWorkflow(false); setWorkflowName("New workflow"); }}
                style={{ ...btnStyle, background:C.accent, color:"#fff", border:"none" }}>
                Create &amp; open canvas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

