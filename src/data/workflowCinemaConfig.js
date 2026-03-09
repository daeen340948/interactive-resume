export const WORKFLOW_PHASE_RANGES = {
  setup: [0, 0.07],
  chaos: [0.07, 0.33],
  tension: [0.33, 0.41],
  activation: [0.41, 0.5],
  capture: [0.5, 0.69],
  resolve: [0.69, 0.88],
  stabilize: [0.88, 1],
};

export const WORKFLOW_TIMELINE_MS = {
  cinematic: 8800,
  clean: 7400,
  reduced: 2600,
};

export const WORKFLOW_MODE_PRESETS = {
  cinematic: {
    tokenCount: { desktop: 14, tablet: 10, mobile: 6 },
    motionScale: 1,
    blurScale: 1,
    fieldScale: 1,
    parallaxScale: 1,
  },
  clean: {
    tokenCount: { desktop: 10, tablet: 8, mobile: 5 },
    motionScale: 0.62,
    blurScale: 0.38,
    fieldScale: 0.66,
    parallaxScale: 0.32,
  },
};

export const WORKFLOW_STAGES = [
  {
    key: "incoming",
    technicalLabel: "INPUT CAPTURE",
    title: "Incoming",
    caption: "Requests enter one intake lane.",
    tooltip: "Scattered inputs are normalized into one reliable entry point.",
  },
  {
    key: "routed",
    technicalLabel: "ROUTING LOGIC",
    title: "Routed",
    caption: "Rules assign the right owner.",
    tooltip: "Manual triage is replaced by clear routing logic.",
  },
  {
    key: "logged",
    technicalLabel: "EVENT LOG",
    title: "Logged",
    caption: "State is tracked consistently.",
    tooltip: "Every handoff is recorded in one structured operational log.",
  },
  {
    key: "notified",
    technicalLabel: "NOTIFICATION DISPATCH",
    title: "Notified",
    caption: "Follow-up closes the loop.",
    tooltip: "Automatic notifications maintain cadence and accountability.",
  },
];

export const WORKFLOW_PROGRESS_STEPS = [
  { label: "Detecting inputs", start: 0, end: 0.15, range: [0, 0.41] },
  { label: "Capturing requests", start: 0.15, end: 0.4, range: [0.41, 0.62] },
  { label: "Applying routing logic", start: 0.4, end: 0.65, range: [0.62, 0.76] },
  { label: "Logging + follow-up", start: 0.65, end: 0.85, range: [0.76, 0.9] },
  { label: "Stabilizing workflow", start: 0.85, end: 1, range: [0.9, 1] },
];

export const WORKFLOW_TOKEN_LABELS = [
  "Incoming request",
  "Approval wait",
  "Missed handoff",
  "Manual follow-up",
  "Status unknown",
  "Spreadsheet patch",
  "Duplicate entry",
  "Routing confusion",
  "Escalation",
  "Client ping",
  "Owner unclear",
  "Pending update",
  "Slack ping",
  "Queue backlog",
  "Manual check",
  "Context lost",
];

export const STAGE_ACTIVATION_WINDOWS = [
  [0.53, 0.62],
  [0.61, 0.71],
  [0.7, 0.8],
  [0.79, 0.89],
];

export const TRACE_ACTIVATION_WINDOWS = [
  [0.58, 0.67],
  [0.67, 0.76],
  [0.76, 0.85],
];
