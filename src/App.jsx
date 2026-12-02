import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Cell,
} from 'recharts';
import './App.css';
import {
  STATUS_LIST, SYLLABUS_DATA, INITIAL_SPRINT_WEEKS, SAMPLE_MOCKS,
  POMODORO_PRESETS, PRELIMS_TARGET_ISO, STORAGE_KEY,
} from './data';

/* ───────── Palette: black · white · blue (same tokens as App.css; recharts needs raw values) ───────── */
const THEME_KEY = `${STORAGE_KEY}_theme`;
const kit = (theme) => {
  const light = theme === 'light';
  const fg = light ? '#000000' : '#FFFFFF';
  const rgb = light ? '0,0,0' : '255,255,255';
  const C = { blue: '#0059FF', fg, bg: light ? '#FFFFFF' : '#000000', line: `rgba(${rgb},.14)`, mute: `rgba(${rgb},.6)` };
  return {
    C,
    AXIS: { tick: { fill: C.mute, fontSize: 11 }, stroke: C.line },
    TIP: {
      contentStyle: { background: C.bg, border: `1px solid ${C.line}`, borderRadius: 8, fontSize: 12 },
      itemStyle: { color: fg }, labelStyle: { color: fg }, cursor: { fill: `rgba(${rgb},.05)` },
    },
  };
};

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'syllabus', label: 'Syllabus Tracker', icon: 'list' },
  { id: 'mocks', label: 'Mock Test Lab', icon: 'chart' },
  { id: 'planner', label: 'Study Planner', icon: 'cal' },
];
const FOCUS_TAGS = ['Stage 2: IT Mains', 'Stage 1: General Agriculture', 'Stage 1: Quant & English', 'Stage 1: General Knowledge'];
const FACTS = [
  { stage: 'prelims', head: 'Stage 1: Preliminary CBT', main: '100 Qs, 100 Marks, 60 Mins', sub: '+1 / −0.25. Qualifying only (1:15 shortlist)' },
  { stage: 'mains', head: 'Stage 2: IT Mains CBT', main: '100 Qs, 300 Marks, 120 Mins', sub: '+3 / −1. 100% final merit' },
  { stage: 'final', head: 'Final selection', main: 'No interview', sub: 'Document verification and medical fitness by ICAR' },
];
const PATTERN = [
  ['Questions & marks', '100 MCQs, 100 Marks', '100 Subject MCQs, 300 Marks'],
  ['Duration & medium', '60 Min, bilingual (except English)', '120 Min, bilingual (Hindi & English)'],
  ['Marking scheme', '+1 correct / −0.25 wrong', '+3 correct / −1 wrong'],
  ['Role in merit', 'Qualifying / screening (1:15)', '100% final merit, no interview'],
  ['Min. qualifying marks', 'UR 30 · OBC/EWS 25 · SC/ST/PwBD 20', 'UR 90 · OBC/EWS 75 · SC/ST/PwBD 60'],
];

/* ───────── Helpers ───────── */
const PATHS = {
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
};
const Icon = ({ n, size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={PATHS[n]} />
  </svg>
);
const Progress = ({ pct }) => <div className="progress"><i style={{ width: `${pct}%` }} /></div>;

const isDone = (s) => s === 'Revised' || s === 'Mastered';
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const clamp = (v) => Math.max(0, Math.min(100, Number(v) || 0));
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const today = () => new Date().toISOString().slice(0, 10);

const scoreMock = ({ mode, correct, wrong }) => {
  const mains = mode === 'mains';
  const attempted = correct + wrong;
  const max = mains ? 300 : 100;
  const net = mains ? correct * 3 - wrong : +(correct - wrong * 0.25).toFixed(2);
  return {
    attempted, left: Math.max(0, 100 - attempted), max, net,
    pct: +Math.max(0, (net / max) * 100).toFixed(1),
    acc: attempted ? +((correct / attempted) * 100).toFixed(1) : 0,
  };
};

const normalize = (p = {}, mocks = []) => ({
  statuses: p.statuses || {},
  notes: p.notes || {},
  mocks: Array.isArray(p.mocks) ? p.mocks : mocks,
  sprintWeeks: Array.isArray(p.sprintWeeks) && p.sprintWeeks.length === INITIAL_SPRINT_WEEKS.length ? p.sprintWeeks : INITIAL_SPRINT_WEEKS,
  pomodoroSessions: Number(p.pomodoroSessions) || 0,
});
const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalize(JSON.parse(raw), SAMPLE_MOCKS);
  } catch { /* corrupted storage → defaults */ }
  return normalize({}, SAMPLE_MOCKS);
};

