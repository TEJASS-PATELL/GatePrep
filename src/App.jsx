import {
  useState,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useCallback,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  STATUS_LIST,
  SYLLABUS_DATA,
  INITIAL_SPRINT_WEEKS,
  SAMPLE_MOCKS,
  PRELIMS_TARGET_ISO,
  STORAGE_KEY,
} from './data';

/* ───────── Theme Tokens for Recharts (Synced with App.css) ───────── */
const THEME_KEY = `${STORAGE_KEY}_theme`;

const getChartTheme = (theme) => {
  const isLight = theme === 'light';
  const fg = isLight ? '#0A0C18' : '#F3F4F8';
  const bg = isLight ? '#FFFFFF' : '#12151E';
  const accent = isLight ? '#2747F0' : '#6E8BFF';
  const line = isLight ? 'rgba(10, 12, 24, 0.10)' : 'rgba(255, 255, 255, 0.10)';
  const mute = isLight ? 'rgba(10, 12, 24, 0.60)' : 'rgba(243, 244, 248, 0.60)';
  const hover = isLight ? 'rgba(10, 12, 24, 0.04)' : 'rgba(255, 255, 255, 0.05)';

  return {
    fg,
    bg,
    accent,
    line,
    mute,
    hover,
    axis: { tick: { fill: mute, fontSize: 11 }, stroke: line, tickLine: false },
    tooltip: {
      contentStyle: {
        background: bg,
        border: `1px solid ${line}`,
        borderRadius: 12,
        fontSize: 12,
        padding: '10px 12px',
      },
      itemStyle: { color: fg, fontWeight: 500 },
      labelStyle: { color: mute, marginBottom: 4, fontSize: 11 },
      cursor: { fill: hover },
    },
  };
};

/* ───────── Static UI Configuration ───────── */
const TABS = [
  { id: 'overview', label: 'Overview', icon: 'grid', key: '1' },
  { id: 'syllabus', label: 'Syllabus', icon: 'list', key: '2' },
  { id: 'pyq', label: 'PYQ & Pattern', icon: 'book', key: '3' },
  { id: 'mocks', label: 'Mock Lab', icon: 'chart', key: '4' },
  { id: 'planner', label: '8-Week Plan', icon: 'cal', key: '5' },
];

const FOCUS_TAGS = [
  'Stage 2 · IT Mains',
  'Stage 1 · General Agriculture',
  'Stage 1 · Quant & English',
  'Stage 1 · General Knowledge',
];

const EXAM_STAGES = [
  {
    stage: 'prelims',
    title: 'Preliminary CBT',
    metric: '100 Qs · 100 Marks · 60 Min',
    detail: '+1 / −0.25 marking. Qualifying only (1:15 shortlist ratio).',
  },
  {
    stage: 'mains',
    title: 'IT Mains CBT',
    metric: '100 Qs · 300 Marks · 120 Min',
    detail: '+3 / −1 marking. Accounts for 100% of final merit ranking.',
  },
  {
    stage: 'final',
    title: 'No Interview',
    metric: 'Direct DV & Medical',
    detail: 'Pay Level 5 (T-3 Institutes) & Level 6 (T-4 KVKs) by ICAR.',
  },
];

const PATTERN_ROWS = [
  ['Questions & Marks', '100 MCQs · 100 Marks', '100 IT MCQs · 300 Marks'],
  ['Duration & Medium', '60 Min · Bilingual (excl. English)', '120 Min · Bilingual (Hindi & English)'],
  ['Marking Scheme', '+1 Correct / −0.25 Wrong', '+3 Correct / −1 Wrong'],
  ['Merit Weightage', 'Qualifying Only (1:15 ratio)', '100% Final Merit (No Interview)'],
  ['Min. Qualifying', 'UR 30 · OBC/EWS 25 · SC/ST/PwBD 20', 'UR 90 · OBC/EWS 75 · SC/ST/PwBD 60'],
];

/* ───────── High-Yield ("Hot") Topics Map (Keyed by SYLLABUS_DATA topic ID) ───────── */
const HOT_TOPICS = {
  // Prelims High-Yield
  'p1-1': 'Environment treaties, biodiversity hotspots & national parks appear regularly.',
  'p1-2': 'Focus on last 6–9 months national schemes, science missions & agri-budget.',
  'p2-1': 'Subject-verb agreement, conditional tenses & active/passive conversions.',
  'p2-2': 'High-frequency one-word substitutions & idioms are fast 15-second scorers.',
  'p3-2': 'Ratio, percentage & average shortcuts save crucial seconds in the 60-min CBT.',
  'p3-3': 'Successive discounts & CI vs SI difference formulas are staple MCQs.',
  'p3-6': 'Circle chord/tangent theorems & triangle similarity ratios repeat often.',
  'p3-7': 'Direct volume & surface-area ratio questions (cone, cylinder, sphere).',
  'p3-9': '3–5 quick marks from bar/pie percentage comparison—attempt early.',
  'p4-1': 'Kharif/Rabi seasons, soil orders (Alluvial/Black/Red) & dryland concepts.',
  'p4-4': 'Botanical names, origin centres & MSP/leading producer states.',
  'p4-6': 'Pathogen-to-disease matching (Rice Blast, Wheat Rust, Potato Late Blight).',
  'p4-7': 'Indigenous vs exotic cattle/poultry breeds & common viral/bacterial diseases.',
  'p4-11': 'ICAR headquarters, key institutes (IARI, IVRI, NDRI, NAARM) & KVK mandate.',
  'p4-12': 'Exact enactment years & objectives of Seeds Act 1966, PPV&FR 2001 & BD Act.',

  // IT Mains High-Yield (100% Merit Decider)
  'm1-2': 'FCFS, SJF, SRTF, Round Robin turnaround/waiting time & context-switch concepts.',
  'm1-3': 'Binary vs counting semaphores, race conditions & Peterson/critical-section rules.',
  'm1-4': "4 Coffman conditions, Banker's safe-sequence check & resource-allocation graphs.",
  'm1-5': 'Page fault calculation (FIFO/LRU/Optimal), Belady anomaly, TLB & thrashing.',
  'm2-3': 'OSI vs TCP/IP layer mapping, CIDR subnetting, Class A–E & IPv4 vs IPv6 headers.',
  'm2-4': 'Standard port numbers (HTTP 80, HTTPS 443, DNS 53, SMTP 25, SSH 22) & TCP 3-way handshake.',
  'm2-5': 'Symmetric (AES/DES) vs Asymmetric (RSA/ECC) key roles & lossless vs lossy compression.',
  'm2-6': 'Digital Signature key usage (Sender Private Key), CA certificates & stateless vs stateful firewalls.',
  'm3-2': 'Super/Candidate/Primary/Foreign keys & referential integrity actions (CASCADE/SET NULL).',
  'm3-4': 'Identifying highest normal form (1NF–BCNF), lossless join & dependency preservation.',
  'm3-5': 'WHERE vs HAVING, JOIN row counts, correlated subqueries, GROUP BY & triggers.',
  'm3-6': 'ACID properties, 2PL, conflict serializability, dirty/phantom reads & undo/redo logs.',
  'm4-2': 'When to pick Waterfall, Spiral, V-Model or Agile/Scrum sprints.',
  'm4-4': 'PERT expected time formula (O+4M+P)/6 & finding Critical Path / slack time.',
  'm4-5': 'Cyclomatic Complexity V(G) = E − N + 2P = Predicate Nodes + 1.',
  'm4-6': 'Black-box (BVA/Equivalence) vs White-box testing, Alpha vs Beta & Regression.',
  'm5-2': 'Stack/Queue applications (infix-postfix, recursion) & Linked List operation complexities.',
  'm5-3': 'BST traversals (Inorder = sorted), AVL rotations, Heapify O(n) & BFS/DFS complexity.',
  'm5-4': 'Best/Avg/Worst time & space complexity of Quick, Merge, Heap & Insertion sort + stability.',
  'm5-6': 'Compile-time (overloading) vs Run-time (virtual/overriding) polymorphism & abstract vs interface.',
  'm6-2': 'HTML5 semantic tags, form input types, localStorage vs sessionStorage.',
  'm6-3': 'CSS specificity order (inline > ID > class > tag), Box Model & Flexbox/Grid axes.',
  'm6-4': 'Event loop/microtasks, var/let/const hoisting, closures, Promises & async/await.',
  'm7-2': 'Flutter (Dart/Widget tree) vs React Native (JS bridge/native components) comparison.',
  'm7-4': 'HTTP methods (GET/POST/PUT/PATCH/DELETE), idempotency & status codes (200/201/401/403/404/500).',
  'm8-1': 'Common Bash commands (grep, awk, sed, ps, top, netstat/ss) & PowerShell Verb-Noun cmdlets.',
  'm8-2': 'DNS record types (A, AAAA, CNAME, MX, PTR), DHCP DORA process & /etc config paths.',
  'm8-3': 'Linux octal permissions (chmod 755/644/754), chown & Active Directory GPO/OU basics.',
  'm9-1': 'CAP theorem, ACID vs BASE & matching NoSQL stores (MongoDB, Redis, Cassandra, Neo4j).',
  'm9-2': 'DDL vs DML vs DCL (GRANT/REVOKE) vs TCL (COMMIT/ROLLBACK/SAVEPOINT).',
  'm9-3': 'B+ Tree vs Hash indexing, clustered vs non-clustered indexes & EXPLAIN query plans.',
  'm10-1': 'Bias-variance tradeoff, overfitting/regularization, precision/recall/F1 & k-Means vs KNN.',
  'm10-2': 'Activation functions (ReLU/Sigmoid/Softmax), vanishing gradients & backpropagation.',
  'm10-3': 'Self-attention Q·Kᵀ/√d_k scaling, multi-head attention & positional encoding.',
  'm10-4': 'Tokenization, temperature/top-p sampling, RAG vs fine-tuning & hallucination mitigation.',
};

