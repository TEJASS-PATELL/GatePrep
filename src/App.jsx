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
} from 'recharts';
import './App.css';
import {
  STATUS_LIST,
  SYLLABUS_DATA,
  INITIAL_SPRINT_WEEKS,
  SAMPLE_MOCKS,
  POMODORO_PRESETS,
  PRELIMS_TARGET_ISO,
  STORAGE_KEY,
} from './data';

/* ───────── Theme Tokens for Recharts (Synced with App.css) ───────── */
const THEME_KEY = `${STORAGE_KEY}_theme`;

const getChartTheme = (theme) => {
  const isLight = theme === 'light';
  const fg = isLight ? '#141413' : '#F2F0E9';
  const bg = isLight ? '#F6F4EE' : '#0F0F0E';
  const accent = isLight ? '#0b3584' : '#12A874';
  const line = isLight ? 'rgba(20, 20, 19, 0.12)' : 'rgba(242, 240, 233, 0.12)';
  const mute = isLight ? 'rgba(20, 20, 19, 0.58)' : 'rgba(242, 240, 233, 0.58)';
  const hover = isLight ? 'rgba(20, 20, 19, 0.04)' : 'rgba(242, 240, 233, 0.04)';

  return {
    fg,
    bg,
    accent,
    line,
    mute,
    axis: { tick: { fill: mute, fontSize: 11 }, stroke: line, tickLine: false },
    tooltip: {
      contentStyle: {
        background: bg,
        border: `1px solid ${line}`,
        borderRadius: 6,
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
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'syllabus', label: 'Syllabus', icon: 'list' },
  { id: 'mocks', label: 'Mock Lab', icon: 'chart' },
  { id: 'planner', label: '8-Week Plan', icon: 'cal' },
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
    kicker: 'Stage 01 · Screening',
    title: 'Preliminary CBT',
    metric: '100 Qs · 100 Marks · 60 Min',
    detail: '+1 / −0.25 marking. Qualifying only (1:15 shortlist ratio).',
  },
  {
    stage: 'mains',
    kicker: 'Stage 02 · Merit Decider',
    title: 'IT Mains CBT',
    metric: '100 Qs · 300 Marks · 120 Min',
    detail: '+3 / −1 marking. Accounts for 100% of final merit ranking.',
  },
  {
    stage: 'final',
    kicker: 'Stage 03 · Appointment',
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

/* ───────── Inline SVG Icons (Zero External Dependency) ───────── */
const ICON_PATHS = {
  grid: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  chart: 'M3 3v18h18M7 14l4-4 3 3 5-6',
  cal: 'M8 2v4M16 2v4M3 6h18v15H3zM3 10h18',
  download: 'M21 15v4H3v-4M7 10l5 5 5-5M12 15V3',
  upload: 'M21 15v4H3v-4M17 8l-5-5-5 5M12 3v12',
  search: 'M21 21l-4.3-4.3M11 3a8 8 0 100 16 8 8 0 000-16z',
  down: 'M6 9l6 6 6-6',
  play: 'M6 4l14 8-14 8z',
  pause: 'M7 4v16M17 4v16',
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
const fmtClock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const todayISO = () => new Date().toISOString().slice(0, 10);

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

function usePomodoro(onComplete) {
  const [preset, setPreset] = useState(POMODORO_PRESETS[0]);
  const [secs, setSecs] = useState(POMODORO_PRESETS[0].mins * 60);
  const [running, setRunning] = useState(false);
  const [tag, setTag] = useState(FOCUS_TAGS[0]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecs((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && secs === 0) {
      setRunning(false);
      setSecs(preset.mins * 60);
      onComplete(preset.id === 'sprint' || preset.id === 'deep', tag);
    }
  }, [running, secs, preset, tag, onComplete]);

  const selectPreset = useCallback((nextPreset) => {
    setRunning(false);
    setPreset(nextPreset);
    setSecs(nextPreset.mins * 60);
  }, []);

  const toggle = useCallback(() => setRunning((r) => !r), []);
  const reset = useCallback(() => {
    setRunning(false);
    setSecs(preset.mins * 60);
  }, [preset]);

  return { preset, secs, running, tag, setTag, selectPreset, toggle, reset };
}

/* ───────── Header Component ───────── */
function Header({ tab, setTab, onExport, onImport, theme, onTheme, pomo }) {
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
          {pomo.running && (
            <button
              className="live-pill num"
              onClick={() => setTab('overview')}
              title="Active focus session — click to view timer"
            >
              <span className="live-dot" />
              <span>{fmtClock(pomo.secs)}</span>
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

          <button className="btn btn--sm" onClick={() => fileRef.current?.click()} title="Import backup JSON">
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

/* ───────── Focus Timer Card ───────── */
function FocusTimerCard({ sessions, pomo }) {
  return (
    <aside className="card timer-card">
      <div className="row between">
        <div>
          <p className="kicker">Deep Work</p>
          <h2>Focus Timer</h2>
        </div>
        <span className="tag num">{sessions} logged</span>
      </div>

      <label className="field-label" htmlFor="pomo-focus">
        Active Subject
        <select
          id="pomo-focus"
          className="field"
          value={pomo.tag}
          onChange={(e) => pomo.setTag(e.target.value)}
        >
          {FOCUS_TAGS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid--2 grid--tight">
        {POMODORO_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="btn btn--sm"
            aria-pressed={pomo.preset.id === p.id}
            onClick={() => pomo.selectPreset(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="timer-readout" data-running={pomo.running}>
        <strong className="serif num">{fmtClock(pomo.secs)}</strong>
        <span className="muted small">{pomo.running ? `In session · ${pomo.tag}` : 'Ready to start'}</span>
      </div>

      <div className="grid grid--2 grid--tight">
        <button type="button" className="btn btn--accent" onClick={pomo.toggle}>
          <Icon n={pomo.running ? 'pause' : 'play'} size={14} />
          {pomo.running ? 'Pause' : 'Start'}
        </button>
        <button type="button" className="btn" onClick={pomo.reset}>
          <Icon n="reset" size={14} />
          Reset
        </button>
      </div>
    </aside>
  );
}

/* ───────── View 1: Overview ───────── */
function Overview({ state, setTab, onJumpUnit, theme, pomo }) {
  const chart = getChartTheme(theme);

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
    const mainsScores = state.mocks.filter((m) => m.mode === 'mains').map((m) => scoreMock(m).net);
    return {
      all: sum(null),
      prelims: sum('prelims'),
      mains: sum('mains'),
      bestMains: mainsScores.length ? Math.max(...mainsScores) : null,
    };
  }, [modules, state.mocks]);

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
          <span className="kicker">Best IT Mains Score</span>
          <div className="kpi-card__row">
            <strong className="serif num kpi-card__val">
              {totals.bestMains ?? '—'}
              <small>/300</small>
            </strong>
            <span className="muted small num">{state.mocks.length} logged</span>
          </div>
          <button className="text-link" onClick={() => setTab('mocks')}>
            Open Mock Lab <Icon n="arrow" size={13} />
          </button>
        </div>
      </section>

      {/* Chart + Persistent Pomodoro Bento */}
      <section className="split">
        <div className="card">
          <div className="row between wrap-row">
            <div>
              <p className="kicker">14 Official Modules · Click any bar to inspect</p>
              <h2>Syllabus Mastery Breakdown</h2>
            </div>
            <div className="legend small muted">
              <span>
                <i className="swatch" data-stage="prelims" />
                Prelims (4)
              </span>
              <span>
                <i className="swatch" data-stage="mains" />
                IT Mains (10)
              </span>
            </div>
          </div>

          <div className="chart chart--tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={modules}
                layout="vertical"
                margin={{ top: 6, right: 24, left: 6, bottom: 4 }}
                onClick={(ev) => {
                  const id = ev?.activePayload?.[0]?.payload?.id;
                  if (id) onJumpUnit(id);
                }}
              >
                <CartesianGrid stroke={chart.line} strokeDasharray="2 4" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" {...chart.axis} />
                <YAxis type="category" dataKey="name" width={126} {...chart.axis} />
                <Tooltip
                  {...chart.tooltip}
                  formatter={(v, _, p) => [
                    `${v}% (${p.payload.done}/${p.payload.total} topics)`,
                    p.payload.full,
                  ]}
                />
                <Bar dataKey="pct" barSize={14} radius={[0, 3, 3, 0]} style={{ cursor: 'pointer' }}>
                  {modules.map((m) => (
                    <Cell key={m.id} fill={m.stage === 'mains' ? chart.accent : chart.fg} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <FocusTimerCard sessions={state.pomodoroSessions} pomo={pomo} />
      </section>

      {/* Official Pattern & Rules Table */}
      <section className="card">
        <div className="row between wrap-row">
          <div>
            <p className="kicker">Reference Specification</p>
            <h2>Exam Pattern & Qualifying Thresholds</h2>
          </div>
          <span className="muted small num">
            Reg: 18 Nov – 17 Dec 2026 · Correction: 18–20 Dec 2026 · asrb.gov.in
          </span>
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

/* ───────── View 2: Syllabus Tracker ───────── */
function Syllabus({ state, setState, focusUnitId, onClearFocusUnit }) {
  const [stage, setStage] = useState('all');
  const [status, setStatus] = useState('all');
  const [onlyNotes, setOnlyNotes] = useState(false);
  const [query, setQuery] = useState('');
  const [openUnits, setOpenUnits] = useState(() => new Set(['pre-4', 'm-1']));
  const [openNotes, setOpenNotes] = useState(() => new Set());

  useEffect(() => {
    if (!focusUnitId) return;
    setStage('all');
    setStatus('all');
    setOnlyNotes(false);
    setQuery('');
    setOpenUnits((prev) => new Set(prev).add(focusUnitId));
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
          const matchStatus = status === 'all' || st === status;
          const matchNote = !onlyNotes || hasNote;
          const matchQuery =
            !needle ||
            t.title.toLowerCase().includes(needle) ||
            u.name.toLowerCase().includes(needle);
          return matchStatus && matchNote && matchQuery;
        }),
      }))
      .filter((u) => u.shown.length > 0);
  }, [stage, status, onlyNotes, query, state.statuses, state.notes]);

  const totalVisibleTopics = filteredUnits.reduce((sum, u) => sum + u.shown.length, 0);
  const isFiltering = query.trim() !== '' || status !== 'all' || onlyNotes;

  const clearFilters = () => {
    setStage('all');
    setStatus('all');
    setOnlyNotes(false);
    setQuery('');
  };

  return (
    <div className="stack">
      <div className="row between wrap-row">
        <div>
          <p className="kicker">Official ASRB ICAR CCE 2026 Syllabus</p>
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
          <button
            className="btn btn--sm"
            aria-pressed={onlyNotes}
            onClick={() => setOnlyNotes((v) => !v)}
          >
            <Icon n="note" size={12} />
            With Notes Only
          </button>
        </div>

        <div className="toolbar">
          <label className="search-wrap">
            <Icon n="search" size={14} />
            <input
              type="search"
              className="field"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any topic (e.g., Banker's Algorithm, BCNF, Seeds Act, Flutter)..."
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

                      return (
                        <div key={t.id} className="topic-row">
                          <div className="topic-row__main">
                            <span className="topic-title" data-status={st}>
                              {st === 'Mastered' && <Icon n="check" size={14} />}
                              <span>{t.title}</span>
                            </span>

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

/* ───────── View 3: Mock Test Lab ───────── */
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
          <strong className="serif num">{summary.avgAcc !== null ? `${summary.avgAcc}%` : '—'}</strong>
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
                ['SC/ST 20%', 20],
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

/* ───────── View 4: 8-Week Study Planner ───────── */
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
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }, [state]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Keyboard shortcuts: 1-4 to switch views when not typing in an input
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

  const handlePomoComplete = useCallback(
    (isStudy, tag) => {
      if (isStudy) {
        setState((s) => ({ ...s, pomodoroSessions: s.pomodoroSessions + 1 }));
        notify(`Completed focus block: ${tag} (+1 logged).`);
      } else {
        notify('Break finished. Ready for your next deep-work block.');
      }
    },
    [notify]
  );

  const pomo = usePomodoro(handlePomoComplete);

  const handleJumpUnit = useCallback((unitId) => {
    setFocusUnitId(unitId);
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
    URL.revokeObjectURL(url);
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
        pomo={pomo}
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
              theme={theme}
              pomo={pomo}
            />
          )}
          {tab === 'syllabus' && (
            <Syllabus
              state={state}
              setState={setState}
              focusUnitId={focusUnitId}
              onClearFocusUnit={() => setFocusUnitId(null)}
            />
          )}
          {tab === 'mocks' && (
            <Mocks state={state} setState={setState} notify={notify} theme={theme} />
          )}
          {tab === 'planner' && <Planner state={state} setState={setState} notify={notify} />}
        </motion.main>
      </AnimatePresence>

      <footer className="wrap app-footer">
        <span className="muted small">
          ASRB ICAR CCE 2026 · Information Technology Prep Workspace · Saved locally in browser
        </span>
        <span className="muted small hide-sm">Shortcuts: Press 1–4 to switch sections</span>
      </footer>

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