import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, ClipboardCheck, FileText, HeartPulse, Lock, Printer, Save, Search, UserRound } from 'lucide-react';
import './styles.css';

const initialForm = {
  assessor: '',
  role: 'Student nurse',
  dateTime: new Date().toISOString().slice(0, 16),
  provocation: '',
  palliation: '',
  quality: '',
  region: '',
  radiation: '',
  severity: 6,
  timing: '',
  associated: '',
  impact: '',
  redFlags: [],
  interventions: [],
  escalation: '',
  plan: '',
  reviewTime: '30 minutes',
  communication: '',
  consent: false,
  understands: false,
};

const patient = {
  name: 'Mary Scanlon',
  dob: '14/03/1958',
  age: 68,
  nhs: '485 777 2193',
  hospital: 'MSFT-PAIN-001',
  location: 'Ward 6B · Bay 2 · Bed 4',
  consultant: 'Dr A. Begum',
  alerts: ['Penicillin allergy', 'Falls risk', 'Requires glasses for reading'],
  background: 'Admitted following a mechanical fall at home. X-ray shows no acute fracture. Increasing right hip and lower back pain reported since mobilising with physiotherapy this morning.',
};

const obs = [
  ['09:00', '36.8°C', '84', '138/76', '18', '96% RA', 'Alert'],
  ['13:00', '37.0°C', '92', '146/82', '20', '95% RA', 'Alert'],
  ['15:30', '37.1°C', '98', '152/86', '22', '95% RA', 'Alert, grimacing'],
];

const meds = [
  ['Paracetamol', '1g QDS', 'Given 12:00', 'Regular'],
  ['Codeine phosphate', '30mg QDS PRN', 'Not yet given', 'PRN analgesia'],
  ['Apixaban', '5mg BD', 'Given 08:00', 'Anticoagulant'],
  ['Senna', '15mg ON', 'Due 22:00', 'Laxative'],
];

const redFlagOptions = [
  'Chest pain or breathlessness',
  'New neurological symptoms',
  'Severe sudden onset pain',
  'Pain after fall or trauma',
  'Fever or signs of infection',
  'Reduced consciousness',
  'Safeguarding concern',
  'No red flags identified',
];

const interventionOptions = [
  'Repositioning and comfort measures',
  'Offer prescribed PRN analgesia',
  'Heat/cold pack if appropriate',
  'Check observations and NEWS2',
  'Escalate to registered nurse/medical team',
  'Falls risk review',
  'Document pain score and reassess',
  'Consider non-pharmacological distraction/relaxation',
];