/* ───────── PYQ & Expected Question Archetypes ───────── */
const QUESTION_ARCHETYPES = [
  {
    stage: 'prelims',
    title: 'Stage 1 · Prelims CBT (Qualifying Speed Test)',
    pace: '36 sec / question',
    items: [
      {
        type: 'General Agriculture (25 Qs)',
        share: '25% weight',
        pattern:
          'Direct factual recall from ICAR-style syllabus: crop diseases & pathogens, soil/agronomy terms, livestock breeds, ICAR institute locations, and enactment years of Agri Acts.',
      },
      {
        type: 'Quantitative Aptitude (25 Qs)',
        share: '25% weight',
        pattern:
          'SSC CGL Tier-1 level calculation speed: Percentage, Ratio, Profit/Loss, Geometry/Mensuration formulas, Trigonometry values, and 1–2 short DI bar/pie sets.',
      },
      {
        type: 'General English (25 Qs)',
        share: '25% weight',
        pattern:
          'Error spotting, active/passive & direct/indirect speech, synonym/antonym, idioms, para-jumbles, and 1 short reading comprehension or cloze passage.',
      },
      {
        type: 'General Knowledge (25 Qs)',
        share: '25% weight',
        pattern:
          'Static Indian History/Geography/Polity basics, graduate-level everyday science, environment awareness, and last 6–9 months national/science current affairs.',
      },
    ],
  },
  {
    stage: 'mains',
    title: 'Stage 2 · IT Mains CBT (100% Merit Decider)',
    pace: '72 sec / question',
    items: [
      {
        type: 'Core CS Conceptual & Formula MCQs (OS, CN, DBMS, DSA)',
        share: '~45–55% expected',
        pattern:
          'Classic Govt. IT Officer questions (NIC/NIELIT/ISRO level): page faults, deadlock conditions, CIDR subnetting, port numbers, SQL query output, normal forms, and sorting complexities.',
      },
      {
        type: 'Applied Dev & Administration (Web, Mobile, Linux/Win, DBA)',
        share: '~25–30% expected',
        pattern:
          'Practical syntax & CLI behaviour: JS hoisting/async, CSS specificity, HTTP status codes, Flutter vs React Native, Linux chmod/grep/DORA, SQL GRANT/REVOKE, and NoSQL types.',
      },
      {
        type: 'Software Engineering & Modern AI (Units 4 & 10)',
        share: '~15–20% expected',
        pattern:
          'SDLC model selection, Cyclomatic Complexity/PERT numericals, testing types, ML evaluation metrics (Precision/Recall), ReLU/Softmax, Transformer attention, and LLM/RAG basics.',
      },
      {
        type: 'Statement / Match-the-Following Traps',
        share: 'High −1 risk',
        pattern:
          '"Which of the following is NOT true?" and 2-statement questions. With −1 penalty (33% deduction), blind guessing destroys rank—skip if you cannot eliminate 2 options.',
      },
    ],
  },
];

/* ───────── Subject Priority & Negative-Marking Trap Matrix ───────── */
const PRIORITY_MATRIX = [
  {
    module: 'Units 1, 2 & 3 (OS, Networking, DBMS)',
    tier: 'Tier 1 · Must Master',
    focus: 'Scheduling, Deadlocks, Paging, OSI/TCP-IP, Ports, Subnetting, SQL Joins/HAVING, 1NF–BCNF, ACID',
    trap: 'Confusing WHERE vs HAVING, or Public vs Private key usage in Digital Signatures vs Encryption.',
  },
  {
    module: 'Unit 5 (DSA & Programming)',
    tier: 'Tier 1 · Must Master',
    focus: 'Time/Space complexity table, Tree traversals, Heap/BST properties, OOP polymorphism & C++/Java/Python outputs',
    trap: 'Forgetting worst-case QuickSort O(n²) vs MergeSort O(n log n), or stability of sorting algorithms.',
  },
  {
    module: 'Units 6, 8 & 9 (Web, Server Admin, DBA)',
    tier: 'Tier 2 · High ROI',
    focus: 'HTML5/CSS Box Model, JS async/DOM, Linux chmod/bash, DNS/DHCP, NoSQL types, B+ Tree indexing',
    trap: 'Mixing up Linux octal bits (r=4, w=2, x=1) or DDL (auto-commit) vs DML/DCL commands.',
  },
  {
    module: 'Units 4, 7 & 10 (SE, Mobile, AI Tech)',
    tier: 'Tier 2 · Rank Booster',
    focus: 'Cyclomatic Complexity, PERT/CPM, SDLC/Testing, REST status codes, Flutter/RN, ML metrics, Transformers/LLMs',
    trap: 'Skipping Unit 10 (AI/Transformers) assuming it is minor—modern syllabus additions yield easy direct MCQs.',
  },
  {
    module: 'Prelims P4 (General Agriculture)',
    tier: 'Prelims Decider',
    focus: 'Crop diseases, Soil/Agronomy basics, Livestock breeds, ICAR/KVK roles & Agri Acts (1966, 2001, 2002)',
    trap: 'Ignoring Agriculture as a CS graduate—25 Qs here decide whether you safely clear the 1:15 cutoff.',
  },
];

/* ───────── Representative Practice Questions (Illustrative Samples) ───────── */
const SAMPLE_PRACTICE_QS = [
  {
    id: 'sq-1',
    stage: 'mains',
    unit: 'Unit 1 · OS Concepts (Deadlocks)',
    q: 'Which of the following is NOT one of the four necessary (Coffman) conditions required for a deadlock to occur?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait'],
    answer: 2,
    explanation:
      'The four necessary Coffman conditions are Mutual Exclusion, Hold and Wait, NO Preemption, and Circular Wait. Allowing "Preemption" actually breaks/prevents deadlock.',
  },
  {
    id: 'sq-2',
    stage: 'mains',
    unit: 'Unit 2 · Networking (Security Trap)',
    q: 'To create a Digital Signature for a message M (ensuring authentication and non-repudiation), the sender encrypts the hash digest of M using:',
    options: [
      "Sender's Public Key",
      "Sender's Private Key",
      "Receiver's Public Key",
      "Receiver's Private Key",
    ],
    answer: 1,
    explanation:
      "Digital Signature = Encrypt Hash(M) with Sender's Private Key so anyone can verify it with Sender's Public Key. Trap: Receiver's Public Key is used for confidentiality, NOT signatures.",
  },
  {
    id: 'sq-3',
    stage: 'mains',
    unit: 'Unit 3 · DBMS (SQL & Normalization)',
    q: 'Which SQL clause is used to filter groups AFTER aggregate functions like COUNT() or AVG() have been computed?',
    options: ['WHERE', 'ORDER BY', 'HAVING', 'DISTINCT'],
    answer: 2,
    explanation:
      'WHERE filters individual rows before grouping; HAVING filters aggregated groups after GROUP BY. One of the most repeated SQL MCQs in Govt. IT exams.',
  },
  {
    id: 'sq-4',
    stage: 'mains',
    unit: 'Unit 8 · Server Admin (Linux CLI)',
    q: 'In Linux, running `chmod 754 deploy.sh` grants which permissions to Owner, Group, and Others respectively?',
    options: ['rwx, r-x, r--', 'rwx, rw-, r--', 'rw-, r-x, r-x', 'rwx, r--, r-x'],
    answer: 0,
    explanation:
      'Octal values: r=4, w=2, x=1. So 7 = 4+2+1 (rwx), 5 = 4+0+1 (r-x), 4 = 4+0+0 (r--). Memorize 755, 644, 600, and 754.',
  },
  {
    id: 'sq-5',
    stage: 'mains',
    unit: 'Unit 10 · AI Technologies (Modern Unit)',
    q: 'In the Transformer architecture, why is the dot product Q·Kᵀ divided by √d_k in Scaled Dot-Product Attention?',
    options: [
      'To reduce vocabulary size during tokenization',
      'To prevent large dot products from pushing softmax into tiny-gradient regions',
      'To replace positional encoding in the decoder',
      'To convert supervised learning into reinforcement learning',
    ],
    answer: 1,
    explanation:
      'When dimension d_k is large, Q·Kᵀ grows large in magnitude, saturating softmax and causing vanishing gradients. Scaling by 1/√d_k keeps variance near 1.',
  },
  {
    id: 'sq-6',
    stage: 'prelims',
    unit: 'Prelims P4 · General Agriculture (ICAR Style)',
    q: 'The "Blast" disease of Rice, a major fungal disease listed in Indian crop protection syllabi, is caused by which pathogen?',
    options: [
      'Puccinia graminis',
      'Magnaporthe oryzae (Pyricularia oryzae)',
      'Xanthomonas oryzae',
      'Phytophthora infestans',
    ],
    answer: 1,
    explanation:
      'Rice Blast is caused by fungus Magnaporthe oryzae. (Other options: Puccinia = Wheat Rust, Xanthomonas oryzae = Bacterial Leaf Blight of Rice, Phytophthora infestans = Late Blight of Potato.)',
  },
];

/* ───────── Inline SVG Icons (Zero External Dependency) ───────── */
const ICON_PATHS = {
  grid: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  book: 'M4 19.5v-15A2.5 2.5 0 016.5 2H20v20H6.5a2.5 2.5 0 010-5H20',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
  cal: 'M8 2v4M16 2v4M3 6h18v15H3zM3 10h18',
  download: 'M21 15v4H3v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4H3v-4M17 8l-5-5-5 5M12 3v12',
  search: 'M21 21l-4.3-4.3M11 3a8 8 0 100 16 8 8 0 000-16z',
  down: 'M6 9l6 6 6-6',
  play: 'M6 4l14 8-14 8z',
  pause: 'M7 4v16M17 4v16',
  stop: 'M6 6h12v12H6z',
  reset: 'M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5',
  plus: 'M12 5v14M5 12h14',
  trash: 'M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15',
  note: 'M6 2h9l5 5v15H6zM9 13h8M9 17h8',
  check: 'M20 6L9 17l-5-5',
  clock: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 6v6l4 2',
  alert: 'M12 2a10 10 0 100 20 10 10 0 000-20zM12 8v4M12 16h.01',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42',
  moon: 'M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  flame: 'M12 2c.5 3.5-2.5 5.5-2.5 8.5a3.5 3.5 0 007 0c0-2-1-3.5-1.5-4.5 2 1.5 3.5 4 3.5 7a6.5 6.5 0 11-13 0c0-4 3-7 6.5-11z',
  x: 'M18 6L6 18M6 6l12 12',
};