const useCountdown = (iso) => {
  const calc = () => {
    const t = Math.max(0, new Date(iso) - Date.now());
    return { d: Math.floor(t / 864e5), h: Math.floor(t / 36e5) % 24, m: Math.floor(t / 6e4) % 60, s: Math.floor(t / 1e3) % 60 };
  };
  const [v, setV] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setV(calc()), 1000);
    return () => clearInterval(id);
  }, [iso]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
};

/* ───────── Header ───────── */
function Header({ tab, setTab, onExport, onImport, theme, onTheme }) {
  const c = useCountdown(PRELIMS_TARGET_ISO);
  const fileRef = useRef(null);
  return (
    <header className="head">
      <div className="wrap head__top">
        <button className="brand" onClick={() => setTab('overview')}>
          <span className="badge">ASRB ICAR CCE 2026</span>
          <strong>T-3 &amp; T-4 Information Technology</strong>
        </button>
        <div className="row">
          <div className="countdown num" title="Tentative Prelims CBT: February 2027">
            <Icon n="clock" size={13} />
            {[['d', c.d], ['h', c.h], ['m', c.m], ['s', c.s]].map(([u, v]) => (
              <b key={u}>{String(v).padStart(2, '0')}{u}</b>
            ))}
          </div>
          <button className="btn btn--sm" onClick={onTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            <Icon n={theme === 'dark' ? 'sun' : 'moon'} size={13} /><span className="hide-sm">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button className="btn btn--sm" onClick={onExport}>
            <Icon n="download" size={13} /><span className="hide-sm">Export</span>
          </button>
          <button className="btn btn--sm" onClick={() => fileRef.current?.click()}>
            <Icon n="upload" size={13} /><span className="hide-sm">Import</span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden
            onChange={(e) => { onImport(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      </div>
      <nav className="wrap tabs" aria-label="Sections">
        {TABS.map((t) => (
          <button key={t.id} className="tab" aria-current={tab === t.id} onClick={() => setTab(t.id)}>
            <Icon n={t.icon} /><span>{t.label}</span>
            {tab === t.id && <motion.i layoutId="tabLine" className="tab__line" transition={{ type: 'spring', stiffness: 450, damping: 35 }} />}
          </button>
        ))}
      </nav>
    </header>
  );
}

/* ───────── Pomodoro ───────── */
function Pomodoro({ sessions, onFinish }) {
  const [preset, setPreset] = useState(POMODORO_PRESETS[0]);
  const [secs, setSecs] = useState(preset.mins * 60);
  const [running, setRunning] = useState(false);
  const [tag, setTag] = useState(FOCUS_TAGS[0]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSecs((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (running && secs <= 0) {
      setRunning(false);
      setSecs(preset.mins * 60);
      onFinish(preset.id === 'sprint' || preset.id === 'deep', tag);
    }
  }, [secs, running, preset, tag, onFinish]);

  const pick = (p) => { setRunning(false); setPreset(p); setSecs(p.mins * 60); };

  return (
    <div className="card pomo">
      <div className="row between">
        <h2>Focus timer</h2>
        <span className="chip num">Sessions {sessions}</span>
      </div>
      <label className="muted" htmlFor="focus">Studying</label>
      <select id="focus" className="field" value={tag} onChange={(e) => setTag(e.target.value)}>
        {FOCUS_TAGS.map((t) => <option key={t}>{t}</option>)}
      </select>
      <div className="presets">
        {POMODORO_PRESETS.map((p) => (
          <button key={p.id} className="btn btn--sm" aria-pressed={preset.id === p.id} onClick={() => pick(p)}>{p.label}</button>
        ))}
      </div>
      <div className="pomo__time" data-running={running}>
        <strong className="num">{fmt(secs)}</strong>
        <span className="muted">{running ? tag : 'Ready'}</span>
      </div>
      <div className="grid grid--2">
        <button className="btn btn--blue" onClick={() => setRunning((r) => !r)}>
          <Icon n={running ? 'pause' : 'play'} size={14} />{running ? 'Pause' : 'Start'}
        </button>
        <button className="btn" onClick={() => pick(preset)}><Icon n="reset" size={14} />Reset</button>
      </div>
    </div>
  );
}

/* ───────── Overview ───────── */
function Overview({ state, setState, notify, setTab, theme }) {
  const { C, AXIS, TIP } = kit(theme);
  const rows = useMemo(() => SYLLABUS_DATA.map((u) => {
    const d = u.topics.filter((t) => isDone(state.statuses[t.id])).length;
    return { name: u.shortName, full: u.name, stage: u.stage, d, n: u.topics.length, pct: pctOf(d, u.topics.length) };
  }), [state.statuses]);

  const sum = (stage) => rows.filter((r) => !stage || r.stage === stage)
    .reduce((a, r) => ({ d: a.d + r.d, n: a.n + r.n }), { d: 0, n: 0 });
  const kpis = [['Overall mastery', null], ['Prelims (4 sections)', 'prelims'], ['IT Mains (10 units)', 'mains']]
    .map(([label, stage]) => ({ label, stage, ...sum(stage) }));

  const best = useMemo(() => {
    const s = state.mocks.filter((m) => m.mode === 'mains').map((m) => scoreMock(m).net);
    return s.length ? Math.max(...s) : null;
  }, [state.mocks]);

  const onFinish = useCallback((study, tag) => {
    if (study) setState((s) => ({ ...s, pomodoroSessions: s.pomodoroSessions + 1 }));
    notify(study ? `${tag} session logged.` : 'Break over. Start your next block.');
  }, [setState, notify]);

  return (
    <div className="stack">
      

      <div className="grid grid--4">
        {kpis.map((k) => (
          <div key={k.label} className="card kpi" data-stage={k.stage}>
            <span className="muted">{k.label}</span>
            <div className="kpi__row">
              <strong className="num big">{pctOf(k.d, k.n)}%</strong>
              <span className="muted num">{k.d}/{k.n} topics</span>
            </div>
            <Progress pct={pctOf(k.d, k.n)} />
          </div>
        ))}
        <div className="card kpi">
          <span className="muted">Best IT Mains score</span>
          <div className="kpi__row">
            <strong className="num big">{best ?? '–'}<small>/300</small></strong>
            <span className="muted num">{state.mocks.length} mocks</span>
          </div>
          <button className="link" onClick={() => setTab('mocks')}>Open Mock Test Lab</button>
        </div>
      </div>

      <div className="split">
        <section className="card">
          <div className="row between wrap-row">
            <div>
              <h2>Mastery by module</h2>
              <p className="muted">Topics marked Revised or Mastered</p>
            </div>
            <div className="legend muted">
              <span><i className="dot" data-stage="prelims" />Prelims</span>
              <span><i className="dot" data-stage="mains" />IT Mains</span>
            </div>
          </div>
          <div className="chart chart--tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 24, left: 4, bottom: 4 }}>
                <CartesianGrid stroke={C.line} strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" {...AXIS} />
                <YAxis type="category" dataKey="name" width={124} {...AXIS} />
                <Tooltip {...TIP} formatter={(v, _, p) => [`${v}% (${p.payload.d}/${p.payload.n} topics)`, p.payload.full]} />
                <Bar dataKey="pct" barSize={14} radius={[0, 3, 3, 0]}>
                  {rows.map((r) => <Cell key={r.name} fill={r.stage === 'mains' ? C.blue : C.fg} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <Pomodoro sessions={state.pomodoroSessions} onFinish={onFinish} />
      </div>

      <section className="card">
        <div className="row between wrap-row">
          <h2>Exam pattern and qualifying marks</h2>
          <span className="muted">Registration 18 Nov to 17 Dec 2026. Corrections 18 to 20 Dec 2026. Portal: asrb.gov.in</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Parameter</th><th>Stage 1: Prelims</th><th>Stage 2: IT Mains</th></tr></thead>
            <tbody>
              {PATTERN.map(([a, b, c]) => <tr key={a}><td className="muted">{a}</td><td>{b}</td><td>{c}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="muted foot">
          <strong>Pay:</strong> T-3 Level 5 (₹29,200–₹92,300), T-4 Level 6 (₹35,400–₹1,12,400).{' '}
          <strong>Tie-break:</strong> higher Prelims marks, then higher Quant marks, then older age.
        </p>
      </section>
    </div>
  );
}

/* ───────── Syllabus ───────── */
function Syllabus({ state, setState }) {
  const [stage, setStage] = useState('all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(() => new Set(['pre-4', 'm-1']));
  const [noteOpen, setNoteOpen] = useState(() => new Set());

  const flip = (setter, id) => setter((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const statusOf = (id) => state.statuses[id] || STATUS_LIST[0];
  const cycle = (id) => setState((s) => {
    const cur = s.statuses[id] || STATUS_LIST[0];
    return { ...s, statuses: { ...s.statuses, [id]: STATUS_LIST[(STATUS_LIST.indexOf(cur) + 1) % STATUS_LIST.length] } };
  });
  const setNote = (id, v) => setState((s) => ({ ...s, notes: { ...s.notes, [id]: v } }));

  const units = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return SYLLABUS_DATA.filter((u) => stage === 'all' || u.stage === stage)
      .map((u) => ({
        ...u,
        shown: u.topics.filter((t) =>
          (status === 'all' || (state.statuses[t.id] || STATUS_LIST[0]) === status) &&
          (!needle || t.title.toLowerCase().includes(needle) || u.name.toLowerCase().includes(needle))),
      }))
      .filter((u) => u.shown.length);
  }, [stage, status, q, state.statuses]);

  const filtering = q.trim() !== '' || status !== 'all';

  return (
    <div className="stack">
      <div className="row between wrap-row">
        <div>
          <p className="muted">Official ASRB ICAR CCE 2026 syllabus</p>
          <h1>Syllabus tracker</h1>
        </div>
        <div className="row">
          <button className="btn btn--sm" onClick={() => setOpen(new Set(SYLLABUS_DATA.map((u) => u.id)))}>Expand all</button>
          <button className="btn btn--sm" onClick={() => setOpen(new Set())}>Collapse all</button>
        </div>
      </div>

      <div className="card stack stack--tight">
        <div className="row wrap-row">
          {[['all', 'All modules (14)'], ['prelims', 'Stage 1: Prelims'], ['mains', 'Stage 2: IT Mains']].map(([id, label]) => (
            <button key={id} className="btn btn--sm" aria-pressed={stage === id} onClick={() => setStage(id)}>{label}</button>
          ))}
        </div>
        <div className="toolbar">
          <label className="search">
            <Icon n="search" size={14} />
            <input type="search" className="field" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search a topic, e.g. Banker's Algorithm, BCNF, Seeds Act" aria-label="Search topics" />
          </label>
          <div className="row wrap-row">
            {['all', ...STATUS_LIST].map((s) => (
              <button key={s} className="btn btn--sm" aria-pressed={status === s} onClick={() => setStatus(s)}>{s === 'all' ? 'All' : s}</button>
            ))}
          </div>
        </div>
      </div>

      {units.length === 0 && <div className="card empty">No topics match. Clear the search or status filter.</div>}

      {units.map((u) => {
        const isOpen = open.has(u.id) || filtering;
        const d = u.topics.filter((t) => isDone(statusOf(t.id))).length;
        return (
          <section key={u.id} className="card unit" data-stage={u.stage}>
            <button className="unit__head" aria-expanded={isOpen} onClick={() => flip(setOpen, u.id)}>
              <span className="chip">{u.code}</span>
              <strong>{u.name}</strong>
              <span className="muted num">{d}/{u.topics.length}</span>
              <span className="hide-sm unit__bar"><Progress pct={pctOf(d, u.topics.length)} /></span>
              <span className="chev" data-open={isOpen}><Icon n="down" size={16} /></span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.16 }} className="unit__body">
                  {u.shown.map((t) => {
                    const st = statusOf(t.id);
                    const note = state.notes[t.id] || '';
                    return (
                      <div key={t.id} className="topic">
                        <div className="topic__row">
                          <span className="topic__title" data-status={st}>{t.title}</span>
                          <div className="row">
                            <button className="status" data-status={st} onClick={() => cycle(t.id)} title="Click to change status">{st}</button>
                            <button className="btn btn--sm" aria-pressed={noteOpen.has(t.id)} data-has={note.trim() !== ''}
                              onClick={() => flip(setNoteOpen, t.id)}>
                              <Icon n="note" size={12} />{note.trim() ? 'Note' : 'Add note'}
                            </button>
                          </div>
                        </div>
                        {noteOpen.has(t.id) && (
                          <textarea className="field" rows={3} value={note} onChange={(e) => setNote(t.id, e.target.value)}
                            placeholder="Revision notes, formulas, resource links" />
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
  );
}

/* ───────── Mock lab ───────── */
const blankMock = (mode) => ({ mode, title: '', date: today(), correct: 0, wrong: 0, time: mode === 'mains' ? 110 : 55, notes: '' });

function Mocks({ state, setState, notify, theme }) {
  const { C, AXIS, TIP } = kit(theme);
  const [f, setF] = useState(() => blankMock('mains'));
  const [err, setErr] = useState('');
  const [hist, setHist] = useState('all');
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const mains = f.mode === 'mains';
  const maxTime = mains ? 120 : 60;
  const live = scoreMock({ mode: f.mode, correct: clamp(f.correct), wrong: clamp(f.wrong) });

  const scored = useMemo(() => state.mocks.map((m) => ({ ...m, ...scoreMock(m) })), [state.mocks]);
  const shown = hist === 'all' ? scored : scored.filter((m) => m.mode === hist);

  const submit = (e) => {
    e.preventDefault();
    const time = Number(f.time) || 0;
    if (!f.title.trim()) return setErr('Enter a test name or source.');
    if (live.attempted < 1 || live.attempted > 100) return setErr('Correct + wrong must be between 1 and 100.');
    if (time < 1 || time > maxTime) return setErr(`Time taken must be between 1 and ${maxTime} minutes.`);
    setErr('');
    const mock = { id: `mock-${Date.now()}`, mode: f.mode, title: f.title.trim(), date: f.date,
      correct: clamp(f.correct), wrong: clamp(f.wrong), timeTaken: time, notes: f.notes.trim() };
    setState((s) => ({ ...s, mocks: [...s.mocks, mock] }));
    setF((p) => ({ ...blankMock(p.mode), date: p.date }));
    notify(`Mock saved: ${live.net}/${live.max}`);
  };
  const remove = (id) => { setState((s) => ({ ...s, mocks: s.mocks.filter((m) => m.id !== id) })); notify('Mock deleted.'); };

  return (
    <div className="stack">
      <div>
        <p className="muted">Negative marking calculator for both stages</p>
        <h1>Mock test lab</h1>
      </div>
      <div className="split split--form">
        <form className="card stack stack--tight" onSubmit={submit}>
          <div className="grid grid--2">
            {[['prelims', 'Stage 1: Prelims', '100 Qs, 100M, +1/−0.25'], ['mains', 'Stage 2: IT Mains', '100 Qs, 300M, +3/−1']].map(([id, a, b]) => (
              <button type="button" key={id} className="mode" data-stage={id} aria-pressed={f.mode === id}
                onClick={() => { setF(blankMock(id)); setErr(''); }}>
                <strong>{a}</strong><span className="muted">{b}</span>
              </button>
            ))}
          </div>
          <label>Test name or source
            <input className="field" value={f.title} onChange={set('title')} placeholder={mains ? 'IT Mains full mock 2' : 'Prelims mock 2'} />
          </label>
          <div className="grid grid--2">
            <label>Date<input type="date" className="field num" value={f.date} onChange={set('date')} /></label>
            <label>Time taken (max {maxTime} min)
              <input type="number" min={1} max={maxTime} className="field num" value={f.time} onChange={set('time')} />
            </label>
          </div>
          <div className="grid grid--3">
            <label>Correct<input type="number" min={0} max={100} className="field num" value={f.correct} onChange={set('correct')} /></label>
            <label>Wrong<input type="number" min={0} max={100} className="field num" value={f.wrong} onChange={set('wrong')} /></label>
            <label>Unattempted<output className="field num">{live.left}</output></label>
          </div>
          <label>Weak areas
            <textarea className="field" rows={2} value={f.notes} onChange={set('notes')} placeholder="Topics missed, penalty mistakes" />
          </label>

          <div className="preview">
            <div><span className="muted">Net score</span><strong className="num">{live.net}/{live.max}</strong></div>
            <div><span className="muted">Score</span><strong className="num">{live.pct}%</strong></div>
            <div><span className="muted">Accuracy</span><strong className="num">{live.acc}%</strong></div>
            <div className="preview__cut row wrap-row">
              <span className="muted">Cutoff</span>
              {[['UR 30%', 30], ['OBC/EWS 25%', 25], ['SC/ST 20%', 20]].map(([l, v]) => (
                <span key={l} className="chip" data-pass={live.pct >= v}>{l} {live.pct >= v ? 'pass' : 'below'}</span>
              ))}
            </div>
          </div>

          {err && <p className="err" role="alert"><Icon n="alert" size={14} />{err}</p>}
          <button type="submit" className="btn btn--blue"><Icon n="plus" size={14} />Log mock attempt</button>
        </form>

        <div className="stack">
          <section className="card">
            <div className="row between wrap-row">
              <div>
                <h2>Score and accuracy trend</h2>
                <p className="muted">Blue line: score %. Plain line: accuracy %.</p>
              </div>
              <div className="row">
                {['all', 'prelims', 'mains'].map((x) => (
                  <button key={x} className="btn btn--sm" aria-pressed={hist === x} onClick={() => setHist(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
                ))}
              </div>
            </div>
            {shown.length === 0 ? <div className="empty">No attempts for this filter. Log your first mock.</div> : (
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={shown.map((m, i) => ({ ...m, label: `#${i + 1}` }))} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                    <CartesianGrid stroke={C.line} strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" {...AXIS} />
                    <YAxis domain={[0, 100]} unit="%" {...AXIS} />
                    <Tooltip {...TIP} />
                    <Line type="monotone" dataKey="pct" name="Score %" stroke={C.blue} strokeWidth={2.5} dot={{ r: 4, fill: C.blue, stroke: C.fg }} />
                    <Line type="monotone" dataKey="acc" name="Accuracy %" stroke={C.fg} strokeWidth={2} dot={{ r: 3, fill: C.fg }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Logged mocks</h2>
            {shown.length === 0 ? <p className="muted">Nothing logged yet.</p> : (
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Mock</th><th>Stage</th><th className="r">Net</th><th className="r">Acc</th><th className="r">Time</th><th className="r"><span className="sr">Delete</span></th></tr></thead>
                  <tbody>
                    {shown.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.title}</strong><div className="muted small">{m.date}{m.notes ? `. ${m.notes}` : ''}</div></td>
                        <td><span className="chip" data-stage={m.mode}>{m.mode === 'mains' ? 'Mains' : 'Prelims'}</span></td>
                        <td className="r num"><strong>{m.net}/{m.max}</strong></td>
                        <td className="r num muted">{m.acc}%</td>
                        <td className="r num muted">{m.timeTaken}m</td>
                        <td className="r"><button className="btn btn--icon" onClick={() => remove(m.id)} aria-label={`Delete ${m.title}`}><Icon n="trash" size={13} /></button></td>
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

/* ───────── Planner ───────── */
function Planner({ state, setState, notify }) {
  const [drafts, setDrafts] = useState({});
  const patch = (wid, fn) => setState((s) => ({
    ...s, sprintWeeks: s.sprintWeeks.map((w) => (w.id === wid ? { ...w, tasks: fn(w.tasks) } : w)),
  }));
  const draft = (wid, k, v) => setDrafts((p) => ({ ...p, [wid]: { ...p[wid], [k]: v } }));
  const add = (wid) => {
    const d = drafts[wid] || {};
    const text = (d.text || '').trim();
    if (!text) return;
    patch(wid, (t) => [...t, { id: `${wid}-${Date.now()}`, stage: d.stage || 'mains', text, done: false }]);
    setDrafts((p) => ({ ...p, [wid]: {} }));
    notify('Task added.');
  };

  return (
    <div className="stack">
      <div>
        <p className="muted">Prelims and IT Mains, side by side</p>
        <h1>8-week study planner</h1>
      </div>
      <div className="grid grid--2">
        {state.sprintWeeks.map((w) => {
          const d = w.tasks.filter((t) => t.done).length;
          const p = pctOf(d, w.tasks.length);
          const dr = drafts[w.id] || {};
          return (
            <section key={w.id} className="card week">
              <div className="row between"><span className="muted">{w.weekNum}</span><strong className="num">{d}/{w.tasks.length} ({p}%)</strong></div>
              <h2>{w.title}</h2>
              <Progress pct={p} />
              <ul className="tasks">
                {w.tasks.map((t) => (
                  <li key={t.id} className="task" data-done={t.done}>
                    <label>
                      <input type="checkbox" checked={t.done}
                        onChange={() => patch(w.id, (ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
                      <span className="box"><Icon n="check" size={12} /></span>
                      <span>
                        <span className="task__text">{t.text}</span>
                        <span className="chip" data-stage={t.stage}>{t.stage === 'prelims' ? 'Prelims' : 'IT Mains'}</span>
                      </span>
                    </label>
                    <button className="btn btn--icon" aria-label="Delete task" onClick={() => patch(w.id, (ts) => ts.filter((x) => x.id !== t.id))}>
                      <Icon n="trash" size={13} />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="add-task">
                <select className="field" aria-label="Stage" value={dr.stage || 'mains'} onChange={(e) => draft(w.id, 'stage', e.target.value)}>
                  <option value="mains">Mains</option>
                  <option value="prelims">Prelims</option>
                </select>
                <input className="field" placeholder="Add a task" value={dr.text || ''} onChange={(e) => draft(w.id, 'text', e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(w.id); } }} />
                <button className="btn btn--blue btn--icon" aria-label="Add task" onClick={() => add(w.id)}><Icon n="plus" size={14} /></button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── App shell ───────── */
const VIEWS = { overview: Overview, syllabus: Syllabus, mocks: Mocks, planner: Planner };

export default function App() {
  const [state, setState] = useState(load);
  const [tab, setTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* quota */ }
  }, [state]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `asrb-icar-it-backup-${today()}.json` });
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup exported.');
  };
  const importJson = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('bad file');
        setState(normalize(parsed));
        notify('Backup restored.');
      } catch { notify('That file is not a valid backup.'); }
    };
    reader.readAsText(file);
  };

  const View = VIEWS[tab];
  return (
    <div className="app" data-theme={theme}>
      <Header tab={tab} setTab={setTab} onExport={exportJson} onImport={importJson} theme={theme} onTheme={toggleTheme} />
      <AnimatePresence mode="wait">
        <motion.main key={tab} className="wrap page" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
          <View state={state} setState={setState} notify={notify} setTab={setTab} theme={theme} />
        </motion.main>
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}