function classNames(...items) {
  return items.filter(Boolean).join(' ');
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function ToggleChip({ label, selected, onClick }) {
  return (
    <button type="button" className={classNames('chip', selected && 'chip-selected')} onClick={onClick}>
      {label}
    </button>
  );
}

function Field({ label, hint, children, required, error }) {
  return (
    <div className={classNames('field', error && 'field-error')}>
      <label>
        {label} {required && <span className="required">*</span>}
      </label>
      {hint && <p className="hint">{hint}</p>}
      {children}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

function App() {
  const [form, setForm] = useState(initialForm);
  const [tab, setTab] = useState('assessment');
  const [showIntro, setShowIntro] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const setValue = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const toggleArray = (key, value) => {
    setForm((prev) => {
      const current = prev[key];
      if (value === 'No red flags identified' && key === 'redFlags') {
        return { ...prev, redFlags: current.includes(value) ? [] : [value] };
      }
      const withoutNoFlags = key === 'redFlags' ? current.filter((item) => item !== 'No red flags identified') : current;
      return {
        ...prev,
        [key]: withoutNoFlags.includes(value)
          ? withoutNoFlags.filter((item) => item !== value)
          : [...withoutNoFlags, value],
      };
    });
  };

  const errors = useMemo(() => {
    const next = {};
    if (!form.assessor.trim()) next.assessor = 'Enter your name or initials.';
    if (countWords(form.provocation) < 6) next.provocation = 'Add more detail about what makes the pain worse.';
    if (countWords(form.palliation) < 6) next.palliation = 'Add what helps, including position, rest, medicines or reassurance.';
    if (countWords(form.quality) < 5) next.quality = 'Describe the character of the pain.';
    if (countWords(form.region) < 5) next.region = 'Document the site clearly.';
    if (!form.timing.trim()) next.timing = 'Document onset, duration, pattern and whether it is changing.';
    if (form.redFlags.length === 0) next.redFlags = 'Select relevant red flags or confirm none identified.';
    if (form.interventions.length < 2) next.interventions = 'Choose at least two appropriate actions.';
    if (countWords(form.escalation) < 8) next.escalation = 'State who you would escalate to and why.';
    if (countWords(form.plan) < 12) next.plan = 'Add a clear immediate plan and review arrangements.';
    if (!form.consent) next.consent = 'Confirm consent/permission to complete the assessment.';
    if (!form.understands) next.understands = 'Confirm the patient has understood the plan, or document support needed.';
    return next;
  }, [form]);

  const completion = useMemo(() => {
    const total = 13;
    const done = [
      form.assessor.trim(),
      countWords(form.provocation) >= 6,
      countWords(form.palliation) >= 6,
      countWords(form.quality) >= 5,
      countWords(form.region) >= 5,
      form.radiation.trim(),
      Number(form.severity) >= 0,
      form.timing.trim(),
      form.redFlags.length,
      form.interventions.length >= 2,
      countWords(form.escalation) >= 8,
      countWords(form.plan) >= 12,
      form.consent && form.understands,
    ].filter(Boolean).length;
    return Math.round((done / total) * 100);
  }, [form]);

  const summary = useMemo(() => {
    return `Pain assessment completed by ${form.assessor || '[name not entered]'} (${form.role}) on ${form.dateTime.replace('T', ' ')}.\n\nP: Provoked by ${form.provocation || '[not documented]'}. Relieved by ${form.palliation || '[not documented]'}.\nQ: ${form.quality || '[not documented]'}.\nR: Pain located at ${form.region || '[not documented]'}. Radiation: ${form.radiation || 'not documented'}.\nS: Current pain score ${form.severity}/10.\nT: ${form.timing || '[not documented]'}.\nAssociated symptoms/impact: ${form.associated || '[not documented]'}.\n\nRed flags/safety: ${form.redFlags.join(', ') || '[not documented]'}.\nActions/interventions: ${form.interventions.join(', ') || '[not documented]'}.\nEscalation: ${form.escalation || '[not documented]'}.\nPlan: ${form.plan || '[not documented]'}. Review in ${form.reviewTime}.\nPatient communication: ${form.communication || '[not documented]'}.`;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;

  const handleSubmit = () => {
    if (hasErrors) {
      setSubmitted(true);
      setTab('assessment');
      return;
    }
    setSubmitted(true);
    setTab('review');
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="app-shell">
      {showIntro && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-icon"><ClipboardCheck size={30} /></div>
            <h1>PQRST pain assessment task</h1>
            <p>
              You are accessing a simulated electronic patient record. Review the patient information, complete a focused PQRST pain assessment and document a safe immediate plan.
            </p>
            <div className="callout">
              <strong>Student instruction:</strong> this is not a memory test. Use the patient record to support your clinical reasoning, but your PQRST entry must be specific enough for another clinician to understand what you found and what you would do next.
            </div>
            <button className="primary" onClick={() => setShowIntro(false)}>Open patient record</button>
          </div>
        </div>
      )}

      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark">EPR</div>
          <div>
            <strong>MSFT Training Electronic Patient Record</strong>
            <span>Simulation environment · not for clinical use</span>
          </div>
        </div>
        <div className="topbar-actions">
          <div className="search-box"><Search size={16} /> Search record</div>
          <div className="locked"><Lock size={14} /> Training login: student</div>
        </div>
      </header>

      <main className="layout">
        <aside className="sidebar">
          <div className="side-title">Patient list</div>
          <button className="patient-list-card active"><UserRound size={18} /> {patient.name}<span>{patient.location}</span></button>
          <button className="patient-list-card muted"><UserRound size={18} /> Ahmed Khan<span>Record unavailable</span></button>
          <button className="patient-list-card muted"><UserRound size={18} /> Sarah Jones<span>Record unavailable</span></button>
        </aside>

        <section className="record">
          <section className="patient-banner">
            <div>
              <h1>{patient.name}</h1>
              <div className="demographics">
                <span>DOB {patient.dob}</span>
                <span>Age {patient.age}</span>
                <span>NHS No. {patient.nhs}</span>
                <span>Hosp No. {patient.hospital}</span>
              </div>
            </div>
            <div className="location-pill">{patient.location}</div>
          </section>

          <section className="alert-row">
            {patient.alerts.map((alert) => <span className="alert-pill" key={alert}><AlertTriangle size={15} /> {alert}</span>)}
          </section>

          <nav className="tabs" aria-label="Record sections">
            <button className={classNames(tab === 'summary' && 'selected')} onClick={() => setTab('summary')}>Patient summary</button>
            <button className={classNames(tab === 'observations' && 'selected')} onClick={() => setTab('observations')}>Observations</button>
            <button className={classNames(tab === 'medicines' && 'selected')} onClick={() => setTab('medicines')}>Medicines</button>
            <button className={classNames(tab === 'assessment' && 'selected')} onClick={() => setTab('assessment')}>PQRST assessment</button>
            <button className={classNames(tab === 'review' && 'selected')} onClick={() => setTab('review')}>Review & submit</button>
          </nav>

          {tab === 'summary' && <PatientSummary />}
          {tab === 'observations' && <Observations />}
          {tab === 'medicines' && <Medicines />}
          {tab === 'assessment' && <AssessmentForm form={form} setValue={setValue} toggleArray={toggleArray} errors={submitted ? errors : {}} completion={completion} />}
          {tab === 'review' && <Review summary={summary} submitted={submitted && !hasErrors} copied={copied} copySummary={copySummary} />}
        </section>
      </main>

      <footer className="epr-footer">
        <div>Completion: <strong>{completion}%</strong></div>
        <div className="progress-track"><div style={{ width: `${completion}%` }} /></div>
        <button className="secondary" onClick={() => window.print()}><Printer size={15} /> Print</button>
        <button className="secondary" onClick={() => setTab('review')}><FileText size={15} /> Preview note</button>
        <button className="primary" onClick={handleSubmit}><Save size={15} /> Submit assessment</button>
      </footer>
    </div>
  );
}

function PatientSummary() {
  return (
    <div className="content-grid">
      <article className="panel wide">
        <h2>Clinical summary</h2>
        <p>{patient.background}</p>
        <dl className="summary-list">
          <div><dt>Reason for assessment</dt><dd>Patient reports increased pain and appears reluctant to mobilise.</dd></div>
          <div><dt>Baseline mobility</dt><dd>Usually independent at home with no walking aid.</dd></div>
          <div><dt>Current concern</dt><dd>Right hip/lower back pain, worse on movement. Patient anxious about falling again.</dd></div>
          <div><dt>Important context</dt><dd>Patient takes apixaban. Consider trauma history and escalation if pain is severe, worsening or inconsistent with initial findings.</dd></div>
        </dl>
      </article>
      <article className="panel">
        <h2>Recent notes</h2>
        <div className="timeline-item"><strong>15:20</strong><span>Physio noted reduced confidence mobilising. Patient rated pain 7/10 when standing.</span></div>
        <div className="timeline-item"><strong>13:10</strong><span>Lunch tolerated. No nausea. Appeared uncomfortable when sitting upright.</span></div>
        <div className="timeline-item"><strong>09:30</strong><span>Medical review: no fracture on X-ray. Analgesia plan to continue and review if pain worsens.</span></div>
      </article>
      <article className="panel">
        <h2>Assessment reminder</h2>
        <ol className="compact-list">
          <li>Ask permission and explain the assessment.</li>
          <li>Use PQRST to structure questions.</li>
          <li>Check red flags and impact on function.</li>
          <li>Document actions, escalation and reassessment time.</li>
        </ol>
      </article>
    </div>
  );
}

function Observations() {
  return (
    <article className="panel wide">
      <h2>Observations trend</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Time</th><th>Temp</th><th>Pulse</th><th>BP</th><th>Resp</th><th>SpO₂</th><th>Consciousness</th></tr></thead>
          <tbody>{obs.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="callout subtle"><HeartPulse size={18} /> Observations do not replace clinical judgement. Consider whether pain, anxiety, medication, infection or deterioration could explain changes.</div>
    </article>
  );
}

function Medicines() {
  return (
    <article className="panel wide">
      <h2>Medicines administration record</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Medicine</th><th>Dose</th><th>Status</th><th>Notes</th></tr></thead>
          <tbody>{meds.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="warning-box"><AlertTriangle size={18} /> Always check prescription, allergy status and local policy before administering or recommending medication.</div>
    </article>
  );
}

function AssessmentForm({ form, setValue, toggleArray, errors, completion }) {
  return (
    <div className="assessment-layout">
      <form className="panel form-panel">
        <div className="section-header">
          <div>
            <h2>PQRST pain assessment</h2>
            <p>Complete each clinical field as if entering a nursing note into an EPR.</p>
          </div>
          <div className="score-card"><span>Completion</span><strong>{completion}%</strong></div>
        </div>

        <div className="two-col">
          <Field label="Assessor" required error={errors.assessor}>
            <input value={form.assessor} onChange={(e) => setValue('assessor', e.target.value)} placeholder="e.g. O. Hodson" />
          </Field>
          <Field label="Assessment date/time" required>
            <input type="datetime-local" value={form.dateTime} onChange={(e) => setValue('dateTime', e.target.value)} />
          </Field>
        </div>

        <div className="pqrst-card">
          <div className="letter">P</div>
          <Field label="Provocation" required hint="What brings the pain on or makes it worse?" error={errors.provocation}>
            <textarea value={form.provocation} onChange={(e) => setValue('provocation', e.target.value)} placeholder="Example: Pain increases when standing from chair and when weight-bearing on right leg..." />
          </Field>
          <Field label="Palliation" required hint="What helps relieve the pain?" error={errors.palliation}>
            <textarea value={form.palliation} onChange={(e) => setValue('palliation', e.target.value)} placeholder="Example: Pain eases slightly when resting in bed with knees supported..." />
          </Field>
        </div>

        <div className="pqrst-card">
          <div className="letter">Q</div>
          <Field label="Quality" required hint="Ask the patient to describe the pain in their own words." error={errors.quality}>
            <textarea value={form.quality} onChange={(e) => setValue('quality', e.target.value)} placeholder="e.g. sharp, aching, burning, cramping, stabbing, throbbing..." />
          </Field>
        </div>

        <div className="pqrst-card">
          <div className="letter">R</div>
          <Field label="Region" required hint="Document exact site and whether palpation/movement changes it." error={errors.region}>
            <textarea value={form.region} onChange={(e) => setValue('region', e.target.value)} placeholder="e.g. Right lateral hip and lower back, tender when moving from sitting to standing..." />
          </Field>
          <Field label="Radiation" hint="Does it travel anywhere?" error={errors.radiation}>
            <input value={form.radiation} onChange={(e) => setValue('radiation', e.target.value)} placeholder="e.g. Radiates down right thigh / no radiation reported" />
          </Field>
        </div>

        <div className="pqrst-card severity-card">
          <div className="letter">S</div>
          <Field label="Severity" required hint="Use a 0–10 pain score and document what that means for the patient.">
            <div className="pain-scale">
              <input type="range" min="0" max="10" value={form.severity} onChange={(e) => setValue('severity', Number(e.target.value))} />
              <strong>{form.severity}/10</strong>
            </div>
            <div className="scale-labels"><span>No pain</span><span>Worst pain</span></div>
          </Field>
          <Field label="Associated symptoms / functional impact" hint="Nausea, dizziness, anxiety, mobility, sleep, eating, breathing." error={errors.associated}>
            <textarea value={form.associated} onChange={(e) => setValue('associated', e.target.value)} placeholder="e.g. Grimacing, reluctant to mobilise, reports feeling anxious about standing..." />
          </Field>
        </div>

        <div className="pqrst-card">
          <div className="letter">T</div>
          <Field label="Timing" required hint="When did it start, is it constant or intermittent, and is it changing?" error={errors.timing}>
            <textarea value={form.timing} onChange={(e) => setValue('timing', e.target.value)} placeholder="e.g. Started after physiotherapy at approximately 14:45, intermittent at rest but constant on standing..." />
          </Field>
        </div>

        <Field label="Red flags / safety checks" required error={errors.redFlags}>
          <div className="chips-grid">
            {redFlagOptions.map((option) => <ToggleChip key={option} label={option} selected={form.redFlags.includes(option)} onClick={() => toggleArray('redFlags', option)} />)}
          </div>
        </Field>

        <Field label="Immediate actions" required error={errors.interventions}>
          <div className="chips-grid">
            {interventionOptions.map((option) => <ToggleChip key={option} label={option} selected={form.interventions.includes(option)} onClick={() => toggleArray('interventions', option)} />)}
          </div>
        </Field>

        <Field label="Escalation decision" required hint="Who needs to know, how urgent is it and why?" error={errors.escalation}>
          <textarea value={form.escalation} onChange={(e) => setValue('escalation', e.target.value)} placeholder="e.g. I would inform the registered nurse immediately due to increased pain following a fall and current anticoagulant use..." />
        </Field>

        <Field label="Plan and reassessment" required error={errors.plan}>
          <textarea value={form.plan} onChange={(e) => setValue('plan', e.target.value)} placeholder="Document comfort measures, analgesia discussion, observations, escalation, and when pain score will be reassessed." />
        </Field>

        <div className="two-col">
          <Field label="Review timeframe">
            <select value={form.reviewTime} onChange={(e) => setValue('reviewTime', e.target.value)}>
              <option>15 minutes</option>
              <option>30 minutes</option>
              <option>45 minutes</option>
              <option>60 minutes</option>
              <option>After PRN analgesia takes effect</option>
            </select>
          </Field>
          <Field label="Patient communication" hint="What did you explain to the patient?">
            <input value={form.communication} onChange={(e) => setValue('communication', e.target.value)} placeholder="e.g. Explained plan, agreed call bell within reach and review time." />
          </Field>
        </div>

        <div className="checkboxes">
          <label className={errors.consent ? 'check-error' : ''}><input type="checkbox" checked={form.consent} onChange={(e) => setValue('consent', e.target.checked)} /> Patient consent/permission gained for assessment.</label>
          <label className={errors.understands ? 'check-error' : ''}><input type="checkbox" checked={form.understands} onChange={(e) => setValue('understands', e.target.checked)} /> Patient understands plan or support needs documented.</label>
        </div>
      </form>

      <aside className="right-rail">
        <div className="panel mini">
          <h3>Teaching prompts</h3>
          <p>Students should avoid documenting only “pain 7/10”. They need enough detail for the next clinician to understand pattern, risk, action and review.</p>
        </div>
        <div className="panel mini">
          <h3>Escalation clues</h3>
          <ul>
            <li>Fall/trauma history</li>
            <li>Anticoagulant use</li>
            <li>Increasing pain</li>
            <li>Reduced mobility</li>
            <li>Any abnormal observations</li>
          </ul>
        </div>
        <div className="panel mini audit">
          <h3>Audit trail</h3>
          <p>Record opened by student account.</p>
          <p>Mandatory assessment form accessed.</p>
          <p>Submit button will validate required clinical fields.</p>
        </div>
      </aside>
    </div>
  );
}

function Review({ summary, submitted, copied, copySummary }) {
  return (
    <div className="content-grid">
      <article className="panel wide">
        <div className="section-header">
          <div>
            <h2>Generated nursing note</h2>
            <p>This is the record that would be visible to the next clinician.</p>
          </div>
          <button className="secondary" onClick={copySummary}>{copied ? 'Copied' : 'Copy note'}</button>
        </div>
        <pre className="summary-note">{summary}</pre>
        {submitted ? (
          <div className="success-box"><ClipboardCheck size={18} /> Assessment submitted. Blackboard completion code: <strong>4729</strong></div>
        ) : (
          <div className="warning-box"><AlertTriangle size={18} /> Preview only. Use “Submit assessment” to validate all mandatory fields.</div>
        )}
      </article>
      <article className="panel">
        <h2>Facilitator review points</h2>
        <ul className="compact-list">
          <li>Does the entry separate provocation from palliation?</li>
          <li>Does the student document red flags rather than assuming none?</li>
          <li>Is escalation proportionate to the scenario?</li>
          <li>Is there a clear reassessment time?</li>
        </ul>
      </article>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