const Icon = ({ n, size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ICON_PATHS[n]} />
  </svg>
);

const ProgressBar = ({ pct }) => (
  <div className="meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
    <i style={{ width: `${pct}%` }} />
  </div>
);

/* ───────── Pure Helpers ───────── */
const isDone = (status) => status === 'Revised' || status === 'Mastered';
const pctOf = (done, total) => (total ? Math.round((done / total) * 100) : 0);
const clamp = (val, min = 0, max = 100) => Math.max(min, Math.min(max, Number(val) || 0));
const todayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const fmtStopwatch = (totalSecs) => {
  const s = Math.max(0, Math.floor(totalSecs));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const fmtDurationShort = (totalSecs) => {
  const s = Math.max(0, Math.floor(totalSecs));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${s % 60}s`;
  return `${s}s`;
};

const scoreMock = ({ mode, correct, wrong }) => {
  const mains = mode === 'mains';
  const attempted = correct + wrong;
  const max = mains ? 300 : 100;
  const net = mains ? correct * 3 - wrong : +(correct - wrong * 0.25).toFixed(2);
  return {
    attempted,
    left: Math.max(0, 100 - attempted),
    max,
    net,
    pct: +Math.max(0, (net / max) * 100).toFixed(1),
    acc: attempted ? +((correct / attempted) * 100).toFixed(1) : 0,
  };
};

const normalizeState = (raw = {}, fallbackMocks = []) => ({
  statuses: raw.statuses && typeof raw.statuses === 'object' ? raw.statuses : {},
  notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
  mocks: Array.isArray(raw.mocks) ? raw.mocks : fallbackMocks,
  sprintWeeks:
    Array.isArray(raw.sprintWeeks) && raw.sprintWeeks.length === INITIAL_SPRINT_WEEKS.length
      ? raw.sprintWeeks
      : INITIAL_SPRINT_WEEKS,
  studyLogs: Array.isArray(raw.studyLogs) ? raw.studyLogs : [],
  pomodoroSessions: Number(raw.pomodoroSessions) || 0,
});

const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw), SAMPLE_MOCKS);
  } catch {
    /* ignore corrupted storage */
  }
  return normalizeState({}, SAMPLE_MOCKS);
};

/* ───────── Custom Hooks ───────── */
function useCountdown(iso) {
  const [time, setTime] = useState(() => {
    const diff = Math.max(0, new Date(iso).getTime() - Date.now());
    return {
      d: Math.floor(diff / 864e5),
      h: Math.floor(diff / 36e5) % 24,
      m: Math.floor(diff / 6e4) % 60,
      s: Math.floor(diff / 1e3) % 60,
    };
  });

  useEffect(() => {
    const target = new Date(iso).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setTime({
        d: Math.floor(diff / 864e5),
        h: Math.floor(diff / 36e5) % 24,
        m: Math.floor(diff / 6e4) % 60,
        s: Math.floor(diff / 1e3) % 60,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);

  return time;
}

/* Open-Ended Count-Up Stopwatch (00:00:00 → runs accurately until stopped/saved) */
function useStopwatch(onSaveSession) {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [tag, setTag] = useState(FOCUS_TAGS[0]);

  const accumulatedRef = useRef(0);
  const startedAtRef = useRef(null);

  useEffect(() => {
    if (!running) return undefined;
    const tick = () => {
      if (startedAtRef.current !== null) {
        const delta = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsed(accumulatedRef.current + delta);
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [running]);

  const startOrPause = useCallback(() => {
    if (running) {
      if (startedAtRef.current !== null) {
        accumulatedRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
      }
      startedAtRef.current = null;
      setElapsed(accumulatedRef.current);
      setRunning(false);
    } else {
      startedAtRef.current = Date.now();
      setRunning(true);
    }
  }, [running]);

  const finishAndSave = useCallback(() => {
    let total = accumulatedRef.current;
    if (running && startedAtRef.current !== null) {
      total += Math.floor((Date.now() - startedAtRef.current) / 1000);
    }
    if (total < 1) return;
    setRunning(false);
    accumulatedRef.current = 0;
    startedAtRef.current = null;
    setElapsed(0);
    onSaveSession(total, tag);
  }, [running, tag, onSaveSession]);

  const reset = useCallback(() => {
    setRunning(false);
    accumulatedRef.current = 0;
    startedAtRef.current = null;
    setElapsed(0);
  }, []);

  return { running, elapsed, tag, setTag, startOrPause, finishAndSave, reset };
}

function useNarrow(px = 720) {
  const query = `(max-width: ${px}px)`;
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setNarrow(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return narrow;
}

/* ───────── Mastery Atlas: advanced syllabus chart ───────── */

// Status segments, left → right. The first status (Not Started) is the empty track.
const MASTERY_SERIES = (() => {
  const first = STATUS_LIST[0];
  const lead = ['Mastered', 'Revised'].filter((s) => STATUS_LIST.includes(s));
  const rest = STATUS_LIST.filter((s) => s !== first && !lead.includes(s));
  return [...lead, ...rest].map((status, i) => ({
    status,
    key: `s${i}`,
    tone: status === 'Mastered' ? 1 : status === 'Revised' ? 0.6 : 0.3,
  }));
})();

const MASTERY_STAGES = [
  ['all', 'All'],
  ['prelims', 'Prelims'],
  ['mains', 'IT Mains'],
];

const MASTERY_SORTS = [
  ['order', 'Syllabus'],
  ['weak', 'Weakest first'],
  ['strong', 'Strongest first'],
];

function buildMasteryRows(statuses) {
  return SYLLABUS_DATA.map((u) => {
    const counts = STATUS_LIST.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
    let hotDone = 0;
    let hotTotal = 0;
    let done = 0;

    u.topics.forEach((t) => {
      const st = statuses[t.id] || STATUS_LIST[0];
      if (st in counts) counts[st] += 1;
      if (isDone(st)) done += 1;
      if (HOT_TOPICS[t.id]) {
        hotTotal += 1;
        if (isDone(st)) hotDone += 1;
      }
    });

    const total = u.topics.length;
    const row = {
      id: u.id,
      name: u.shortName,
      full: u.name,
      stage: u.stage,
      total,
      done,
      pct: pctOf(done, total),
      counts,
      hotDone,
      hotTotal,
      hotPct: pctOf(hotDone, hotTotal),
    };
    // un-rounded share so every stacked bar adds up to its real width
    MASTERY_SERIES.forEach((s) => {
      row[s.key] = total ? ((counts[s.status] || 0) / total) * 100 : 0;
    });
    return row;
  });
}

const stageVar = (stage) => (stage === 'mains' ? 'var(--accent)' : 'var(--fg)');

/* Tooltip: full status breakdown + hot-topic coverage */
function MasteryTip({ active, payload }) {
  const r = payload?.[0]?.payload;
  if (!active || !r) return null;

  return (
    <div className="mc-tip">
      <div className="mc-tip__head">
        <strong>{r.full}</strong>
        <span className="tag" data-stage={r.stage}>
          {r.stage === 'mains' ? 'IT Mains' : 'Prelims'}
        </span>
      </div>

      <ul>
        {MASTERY_SERIES.map((s) => (
          <li key={s.key}>
            <i className="swatch" style={{ background: stageVar(r.stage), opacity: s.tone }} />
            {s.status}
            <b>{r.counts[s.status] || 0}</b>
          </li>
        ))}
        <li>
          <i className="swatch" style={{ background: 'var(--line-strong)' }} />
          {STATUS_LIST[0]}
          <b>{r.counts[STATUS_LIST[0]] || 0}</b>
        </li>
      </ul>

      <div className="mc-tip__foot">
        <span>
          Ready <b className="num">{r.pct}%</b>
        </span>
        <span className="mc-tip__hot">
          Hot topics{' '}
          <b className="num">
            {r.hotDone}/{r.hotTotal}
          </b>
        </span>
      </div>
    </div>
  );
}

/* Two-line row label on the Y axis: name, then "done/total  pct%" */
function MasteryTick({ x, y, payload, rowMap, chart, narrow, onPick }) {
  const r = rowMap[payload?.value];
  if (!r) return null;

  return (
    <g className="mc-tick" transform={`translate(${x},${y})`} onClick={() => onPick(r.id)}>
      <text
        className="mc-tick__name"
        x={-12}
        y={-3}
        textAnchor="end"
        fill={chart.fg}
        fontSize={narrow ? 11 : 12.5}
        fontWeight={600}
      >
        {r.name}
      </text>
      <text x={-12} y={12} textAnchor="end" fontSize={11}>
        <tspan fill={chart.mute}>
          {r.done}/{r.total}
        </tspan>
        <tspan dx={8} fill={r.stage === 'mains' ? chart.accent : chart.fg} fontWeight={600}>
          {r.pct}%
        </tspan>
      </text>
    </g>
  );
}

function MasteryChart({ statuses, theme, onJumpUnit }) {
  const chart = getChartTheme(theme);
  const warm = theme === 'light' ? '#C2410C' : '#FF9A5C';
  const narrow = useNarrow();

  const [view, setView] = useState('bars');
  const [stage, setStage] = useState('all');
  const [sort, setSort] = useState('order');

  const base = useMemo(
    () => buildMasteryRows(statuses).filter((r) => stage === 'all' || r.stage === stage),
    [statuses, stage]
  );

  const rows = useMemo(() => {
    if (sort === 'weak') return [...base].sort((a, b) => a.pct - b.pct);
    if (sort === 'strong') return [...base].sort((a, b) => b.pct - a.pct);
    return base;
  }, [base, sort]);

  const rowMap = useMemo(() => Object.fromEntries(rows.map((r) => [r.id, r])), [rows]);

  const insight = useMemo(() => {
    const pending = (r) => r.hotTotal - r.hotDone;
    const weakest =
      [...base].sort((a, b) => a.pct - b.pct || pending(b) - pending(a))[0] || null;
    const quickWin =
      [...base].filter((r) => r.pct > 0 && r.pct < 100).sort((a, b) => b.pct - a.pct)[0] || null;
    const hotLeft = base.reduce((sum, r) => sum + pending(r), 0);
    const hotTop = [...base].sort((a, b) => pending(b) - pending(a))[0] || null;
    return { weakest, quickWin, hotLeft, hotTop: hotTop && pending(hotTop) > 0 ? hotTop : null };
  }, [base]);

  const pick = (id) => {
    if (id) onJumpUnit(id);
  };

  const height =
    view === 'bars' ? Math.max(240, rows.length * 40 + 28) : narrow ? 340 : 430;

  return (
    <section className="card mc">
      <div className="row between wrap-row">
        <div>
          <p className="kicker">{rows.length} modules · click a row to open it in Syllabus</p>
          <h2>Syllabus mastery</h2>
        </div>
        <div className="seg" role="group" aria-label="Chart type">
          {[
            ['bars', 'Breakdown'],
            ['radar', 'Radar'],
          ].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Insight tiles: where to spend the next hour */}
      <div className="mc-insights">
        <button
          type="button"
          className="mc-insight"
          disabled={!insight.weakest}
          onClick={() => pick(insight.weakest?.id)}
        >
          <span className="kicker">Weakest module</span>
          <strong>{insight.weakest?.name ?? '—'}</strong>
          <span className="muted small num">
            {insight.weakest ? `${insight.weakest.pct}% ready` : 'No data'}
          </span>
        </button>

        <button
          type="button"
          className="mc-insight"
          disabled={!insight.quickWin}
          onClick={() => pick(insight.quickWin?.id)}
        >
          <span className="kicker">Closest to done</span>
          <strong>{insight.quickWin?.name ?? '—'}</strong>
          <span className="muted small num">
            {insight.quickWin
              ? `${insight.quickWin.total - insight.quickWin.done} topics left`
              : 'Finish a few topics first'}
          </span>
        </button>

        <button
          type="button"
          className="mc-insight mc-insight--hot"
          disabled={!insight.hotTop}
          onClick={() => pick(insight.hotTop?.id)}
        >
          <span className="kicker">Hot topics pending</span>
          <strong className="num">{insight.hotLeft}</strong>
          <span className="muted small">
            {insight.hotTop ? `Most in ${insight.hotTop.name}` : 'All covered'}
          </span>
        </button>
      </div>

      <div className="mc-tools">
        <div className="seg" role="group" aria-label="Stage filter">
          {MASTERY_STAGES.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={stage === id} onClick={() => setStage(id)}>
              {label}
            </button>
          ))}
        </div>

        {view === 'bars' && (
          <div className="seg" role="group" aria-label="Sort order">
            {MASTERY_SORTS.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={sort === id} onClick={() => setSort(id)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="legend small muted mc-legend">
        {view === 'bars' ? (
          <>
            {MASTERY_SERIES.map((s) => (
              <span key={s.key}>
                <i className="swatch" style={{ background: 'var(--fg)', opacity: s.tone }} />
                {s.status}
              </span>
            ))}
            <span>
              <i className="swatch" data-stage="prelims" />
              Prelims
            </span>
            <span>
              <i className="swatch" data-stage="mains" />
              IT Mains
            </span>
          </>
        ) : (
          <>
            <span>
              <i className="swatch" style={{ background: chart.accent }} />
              Mastery
            </span>
            <span>
              <i className="swatch" style={{ background: warm }} />
              Hot-topic coverage
            </span>
          </>
        )}
      </div>

      <motion.div
        key={`${view}-${stage}-${sort}`}
        className="mc-chart"
        data-view={view}
        style={{ height }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          {view === 'bars' ? (
            <BarChart
              data={rows}
              layout="vertical"
              margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
              barCategoryGap={10}
              onClick={(ev) => pick(ev?.activePayload?.[0]?.payload?.id ?? ev?.activeLabel)}
            >
              <CartesianGrid stroke={chart.line} strokeDasharray="2 4" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                unit="%"
                {...chart.axis}
              />
              <YAxis
                type="category"
                dataKey="id"
                width={narrow ? 128 : 172}
                interval={0}
                axisLine={false}
                tickLine={false}
                tick={(p) => (
                  <MasteryTick {...p} rowMap={rowMap} chart={chart} narrow={narrow} onPick={pick} />
                )}
              />
              <Tooltip
                cursor={{ fill: chart.hover, radius: 10 }}
                wrapperStyle={{ outline: 'none', zIndex: 20 }}
                content={<MasteryTip />}
              />

              {MASTERY_SERIES.map((s, i) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.status}
                  stackId="mastery"
                  barSize={16}
                  radius={3}
                  background={i === 0 ? { fill: chart.line, radius: 4 } : undefined}
                  animationDuration={800}
                  animationEasing="ease-out"
                >
                  {rows.map((r) => (
                    <Cell
                      key={r.id}
                      fill={r.stage === 'mains' ? chart.accent : chart.fg}
                      fillOpacity={s.tone}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          ) : (
            <RadarChart data={rows} outerRadius="72%">
              <PolarGrid stroke={chart.line} />
              <PolarAngleAxis
                dataKey="name"
                tick={{ fill: chart.mute, fontSize: narrow ? 9.5 : 11 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tickCount={5}
                axisLine={false}
                tick={{ fill: chart.mute, fontSize: 10 }}
              />
              <Radar
                name="Mastery"
                dataKey="pct"
                stroke={chart.accent}
                fill={chart.accent}
                fillOpacity={0.2}
                strokeWidth={2}
                dot={{ r: 3, fill: chart.accent }}
                animationDuration={800}
              />
              <Radar
                name="Hot topics"
                dataKey="hotPct"
                stroke={warm}
                fill="none"
                strokeWidth={1.8}
                strokeDasharray="4 3"
                animationDuration={800}
              />
              <Tooltip wrapperStyle={{ outline: 'none', zIndex: 20 }} content={<MasteryTip />} />
            </RadarChart>
          )}
        </ResponsiveContainer>
      </motion.div>

      {/* screen-reader summary of the chart */}
      <ul className="sr">
        {rows.map((r) => (
          <li key={r.id}>
            {r.full}: {r.pct}% complete, {r.done} of {r.total} topics
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Header Component ───────── */
function Header({ tab, setTab, onExport, onImport, theme, onTheme, stopwatch }) {
  const c = useCountdown(PRELIMS_TARGET_ISO);
  const fileRef = useRef(null);

  return (
    <header className="masthead">
      <div className="wrap masthead__bar">
        <button className="brand" onClick={() => setTab('overview')}>
          <span className="brand__tag">ASRB · CCE 2026</span>
          <span className="brand__name">ICAR T-3 & T-4 · Information Technology</span>
        </button>

        <div className="row">
          {(stopwatch.running || stopwatch.elapsed > 0) && (
            <button
              className="live-pill num"
              data-active={stopwatch.running}
              onClick={() => setTab('overview')}
              title="Open Study Stopwatch"
            >
              <span className="live-dot" />
              <span>{fmtStopwatch(stopwatch.elapsed)}</span>
            </button>
          )}

          <div className="countdown num" title="Tentative Prelims CBT: February 2027">
            <Icon n="clock" size={13} />
            <span className="countdown__label">Prelims</span>
            <span>
              <b>{String(c.d).padStart(2, '0')}</b>d
            </span>
            <span>
              <b>{String(c.h).padStart(2, '0')}</b>h
            </span>
            <span>
              <b>{String(c.m).padStart(2, '0')}</b>m
            </span>
            <span className="countdown__sec">
              <b>{String(c.s).padStart(2, '0')}</b>s
            </span>
          </div>

          <button
            className="btn btn--sm"
            onClick={onTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title="Toggle Light / Dark theme"
          >
            <Icon n={theme === 'dark' ? 'sun' : 'moon'} size={13} />
            <span className="hide-sm">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <button className="btn btn--sm" onClick={onExport} title="Export progress JSON">
            <Icon n="download" size={13} />
            <span className="hide-sm">Export</span>
          </button>

          <button
            className="btn btn--sm"
            onClick={() => fileRef.current?.click()}
            title="Import backup JSON"
          >
            <Icon n="upload" size={13} />
            <span className="hide-sm">Import</span>
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              onImport(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      <nav className="wrap nav-rail" aria-label="Primary navigation">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              className="nav-tab"
              aria-current={active ? 'page' : undefined}
              onClick={() => setTab(t.id)}
            >
              <Icon n={t.icon} size={14} />
              <span>{t.label}</span>
              {active && (
                <motion.i
                  layoutId="activeNavUnderline"
                  className="nav-tab__rule"
                  transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

/* ───────── Study Stopwatch Card (Starts at 00:00:00, runs until stopped) ───────── */
function StudyStopwatchCard({ studyLogs, stopwatch, onDeleteLog }) {
  const today = todayISO();

  const stats = useMemo(() => {
    const todaySecs = studyLogs
      .filter((l) => l.date === today)
      .reduce((sum, l) => sum + (Number(l.seconds) || 0), 0);
    const totalSecs = studyLogs.reduce((sum, l) => sum + (Number(l.seconds) || 0), 0);
    return { todaySecs, totalSecs };
  }, [studyLogs, today]);

  const recentLogs = studyLogs.slice(-3).reverse();

  return (
    <aside className="card timer-card">
      <div className="row between">
        <div>
          <p className="kicker">Open-Ended Stopwatch</p>
          <h2>Study Focus Timer</h2>
        </div>
        <span className="tag num" data-stage="mains">
          Today {fmtDurationShort(stats.todaySecs + stopwatch.elapsed)}
        </span>
      </div>

      <label className="field-label" htmlFor="study-focus-tag">
        Active Subject
        <select
          id="study-focus-tag"
          className="field"
          value={stopwatch.tag}
          onChange={(e) => stopwatch.setTag(e.target.value)}
        >
          {FOCUS_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <div className="timer-readout" data-running={stopwatch.running}>
        <strong className="serif num">{fmtStopwatch(stopwatch.elapsed)}</strong>
        <span className="muted small">
          {stopwatch.running
            ? `Running · ${stopwatch.tag}`
            : stopwatch.elapsed > 0
            ? 'Paused · Resume or Save Session'
            : 'Starts from 00:00:00 until you stop'}
        </span>
      </div>

      <div className="grid grid--2 grid--tight">
        <button type="button" className="btn btn--accent" onClick={stopwatch.startOrPause}>
          <Icon n={stopwatch.running ? 'pause' : 'play'} size={14} />
          {stopwatch.running ? 'Pause' : stopwatch.elapsed > 0 ? 'Resume' : 'Start'}
        </button>

        <button
          type="button"
          className="btn"
          disabled={stopwatch.elapsed < 1}
          onClick={stopwatch.finishAndSave}
        >
          <Icon n="stop" size={13} />
          Stop & Save
        </button>
      </div>

      {stopwatch.elapsed > 0 && (
        <button type="button" className="btn btn--sm" onClick={stopwatch.reset}>
          <Icon n="reset" size={13} />
          Discard & Reset to 00:00:00
        </button>
      )}

      <div className="timer-log-box">
        <div className="row between">
          <span className="kicker">Recent Study Logs</span>
          <span className="muted small num">Total {fmtDurationShort(stats.totalSecs)}</span>
        </div>

        {recentLogs.length === 0 ? (
          <p className="muted small">No sessions logged yet. Start studying from 00:00:00.</p>
        ) : (
          <ul className="log-list">
            {recentLogs.map((log) => (
              <li key={log.id} className="log-row">
                <div className="log-row__meta">
                  <span className="small">{log.tag}</span>
                  <span className="muted small num">
                    {log.date} · {fmtDurationShort(log.seconds)}
                  </span>
                </div>
                <button
                  className="btn btn--icon"
                  aria-label="Delete study session"
                  onClick={() => onDeleteLog(log.id)}
                >
                  <Icon n="trash" size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

/* ───────── View 1: Overview ───────── */
function Overview({ state, setTab, onJumpUnit, onJumpHotTopics, theme, stopwatch, onDeleteLog }) {
  const modules = useMemo(
    () =>
      SYLLABUS_DATA.map((u) => {
        const done = u.topics.filter((t) => isDone(state.statuses[t.id])).length;
        return {
          id: u.id,
          name: u.shortName,
          full: u.name,
          stage: u.stage,
          done,
          total: u.topics.length,
          pct: pctOf(done, u.topics.length),
        };
      }),
    [state.statuses]
  );

  const totals = useMemo(() => {
    const sum = (stage) =>
      modules
        .filter((m) => !stage || m.stage === stage)
        .reduce((acc, m) => ({ done: acc.done + m.done, total: acc.total + m.total }), {
          done: 0,
          total: 0,
        });

    const allTopics = SYLLABUS_DATA.flatMap((u) => u.topics);
    const hotTopics = allTopics.filter((t) => Boolean(HOT_TOPICS[t.id]));
    const hotDone = hotTopics.filter((t) => isDone(state.statuses[t.id])).length;
    const mainsScores = state.mocks.filter((m) => m.mode === 'mains').map((m) => scoreMock(m).net);

    return {
      all: sum(null),
      prelims: sum('prelims'),
      mains: sum('mains'),
      hot: { done: hotDone, total: hotTopics.length },
      bestMains: mainsScores.length ? Math.max(...mainsScores) : null,
    };
  }, [modules, state.statuses, state.mocks]);

  const kpis = [
    { label: 'Overall Mastery', stage: null, ...totals.all },
    { label: 'Stage 1 · Prelims', stage: 'prelims', ...totals.prelims },
    { label: 'Stage 2 · IT Mains', stage: 'mains', ...totals.mains },
  ];

  return (
    <div className="stack">
      {/* Editorial Intro + Official 3-Stage Strip */}
      <section className="hero-band">
        <div className="hero-band__head">
          <div>
            <p className="kicker">Agricultural Scientists Recruitment Board · Advt. 08/2026</p>
            <h1>Command Overview</h1>
          </div>
          <p className="muted small hero-band__meta">
            Group 10: Information Technology · Total 1,393 Posts (T-3: 1,254 · T-4: 139)
          </p>
        </div>

        <div className="grid grid--3">
          {EXAM_STAGES.map((item) => (
            <article key={item.title} className="card stage-card" data-stage={item.stage}>
              <p className="kicker">{item.kicker}</p>
              <h3>{item.title}</h3>
              <p className="stage-card__metric num">{item.metric}</p>
              <p className="muted small">{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 4 Bento KPI Cards */}
      <section className="grid grid--4" aria-label="Key preparation metrics">
        {kpis.map((k) => {
          const pct = pctOf(k.done, k.total);
          return (
            <div key={k.label} className="card kpi-card" data-stage={k.stage || 'all'}>
              <span className="kicker">{k.label}</span>
              <div className="kpi-card__row">
                <strong className="serif num kpi-card__val">{pct}%</strong>
                <span className="muted small num">
                  {k.done}/{k.total} topics
                </span>
              </div>
              <ProgressBar pct={pct} />
            </div>
          );
        })}

        <div className="card kpi-card" data-stage="mains">
          <div className="row between">
            <span className="kicker">Hot Topics Mastery</span>
            <span className="muted small num">Best Mains: {totals.bestMains ?? '—'}/300</span>
          </div>
          <div className="kpi-card__row">
            <strong className="serif num kpi-card__val">
              {pctOf(totals.hot.done, totals.hot.total)}%
            </strong>
            <span className="muted small num">
              {totals.hot.done}/{totals.hot.total} high-yield
            </span>
          </div>
          <button className="text-link" onClick={onJumpHotTopics}>
            Review Hot Topics <Icon n="arrow" size={13} />
          </button>
        </div>
      </section>

      {/* Mastery chart + Open-Ended Stopwatch Bento */}
      <section className="split">
        <MasteryChart statuses={state.statuses} theme={theme} onJumpUnit={onJumpUnit} />

        <StudyStopwatchCard
          studyLogs={state.studyLogs}
          stopwatch={stopwatch}
          onDeleteLog={onDeleteLog}
        />
      </section>

      {/* Official Pattern & Rules Table */}
      <section className="card">
        <div className="row between wrap-row">
          <div>
            <p className="kicker">Reference Specification</p>
            <h2>Exam Pattern & Qualifying Thresholds</h2>
          </div>
          <button className="btn btn--sm" onClick={() => setTab('pyq')}>
            <Icon n="book" size={13} />
            Open PYQ & Question Guide
          </button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Stage 1 · Prelims CBT</th>
                <th>Stage 2 · IT Mains CBT</th>
              </tr>
            </thead>
            <tbody>
              {PATTERN_ROWS.map(([param, pre, mains]) => (
                <tr key={param}>
                  <td className="muted">{param}</td>
                  <td>{pre}</td>
                  <td>
                    <strong>{mains}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="muted small card-foot">
          <strong>Pay Scale:</strong> T-3 Level 5 (₹29,200–₹92,300) · T-4 Level 6
          (₹35,400–₹1,12,400). <strong>Tie-Breaker:</strong> Higher Prelims Score → Higher Quant
          Aptitude Score → Older Age.
        </p>
      </section>
    </div>
  );
}

/* ───────── View 2: Syllabus Tracker (With Hot Topics & Exam Hints) ───────── */
function Syllabus({
  state,
  setState,
  focusUnitId,
  initialHotOnly,
  onClearFocusUnit,
}) {
  const [stage, setStage] = useState('all');
  const [status, setStatus] = useState('all');
  const [onlyHot, setOnlyHot] = useState(() => Boolean(initialHotOnly));
  const [onlyNotes, setOnlyNotes] = useState(false);
  const [query, setQuery] = useState('');
  const [openUnits, setOpenUnits] = useState(() =>
    focusUnitId ? new Set(['pre-4', 'm-1', focusUnitId]) : new Set(['pre-4', 'm-1'])
  );
  const [openNotes, setOpenNotes] = useState(() => new Set());

  useEffect(() => {
    if (!focusUnitId) return undefined;
    const timer = setTimeout(() => {
      document.getElementById(`unit-${focusUnitId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      onClearFocusUnit();
    }, 80);
    return () => clearTimeout(timer);
  }, [focusUnitId, onClearFocusUnit]);

  const toggleSet = (setter, id) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const statusOf = (id) => state.statuses[id] || STATUS_LIST[0];

  const cycleStatus = (id) =>
    setState((s) => {
      const cur = s.statuses[id] || STATUS_LIST[0];
      const next = STATUS_LIST[(STATUS_LIST.indexOf(cur) + 1) % STATUS_LIST.length];
      return { ...s, statuses: { ...s.statuses, [id]: next } };
    });

  const updateNote = (id, val) =>
    setState((s) => ({ ...s, notes: { ...s.notes, [id]: val } }));

  const filteredUnits = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return SYLLABUS_DATA.filter((u) => stage === 'all' || u.stage === stage)
      .map((u) => ({
        ...u,
        shown: u.topics.filter((t) => {
          const st = state.statuses[t.id] || STATUS_LIST[0];
          const hasNote = (state.notes[t.id] || '').trim().length > 0;
          const isHot = Boolean(HOT_TOPICS[t.id]);
          const matchStatus = status === 'all' || st === status;
          const matchHot = !onlyHot || isHot;
          const matchNote = !onlyNotes || hasNote;
          const matchQuery =
            !needle ||
            t.title.toLowerCase().includes(needle) ||
            u.name.toLowerCase().includes(needle) ||
            (HOT_TOPICS[t.id] || '').toLowerCase().includes(needle);
          return matchStatus && matchHot && matchNote && matchQuery;
        }),
      }))
      .filter((u) => u.shown.length > 0);
  }, [stage, status, onlyHot, onlyNotes, query, state.statuses, state.notes]);

  const totalVisibleTopics = filteredUnits.reduce((sum, u) => sum + u.shown.length, 0);
  const isFiltering = query.trim() !== '' || status !== 'all' || onlyHot || onlyNotes;

  const clearFilters = () => {
    setStage('all');
    setStatus('all');
    setOnlyHot(false);
    setOnlyNotes(false);
    setQuery('');
  };

  return (
    <div className="stack">
      <div className="row between wrap-row">
        <div>
          <p className="kicker">Official ASRB ICAR CCE 2026 Syllabus · High-Yield Topics Tagged</p>
          <h1>Syllabus Tracker</h1>
        </div>
        <div className="row">
          <span className="muted small num">{totalVisibleTopics} topics shown</span>
          <button
            className="btn btn--sm"
            onClick={() => setOpenUnits(new Set(SYLLABUS_DATA.map((u) => u.id)))}
          >
            Expand All
          </button>
          <button className="btn btn--sm" onClick={() => setOpenUnits(new Set())}>
            Collapse All
          </button>
        </div>
      </div>

      <div className="card stack stack--tight">
        <div className="row between wrap-row">
          <div className="row wrap-row">
            {[
              ['all', 'All Modules (14)'],
              ['prelims', 'Stage 1 · Prelims (4)'],
              ['mains', 'Stage 2 · IT Mains (10)'],
            ].map(([id, label]) => (
              <button
                key={id}
                className="btn btn--sm"
                aria-pressed={stage === id}
                onClick={() => setStage(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="row wrap-row">
            <button
              className="btn btn--sm"
              aria-pressed={onlyHot}
              onClick={() => setOnlyHot((v) => !v)}
            >
              <Icon n="flame" size={12} />
              Hot Topics Only ({Object.keys(HOT_TOPICS).length})
            </button>
            <button
              className="btn btn--sm"
              aria-pressed={onlyNotes}
              onClick={() => setOnlyNotes((v) => !v)}
            >
              <Icon n="note" size={12} />
              With Notes
            </button>
          </div>
        </div>

        <div className="toolbar">
          <label className="search-wrap">
            <Icon n="search" size={14} />
            <input
              type="search"
              className="field"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic or exam tip (e.g., Banker's Algorithm, BCNF, Seeds Act, chmod)..."
              aria-label="Search syllabus topics"
            />
          </label>

          <div className="row wrap-row">
            {['all', ...STATUS_LIST].map((s) => (
              <button
                key={s}
                className="btn btn--sm"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
              >
                {s === 'all' ? 'All Status' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredUnits.length === 0 && (
        <div className="card empty">
          <p>No syllabus topics match the current filters.</p>
          <button className="btn btn--sm" onClick={clearFilters}>
            Reset Filters
          </button>
        </div>
      )}

      <div className="stack stack--tight">
        {filteredUnits.map((u) => {
          const isOpen = openUnits.has(u.id) || isFiltering;
          const done = u.topics.filter((t) => isDone(statusOf(t.id))).length;
          const hotCount = u.topics.filter((t) => Boolean(HOT_TOPICS[t.id])).length;
          const pct = pctOf(done, u.topics.length);

          return (
            <section
              key={u.id}
              id={`unit-${u.id}`}
              className="card unit-card"
              data-stage={u.stage}
            >
              <button
                className="unit-head"
                aria-expanded={isOpen}
                onClick={() => toggleSet(setOpenUnits, u.id)}
              >
                <span className="tag" data-stage={u.stage}>
                  {u.code}
                </span>
                <span className="unit-head__title">{u.name}</span>
                {hotCount > 0 && (
                  <span className="hot-count hide-sm num">{hotCount} hot</span>
                )}
                <span className="muted small num">
                  {done}/{u.topics.length}
                </span>
                <span className="hide-sm unit-head__meter">
                  <ProgressBar pct={pct} />
                </span>
                <span className="chev" data-open={isOpen}>
                  <Icon n="down" size={16} />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    className="unit-body"
                  >
                    {u.shown.map((t) => {
                      const st = statusOf(t.id);
                      const note = state.notes[t.id] || '';
                      const hasNote = note.trim().length > 0;
                      const showNote = openNotes.has(t.id);
                      const hotTip = HOT_TOPICS[t.id];

                      return (
                        <div key={t.id} className="topic-row">
                          <div className="topic-row__main">
                            <div className="topic-info">
                              <span className="topic-title" data-status={st}>
                                {st === 'Mastered' && <Icon n="check" size={14} />}
                                <span>{t.title}</span>
                                {hotTip && (
                                  <span className="hot-badge">
                                    <Icon n="flame" size={11} />
                                    HOT
                                  </span>
                                )}
                              </span>
                              {hotTip && (
                                <p className="topic-tip small muted">
                                  <strong>Exam Focus:</strong> {hotTip}
                                </p>
                              )}
                            </div>

                            <div className="row">
                              <button
                                className="status-pill"
                                data-status={st}
                                onClick={() => cycleStatus(t.id)}
                                title="Click to advance mastery status"
                              >
                                {st}
                              </button>
                              <button
                                className="btn btn--sm"
                                aria-pressed={showNote}
                                data-has={hasNote}
                                onClick={() => toggleSet(setOpenNotes, t.id)}
                              >
                                <Icon n="note" size={12} />
                                {hasNote ? 'Note' : 'Add Note'}
                              </button>
                            </div>
                          </div>

                          {showNote && (
                            <textarea
                              className="field topic-note"
                              rows={3}
                              value={note}
                              onChange={(e) => updateNote(t.id, e.target.value)}
                              placeholder="Write key formulas, edge cases, or revision links..."
                            />
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── View 3: PYQ & Question Pattern Guide ───────── */
function PyqPatternView({ onJumpHotTopics }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const pickOption = (qId, idx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  const resetQuiz = () => setSelectedAnswers({});

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = SAMPLE_PRACTICE_QS.filter(
    (q) => selectedAnswers[q.id] === q.answer
  ).length;

  return (
    <div className="stack">
      <div className="row between wrap-row">
        <div>
          <p className="kicker">Exam Intelligence · Question Archetypes & Weightage</p>
          <h1>PYQ & Question Pattern Guide</h1>
        </div>
        <button className="btn btn--accent btn--sm" onClick={onJumpHotTopics}>
          <Icon n="flame" size={13} />
          Filter Hot Topics in Syllabus
        </button>
      </div>

      {/* Honest Data Transparency Notice */}
      <div className="card notice-box">
        <Icon n="alert" size={16} />
        <div className="small">
          <strong>Accuracy Note on PYQs:</strong> ASRB CCE 2026 introduces a unified T-3/T-4 IT
          syllabus (including modern topics like Flutter/React Native, Transformers & LLMs), so
          exact past papers for this exact 2026 IT Mains syllabus are not yet published. The
          question archetypes and priority tiers below are compiled from{' '}
          <strong>verified ASRB/ICAR CBT trends</strong> (ARS/NET Prelims, IARI Technical T-1) and{' '}
          <strong>comparable Govt. IT Officer CBTs</strong> (NIC STA/Scientist-B, NIELIT, ISRO CS).
        </div>
      </div>

      {/* Stage 1 & Stage 2 Question Archetypes */}
      <section className="grid grid--2 planner-grid">
        {QUESTION_ARCHETYPES.map((group) => (
          <div key={group.stage} className="card stack stack--tight" data-stage={group.stage}>
            <div className="row between wrap-row">
              <h2>{group.title}</h2>
              <span className="tag num" data-stage={group.stage}>
                {group.pace}
              </span>
            </div>

            <div className="archetype-list">
              {group.items.map((item) => (
                <div key={item.type} className="archetype-item">
                  <div className="row between wrap-row">
                    <strong>{item.type}</strong>
                    <span className="muted small num">{item.share}</span>
                  </div>
                  <p className="muted small">{item.pattern}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Priority & Negative-Marking Trap Matrix */}
      <section className="card">
        <div>
          <p className="kicker">Preparation ROI & Common Mistakes</p>
          <h2>Subject Priority Matrix & Traps</h2>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Module Cluster</th>
                <th>Priority Tier</th>
                <th>Highest-Yield Subtopics</th>
                <th>Common −1 / −0.25 Traps</th>
              </tr>
            </thead>
            <tbody>
              {PRIORITY_MATRIX.map((row) => (
                <tr key={row.module}>
                  <td>
                    <strong>{row.module}</strong>
                  </td>
                  <td>
                    <span
                      className="tag"
                      data-stage={row.tier.startsWith('Tier 1') ? 'mains' : 'prelims'}
                    >
                      {row.tier}
                    </span>
                  </td>
                  <td className="small">{row.focus}</td>
                  <td className="small muted">{row.trap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Representative Sample Questions */}
      <section className="card stack stack--tight">
        <div className="row between wrap-row">
          <div>
            <p className="kicker">Illustrative Practice Samples (Not Official Past Papers)</p>
            <h2>Test Yourself on Expected Question Styles</h2>
          </div>
          <div className="row">
            <span className="tag num" data-stage="mains">
              Score: {correctCount}/{answeredCount || SAMPLE_PRACTICE_QS.length}
            </span>
            {answeredCount > 0 && (
              <button className="btn btn--sm" onClick={resetQuiz}>
                <Icon n="reset" size={12} />
                Retry
              </button>
            )}
          </div>
        </div>

        <div className="grid grid--2 planner-grid">
          {SAMPLE_PRACTICE_QS.map((item, qIdx) => {
            const picked = selectedAnswers[item.id];
            const revealed = picked !== undefined;
            return (
              <article key={item.id} className="sample-q" data-stage={item.stage}>
                <div className="row between">
                  <span className="kicker">
                    Q{qIdx + 1} · {item.unit}
                  </span>
                  <span className="tag" data-stage={item.stage}>
                    {item.stage === 'mains' ? 'Mains +3/−1' : 'Prelims +1/−0.25'}
                  </span>
                </div>

                <p className="sample-q__text">{item.q}</p>

                <div className="sample-q__opts">
                  {item.options.map((opt, idx) => {
                    let stateAttr = 'idle';
                    if (revealed) {
                      if (idx === item.answer) stateAttr = 'correct';
                      else if (idx === picked) stateAttr = 'wrong';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className="opt-btn"
                        data-state={stateAttr}
                        disabled={revealed}
                        onClick={() => pickOption(item.id, idx)}
                      >
                        <span className="opt-btn__key num">{String.fromCharCode(65 + idx)}</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {revealed && (
                  <p className="sample-q__exp small">
                    <strong>{picked === item.answer ? 'Correct:' : 'Explanation:'}</strong>{' '}
                    {item.explanation}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/* ───────── View 4: Mock Test Lab ───────── */
const blankMock = (mode) => ({
  mode,
  title: '',
  date: todayISO(),
  correct: '',
  wrong: '',
  time: mode === 'mains' ? 110 : 55,
  notes: '',
});

function Mocks({ state, setState, notify, theme }) {
  const chart = getChartTheme(theme);
  const [form, setForm] = useState(() => blankMock('mains'));
  const [err, setErr] = useState('');
  const [filter, setFilter] = useState('all');

  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const isMains = form.mode === 'mains';
  const maxTime = isMains ? 120 : 60;
  const live = scoreMock({
    mode: form.mode,
    correct: clamp(form.correct),
    wrong: clamp(form.wrong),
  });

  const scored = useMemo(
    () => state.mocks.map((m) => ({ ...m, ...scoreMock(m) })),
    [state.mocks]
  );

  const summary = useMemo(() => {
    const pre = scored.filter((m) => m.mode === 'prelims');
    const mains = scored.filter((m) => m.mode === 'mains');
    const avg = (arr, fn) =>
      arr.length ? +(arr.reduce((s, x) => s + fn(x), 0) / arr.length).toFixed(1) : null;
    return {
      total: scored.length,
      avgPre: avg(pre, (m) => m.net),
      avgMains: avg(mains, (m) => m.net),
      avgAcc: avg(scored, (m) => m.acc),
    };
  }, [scored]);

  const shown = filter === 'all' ? scored : scored.filter((m) => m.mode === filter);

  const handleSubmit = (e) => {
    e.preventDefault();
    const time = Number(form.time) || 0;
    const correct = Number(form.correct);
    const wrong = Number(form.wrong);
    if (!Number.isInteger(correct) || !Number.isInteger(wrong) || correct < 0 || wrong < 0) {
      return setErr('Correct and Wrong must be whole numbers of 0 or more.');
    }
    if (correct > 100 || wrong > 100) {
      return setErr('Correct or Wrong cannot exceed 100 questions.');
    }
    if (!form.title.trim()) return setErr('Enter a test name or source.');
    if (live.attempted < 1 || live.attempted > 100) {
      return setErr('Correct + Wrong must be between 1 and 100.');
    }
    if (time < 1 || time > maxTime) {
      return setErr(`Time taken must be between 1 and ${maxTime} minutes.`);
    }

    setErr('');
    const entry = {
      id: `mock-${Date.now()}`,
      mode: form.mode,
      title: form.title.trim(),
      date: form.date,
      correct: clamp(form.correct),
      wrong: clamp(form.wrong),
      timeTaken: time,
      notes: form.notes.trim(),
    };
    setState((s) => ({ ...s, mocks: [...s.mocks, entry] }));
    setForm((prev) => ({ ...blankMock(prev.mode), date: prev.date }));
    notify(`Saved mock: ${live.net}/${live.max} (${live.pct}%)`);
    return undefined;
  };

  const handleDelete = (id) => {
    const snapshot = state.mocks;
    setState((s) => ({ ...s, mocks: s.mocks.filter((m) => m.id !== id) }));
    notify('Mock attempt deleted.', {
      actionLabel: 'Undo',
      onAction: () => setState((s) => ({ ...s, mocks: snapshot })),
    });
  };

  return (
    <div className="stack">
      <div>
        <p className="kicker">Dual-Stage Negative Marking Engine</p>
        <h1>Mock Test Lab</h1>
      </div>

      {/* Compact Mock Telemetry Strip */}
      <section className="grid grid--4">
        <div className="card stat-mini">
          <span className="kicker">Total Logged</span>
          <strong className="serif num">{summary.total}</strong>
        </div>
        <div className="card stat-mini" data-stage="prelims">
          <span className="kicker">Avg Prelims Net</span>
          <strong className="serif num">
            {summary.avgPre ?? '—'}
            <small>/100</small>
          </strong>
        </div>
        <div className="card stat-mini" data-stage="mains">
          <span className="kicker">Avg IT Mains Net</span>
          <strong className="serif num">
            {summary.avgMains ?? '—'}
            <small>/300</small>
          </strong>
        </div>
        <div className="card stat-mini">
          <span className="kicker">Overall Accuracy</span>
          <strong className="serif num">
            {summary.avgAcc !== null ? `${summary.avgAcc}%` : '—'}
          </strong>
        </div>
      </section>

      <div className="split split--form">
        {/* Entry Form */}
        <form className="card stack stack--tight" onSubmit={handleSubmit}>
          <div className="grid grid--2 grid--tight">
            {[
              ['prelims', 'Stage 1 · Prelims', '100 Qs · +1 / −0.25'],
              ['mains', 'Stage 2 · IT Mains', '100 Qs · +3 / −1'],
            ].map(([id, title, sub]) => (
              <button
                type="button"
                key={id}
                className="mode-btn"
                data-stage={id}
                aria-pressed={form.mode === id}
                onClick={() => {
                  setForm(blankMock(id));
                  setErr('');
                }}
              >
                <strong>{title}</strong>
                <span className="muted small num">{sub}</span>
              </button>
            ))}
          </div>

          <label className="field-label">
            Test Name or Source
            <input
              className="field"
              value={form.title}
              onChange={setField('title')}
              placeholder={isMains ? 'e.g., IT Mains Full Mock #02' : 'e.g., Prelims CBT Mock #02'}
            />
          </label>

          <div className="grid grid--2 grid--tight">
            <label className="field-label">
              Date
              <input type="date" className="field num" value={form.date} onChange={setField('date')} />
            </label>
            <label className="field-label">
              Time Taken (Max {maxTime}m)
              <input
                type="number"
                min={1}
                max={maxTime}
                className="field num"
                value={form.time}
                onChange={setField('time')}
              />
            </label>
          </div>

          <div className="grid grid--3 grid--tight">
            <label className="field-label">
              Correct
              <input
                type="number"
                min={0}
                max={100}
                className="field num"
                placeholder="0"
                value={form.correct}
                onChange={setField('correct')}
              />
            </label>
            <label className="field-label">
              Wrong
              <input
                type="number"
                min={0}
                max={100}
                className="field num"
                placeholder="0"
                value={form.wrong}
                onChange={setField('wrong')}
              />
            </label>
            <label className="field-label">
              Skipped
              <output className="field num">{live.left}</output>
            </label>
          </div>

          <label className="field-label">
            Error Analysis & Weak Topics
            <textarea
              className="field"
              rows={2}
              value={form.notes}
              onChange={setField('notes')}
              placeholder="Note silly mistakes, negative marking traps, or slow sections..."
            />
          </label>

          <div className="score-preview">
            <div className="score-preview__grid">
              <div>
                <span className="muted small">Net Score</span>
                <strong className="serif num">
                  {live.net}/{live.max}
                </strong>
              </div>
              <div>
                <span className="muted small">Percentage</span>
                <strong className="serif num">{live.pct}%</strong>
              </div>
              <div>
                <span className="muted small">Accuracy</span>
                <strong className="serif num">{live.acc}%</strong>
              </div>
            </div>

            <div className="row wrap-row score-preview__cut">
              <span className="muted small">Qualifying Check</span>
              {[
                ['UR 30%', 30],
                ['OBC/EWS 25%', 25],
              ].map(([label, minPct]) => (
                <span key={label} className="tag" data-pass={live.pct >= minPct}>
                  {label} · {live.pct >= minPct ? 'Pass' : 'Below'}
                </span>
              ))}
            </div>
          </div>

          {err && (
            <p className="err-msg" role="alert">
              <Icon n="alert" size={14} />
              {err}
            </p>
          )}

          <button type="submit" className="btn btn--accent">
            <Icon n="plus" size={14} />
            Log Mock Attempt
          </button>
        </form>

        {/* Trend Chart + History */}
        <div className="stack">
          <section className="card">
            <div className="row between wrap-row">
              <div>
                <p className="kicker">Performance Trajectory</p>
                <h2>Score % vs Accuracy %</h2>
              </div>
              <div className="row">
                {['all', 'prelims', 'mains'].map((f) => (
                  <button
                    key={f}
                    className="btn btn--sm"
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                  >
                    {f === 'all' ? 'All' : f === 'prelims' ? 'Prelims' : 'IT Mains'}
                  </button>
                ))}
              </div>
            </div>

            {shown.length === 0 ? (
              <div className="empty">No mock attempts recorded for this stage yet.</div>
            ) : (
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={shown.map((m, i) => ({ ...m, label: `#${i + 1}` }))}
                    margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid stroke={chart.line} strokeDasharray="2 4" vertical={false} />
                    <XAxis dataKey="label" {...chart.axis} />
                    <YAxis domain={[0, 100]} unit="%" {...chart.axis} />
                    <Tooltip {...chart.tooltip} />
                    <Line
                      type="monotone"
                      dataKey="pct"
                      name="Score %"
                      stroke={chart.accent}
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: chart.accent, stroke: chart.bg, strokeWidth: 1.5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="acc"
                      name="Accuracy %"
                      stroke={chart.fg}
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                      dot={{ r: 3, fill: chart.fg }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Logged History</h2>
            {shown.length === 0 ? (
              <p className="muted small">Log your first Prelims or IT Mains attempt on the left.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Stage</th>
                      <th className="r">Net</th>
                      <th className="r">Acc</th>
                      <th className="r">Time</th>
                      <th className="r">
                        <span className="sr">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.title}</strong>
                          <div className="muted small">
                            {m.date}
                            {m.notes ? ` · ${m.notes}` : ''}
                          </div>
                        </td>
                        <td>
                          <span className="tag" data-stage={m.mode}>
                            {m.mode === 'mains' ? 'Mains' : 'Prelims'}
                          </span>
                        </td>
                        <td className="r num">
                          <strong>
                            {m.net}/{m.max}
                          </strong>
                        </td>
                        <td className="r num muted">{m.acc}%</td>
                        <td className="r num muted">{m.timeTaken}m</td>
                        <td className="r">
                          <button
                            className="btn btn--icon"
                            onClick={() => handleDelete(m.id)}
                            aria-label={`Delete ${m.title}`}
                          >
                            <Icon n="trash" size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/* ───────── View 5: 8-Week Study Planner ───────── */
function Planner({ state, setState, notify }) {
  const [drafts, setDrafts] = useState({});
  const [stageFilter, setStageFilter] = useState('all');

  const patchWeek = (weekId, updater) =>
    setState((s) => ({
      ...s,
      sprintWeeks: s.sprintWeeks.map((w) =>
        w.id === weekId ? { ...w, tasks: updater(w.tasks) } : w
      ),
    }));

  const setDraft = (weekId, key, val) =>
    setDrafts((prev) => ({ ...prev, [weekId]: { ...prev[weekId], [key]: val } }));

  const addTask = (weekId) => {
    const cur = drafts[weekId] || {};
    const text = (cur.text || '').trim();
    if (!text) return;
    const chosenStage = cur.stage || 'mains';
    patchWeek(weekId, (tasks) => [
      ...tasks,
      { id: `${weekId}-${Date.now()}`, stage: chosenStage, text, done: false },
    ]);
    setDrafts((prev) => ({ ...prev, [weekId]: { stage: chosenStage, text: '' } }));
    notify('Task added to roadmap.');
  };

  const deleteTask = (weekId, taskId) => {
    const snapshot = state.sprintWeeks;
    patchWeek(weekId, (tasks) => tasks.filter((x) => x.id !== taskId));
    notify('Task removed.', {
      actionLabel: 'Undo',
      onAction: () => setState((s) => ({ ...s, sprintWeeks: snapshot })),
    });
  };

  const overall = useMemo(() => {
    const all = state.sprintWeeks.flatMap((w) => w.tasks);
    const done = all.filter((t) => t.done).length;
    return { done, total: all.length, pct: pctOf(done, all.length) };
  }, [state.sprintWeeks]);

  return (
    <div className="stack">
      <div className="row between wrap-row">
        <div>
          <p className="kicker">Dual-Track Execution Schedule</p>
          <h1>8-Week Study Planner</h1>
        </div>

        <div className="row wrap-row">
          {[
            ['all', 'All Tasks'],
            ['prelims', 'Prelims'],
            ['mains', 'IT Mains'],
          ].map(([id, label]) => (
            <button
              key={id}
              className="btn btn--sm"
              aria-pressed={stageFilter === id}
              onClick={() => setStageFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Overall Roadmap Progress Banner */}
      <div className="card roadmap-summary" data-stage="mains">
        <div className="row between wrap-row">
          <span className="kicker">Overall Sprint Completion</span>
          <strong className="num small">
            {overall.done} of {overall.total} milestones ({overall.pct}%)
          </strong>
        </div>
        <ProgressBar pct={overall.pct} />
      </div>

      <div className="grid grid--2 planner-grid">
        {state.sprintWeeks.map((week) => {
          const visibleTasks =
            stageFilter === 'all'
              ? week.tasks
              : week.tasks.filter((t) => t.stage === stageFilter);
          const done = week.tasks.filter((t) => t.done).length;
          const pct = pctOf(done, week.tasks.length);
          const dr = drafts[week.id] || {};

          return (
            <section key={week.id} className="card week-card" data-stage="mains">
              <div className="week-card__top">
                <div className="row between">
                  <span className="kicker num">{week.weekNum}</span>
                  <span className="small num muted">
                    {done}/{week.tasks.length} · <strong>{pct}%</strong>
                  </span>
                </div>
                <h2>{week.title}</h2>
                <ProgressBar pct={pct} />
              </div>

              <ul className="task-list">
                {visibleTasks.length === 0 ? (
                  <li className="muted small">No tasks for this stage filter.</li>
                ) : (
                  visibleTasks.map((t) => (
                    <li key={t.id} className="task-item" data-done={t.done}>
                      <label>
                        <input
                          type="checkbox"
                          checked={t.done}
                          onChange={() =>
                            patchWeek(week.id, (tasks) =>
                              tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))
                            )
                          }
                        />
                        <span className="checkbox-ui">
                          <Icon n="check" size={11} />
                        </span>
                        <span className="task-item__content">
                          <span className="task-item__text">{t.text}</span>
                          <span className="tag" data-stage={t.stage}>
                            {t.stage === 'prelims' ? 'Prelims' : 'IT Mains'}
                          </span>
                        </span>
                      </label>
                      <button
                        className="btn btn--icon"
                        aria-label="Delete task"
                        onClick={() => deleteTask(week.id, t.id)}
                      >
                        <Icon n="trash" size={13} />
                      </button>
                    </li>
                  ))
                )}
              </ul>

              <div className="add-task">
                <select
                  className="field"
                  aria-label="Task stage"
                  value={dr.stage || 'mains'}
                  onChange={(e) => setDraft(week.id, 'stage', e.target.value)}
                >
                  <option value="mains">Mains</option>
                  <option value="prelims">Prelims</option>
                </select>
                <input
                  className="field"
                  placeholder="Add custom milestone..."
                  value={dr.text || ''}
                  onChange={(e) => setDraft(week.id, 'text', e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTask(week.id);
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn--accent btn--icon"
                  aria-label="Add task"
                  onClick={() => addTask(week.id)}
                >
                  <Icon n="plus" size={14} />
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── Root App Shell ───────── */
export default function App() {
  const [state, setState] = useState(loadSavedState);
  const [tab, setTab] = useState('overview');
  const [focusUnitId, setFocusUnitId] = useState(null);
  const [jumpHotOnly, setJumpHotOnly] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const stateRef = useRef(state);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    stateRef.current = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }, [state]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Keyboard shortcuts: 1-5 to switch views when not typing in an input
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey) {
        return;
      }
      const match = TABS.find((t) => t.key === e.key);
      if (match) setTab(match.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((msg, opts = {}) => {
    setToast({ msg, ...opts });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), opts.onAction ? 4500 : 2800);
  }, []);

  const handleSaveStudySession = useCallback(
    (seconds, tag) => {
      const entry = {
        id: `log-${Date.now()}`,
        date: todayISO(),
        tag,
        seconds,
      };
      setState((s) => ({
        ...s,
        studyLogs: [...s.studyLogs, entry],
      }));
      notify(`Saved ${fmtDurationShort(seconds)} · ${tag}`);
    },
    [notify]
  );

  // Side effects (toast) stay outside the state updater so they never run twice.
  const handleDeleteStudyLog = useCallback(
    (id) => {
      const removed = stateRef.current.studyLogs.find((l) => l.id === id);
      if (!removed) return;
      setState((s) => ({ ...s, studyLogs: s.studyLogs.filter((l) => l.id !== id) }));
      notify('Study session deleted.', {
        actionLabel: 'Undo',
        onAction: () =>
          setState((cur) => ({
            ...cur,
            studyLogs: [...cur.studyLogs, removed].sort((a, b) =>
              String(a.id).localeCompare(String(b.id))
            ),
          })),
      });
    },
    [notify]
  );

  const stopwatch = useStopwatch(handleSaveStudySession);

  const handleJumpUnit = useCallback((unitId) => {
    setFocusUnitId(unitId);
    setTab('syllabus');
  }, []);

  const handleJumpHotTopics = useCallback(() => {
    setJumpHotOnly(true);
    setTab('syllabus');
  }, []);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `asrb-icar-it-backup-${todayISO()}.json`,
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Progress backup exported as JSON.');
  };

  const importJson = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('Invalid');
        setState(normalizeState(parsed));
        notify('Backup restored successfully.');
      } catch {
        notify('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="app" data-theme={theme}>
      <Header
        tab={tab}
        setTab={setTab}
        onExport={exportJson}
        onImport={importJson}
        theme={theme}
        onTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        stopwatch={stopwatch}
      />

      <AnimatePresence mode="wait">
        <motion.main
          key={tab}
          className="wrap page"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {tab === 'overview' && (
            <Overview
              state={state}
              setTab={setTab}
              onJumpUnit={handleJumpUnit}
              onJumpHotTopics={handleJumpHotTopics}
              theme={theme}
              stopwatch={stopwatch}
              onDeleteLog={handleDeleteStudyLog}
            />
          )}
          {tab === 'syllabus' && (
            <Syllabus
              key={`${focusUnitId || 'none'}-${jumpHotOnly ? 'hot' : 'all'}`}
              state={state}
              setState={setState}
              focusUnitId={focusUnitId}
              initialHotOnly={jumpHotOnly}
              onClearFocusUnit={() => setFocusUnitId(null)}
              onClearHotOnly={() => setJumpHotOnly(false)}
            />
          )}
          {tab === 'pyq' && <PyqPatternView onJumpHotTopics={handleJumpHotTopics} />}
          {tab === 'mocks' && (
            <Mocks state={state} setState={setState} notify={notify} theme={theme} />
          )}
          {tab === 'planner' && <Planner state={state} setState={setState} notify={notify} />}
        </motion.main>
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <span>{toast.msg}</span>
            {toast.onAction && (
              <button
                className="toast__action"
                onClick={() => {
                  toast.onAction();
                  setToast(null);
                }}
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              className="toast__close"
              aria-label="Dismiss notification"
              onClick={() => setToast(null)}
            >
              <Icon n="x" size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}