/**
 * Synthetic demo data generator (U8, FR15).
 *
 *   node scripts/gen-demo-data.mjs [--out <folder>] [--today YYYY-MM-DD] [--seed <n>]
 *
 * Writes two files into the folder (default `e2e/fixtures`):
 *   - demo-300.csv      about 300 rows over about four months, 3 labs, 4
 *                       clinicians, all 10 test types (FR15.1), with every
 *                       known data issue planted (FR15.2).
 *   - demo-300.key.json the planted rows for UAT-1 to UAT-7 with their file
 *                       line numbers (the header is line 1) (FR15.3).
 *
 * Dates are relative to `--today` (default: the day it runs) so overdue counts
 * stay meaningful on demo day (FR15.4). The same seed and day give the same
 * file. Every name and ID is made up (FR15.5, NFR4).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const COLUMNS = [
  'patient_id',
  'patient_name',
  'test_type',
  'value',
  'unit',
  'lab_range',
  'lab',
  'ordering_clinician',
  'date_ordered',
  'date_resulted',
  'date_reviewed',
  'followup_action',
  'followup_note',
  'urgency_note',
  'contact_attempts',
  'contact_outcome',
];

const LABS = ['Synthetic Northside Lab', 'Synthetic Eastgate Lab', 'Synthetic Westfield Lab'];
const CLINICIANS = ['Dr Patel', 'Dr Osei', 'Dr Brown', 'Dr Lindqvist'];
const TOTAL_ROWS = 300;

// Per test type: unit, the printed range each lab uses (labs differ on purpose,
// FR15.2), the days a result takes, and a value for each band.
const TESTS = {
  Haemoglobin: {
    unit: 'g/dL',
    ranges: ['12.0-17.0', '13.0-17.0', '12.0-16.5'],
    days: 1,
    value: { Normal: [12.5, 16.5, 1], Borderline: [10.2, 11.8, 1], Abnormal: [7.0, 9.8, 1] },
  },
  'Fasting blood glucose': {
    unit: 'mg/dL',
    ranges: ['70-99', '70-110', '65-100'],
    days: 1,
    value: { Normal: [72, 98, 0], Borderline: [101, 124, 0], Abnormal: [130, 200, 0] },
  },
  HbA1c: {
    unit: '%',
    ranges: ['<5.7', '<6.0', '4.0-5.6'],
    days: 2,
    value: { Normal: [4.8, 5.6, 1], Borderline: [5.8, 6.3, 1], Abnormal: [6.6, 9.0, 1] },
  },
  'LDL cholesterol': {
    unit: 'mg/dL',
    ranges: ['<130', '<100', '<160'],
    days: 1,
    value: { Normal: [80, 125, 0], Borderline: [132, 158, 0], Abnormal: [165, 210, 0] },
  },
  TSH: {
    unit: 'mIU/L',
    ranges: ['0.4-4.0', '0.3-4.2', '0.5-4.5'],
    days: 2,
    value: { Normal: [0.5, 3.9, 1], Borderline: [4.2, 9.5, 1], Abnormal: [11, 20, 1] },
  },
  Creatinine: {
    unit: 'mg/dL',
    ranges: ['0.6-1.2', '0.7-1.3', '0.6-1.1'],
    days: 1,
    value: { Normal: [0.7, 1.1, 1], Borderline: [1.3, 1.5, 1], Abnormal: [1.8, 3.0, 1] },
  },
  ALT: {
    unit: 'U/L',
    ranges: ['7-56', '10-40', '7-55'],
    days: 1,
    value: { Normal: [12, 50, 0], Borderline: [60, 95, 0], Abnormal: [110, 250, 0] },
  },
  Potassium: {
    unit: 'mmol/L',
    ranges: ['3.5-5.0', '3.5-5.1', '3.6-5.2'],
    days: 1,
    value: { Normal: [3.6, 4.9, 1], Borderline: [5.2, 5.4, 1], Abnormal: [5.8, 6.8, 1] },
  },
  'Screening mammogram': {
    unit: 'category',
    ranges: ['1-2', '1-2', '1-2'],
    days: 5,
    pick: { Normal: ['1', '2'], Borderline: ['3'], Abnormal: ['4', '5'] },
  },
  'Chest CT scan': {
    unit: 'finding',
    ranges: ['n/a', 'n/a', 'n/a'],
    days: 3,
    pick: {
      Normal: ['No finding'],
      Borderline: ['Indeterminate'],
      Abnormal: ['Suspicious'],
    },
  },
};
const TEST_NAMES = Object.keys(TESTS);

const FREE_TEXT_NOTES = [
  'Pt to call back in 2 wks',
  'Discussed at MDT, recheck in 6 weeks',
  'Left message with family',
  'Asked GP to review at next visit',
  'Patient prefers morning appointments',
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) args[argv[i].replace(/^--/, '')] = argv[i + 1];
  return args;
}

/** Small seeded generator so a given seed and day always gives the same file. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generate({ today, seed = 20261213 }) {
  const rand = mulberry32(seed);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const between = (lo, hi, dp) => (lo + rand() * (hi - lo)).toFixed(dp);

  const [y, m, d] = today.split('-').map(Number);
  const base = Date.UTC(y, m - 1, d);
  const daysAgo = (n) => new Date(base - n * 86_400_000).toISOString().slice(0, 10);

  function make(fields) {
    const row = Object.fromEntries(COLUMNS.map((c) => [c, '']));
    return Object.assign(row, fields);
  }

  // A complete, on-time result. `age` is how many days ago it resulted.
  function result({ id, name, test, value, lab, clinician, age, ...rest }) {
    const t = TESTS[test];
    return make({
      patient_id: id,
      patient_name: name,
      test_type: test,
      value,
      unit: t.unit,
      lab_range: t.ranges[LABS.indexOf(lab)],
      lab,
      ordering_clinician: clinician,
      date_ordered: daysAgo(age + t.days),
      date_resulted: daysAgo(age),
      ...rest,
    });
  }

  // ---- planted rows: one or more per UAT case (FR15.3) ----------------------
  const planted = [];
  const plant = (uat, role, row) => planted.push({ uat, role, row });

  plant(
    'UAT-1',
    'Clearly normal result',
    result({
      id: 'SYN-9001',
      name: 'Alex Normal',
      test: 'Creatinine',
      value: '0.9',
      lab: LABS[0],
      clinician: 'Dr Patel',
      age: 2,
    }),
  );
  plant(
    'UAT-2',
    'Abnormal, no recorded action',
    result({
      id: 'SYN-9002',
      name: 'Blair Abnormal',
      test: 'Potassium',
      value: '6.1',
      lab: LABS[1],
      clinician: 'Dr Osei',
      age: 3,
    }),
  );
  plant(
    'UAT-3',
    'Borderline near the edge',
    result({
      id: 'SYN-9003',
      name: 'Casey Borderline',
      test: 'Haemoglobin',
      value: '11.9',
      lab: LABS[0],
      clinician: 'Dr Brown',
      age: 3,
    }),
  );
  plant(
    'UAT-3',
    'Comparable abnormal (ranks above the borderline row)',
    result({
      id: 'SYN-9013',
      name: 'Casey Comparable',
      test: 'Haemoglobin',
      value: '9.0',
      lab: LABS[0],
      clinician: 'Dr Brown',
      age: 3,
    }),
  );
  plant(
    'UAT-4',
    'Repeat test ordered, not taken',
    make({
      patient_id: 'SYN-9004',
      patient_name: 'Drew Pending',
      test_type: 'HbA1c',
      unit: '%',
      lab_range: '<5.7',
      lab: LABS[2],
      ordering_clinician: 'Dr Lindqvist',
      date_ordered: daysAgo(8),
    }),
  );
  plant(
    'UAT-5',
    'Reviewed by clinician, no note',
    result({
      id: 'SYN-9005',
      name: 'Emery Reviewed',
      test: 'TSH',
      value: '2.1',
      lab: LABS[1],
      clinician: 'Dr Patel',
      age: 5,
      date_reviewed: daysAgo(3),
    }),
  );
  plant(
    'UAT-6',
    'Two labs, different printed ranges (Eastgate)',
    result({
      id: 'SYN-9006',
      name: 'Frankie Eastgate',
      test: 'Potassium',
      value: '5.3',
      lab: LABS[1],
      clinician: 'Dr Osei',
      age: 2,
      lab_range: '3.5-5.1',
    }),
  );
  plant(
    'UAT-6',
    'Two labs, different printed ranges (Westfield)',
    result({
      id: 'SYN-9016',
      name: 'Frankie Westfield',
      test: 'Potassium',
      value: '5.3',
      lab: LABS[2],
      clinician: 'Dr Osei',
      age: 2,
      lab_range: '3.5-5.5',
    }),
  );
  plant(
    'UAT-7',
    'Contacted twice, no response',
    result({
      id: 'SYN-9007',
      name: 'Gray Unreached',
      test: 'LDL cholesterol',
      value: '140',
      lab: LABS[2],
      clinician: 'Dr Lindqvist',
      age: 2,
      contact_attempts: '2',
      contact_outcome: 'no response',
    }),
  );
  plant(
    'UAT-7',
    'Twin of the unreached patient, never called',
    result({
      id: 'SYN-9017',
      name: 'Gray Twin',
      test: 'LDL cholesterol',
      value: '140',
      lab: LABS[2],
      clinician: 'Dr Lindqvist',
      age: 2,
    }),
  );

  // ---- filler rows with the other known data issues (FR15.2) ----------------
  const fillerCount = TOTAL_ROWS - planted.length;
  const filler = [];
  for (let i = 1; i <= fillerCount; i += 1) {
    const test = pick(TEST_NAMES);
    const spec = TESTS[test];
    const lab = pick(LABS);
    const roll = rand();
    const band = roll < 0.68 ? 'Normal' : roll < 0.85 ? 'Borderline' : 'Abnormal';
    const value = spec.pick
      ? pick(spec.pick[band])
      : (() => {
          const [lo, hi, dp] = spec.value[band];
          return between(lo, hi, dp);
        })();
    const age = int(1, 118);
    const row = result({
      id: `SYN-${String(2000 + i).padStart(4, '0')}`,
      name: `Synthetic Patient ${2000 + i}`,
      test,
      value,
      lab,
      clinician: pick(CLINICIANS),
      age,
    });

    const extra = rand();
    if (extra < 0.05) {
      // Repeat test ordered but not taken: no result yet (FR15.2).
      row.value = '';
      row.date_resulted = '';
      row.date_ordered = daysAgo(int(1, 12));
    } else if (extra < 0.1 && band !== 'Normal') {
      row.followup_action = 'repeat test';
    } else if (extra < 0.16 && band !== 'Normal') {
      row.followup_note = pick(FREE_TEXT_NOTES); // follow-up only in free text
    } else if (extra < 0.2) {
      row.date_reviewed = daysAgo(Math.max(0, age - 1)); // reviewed, nothing noted
    } else if (extra < 0.24) {
      row.contact_attempts = String(int(1, 3));
      row.contact_outcome = 'no response';
    } else if (extra < 0.26) {
      row.urgency_note = 'Patient asked for an earlier slot';
    }
    filler.push(row);
  }

  // ---- shuffle (seeded) and write ------------------------------------------
  const all = [...planted.map((p) => p.row), ...filler];
  for (let i = all.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }

  const quote = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
  const csv = [COLUMNS.join(','), ...all.map((r) => COLUMNS.map((c) => quote(r[c])).join(','))]
    .join('\n')
    .concat('\n');

  const key = {
    generated_for: today,
    rows: all.length,
    note: 'line is the file line number (the header is line 1), the same number the load summary uses for rejected rows.',
    planted: planted.map(({ uat, role, row }) => ({
      uat,
      role,
      patient_id: row.patient_id,
      test_type: row.test_type,
      value: row.value,
      lab: row.lab,
      lab_range: row.lab_range,
      line: all.indexOf(row) + 2,
    })),
  };
  return { csv, key };
}

const invokedDirectly = resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const args = parseArgs(process.argv.slice(2));
  const out = resolve(args.out ?? join(ROOT, 'e2e', 'fixtures'));
  const today = args.today ?? new Date().toLocaleDateString('en-CA');
  const { csv, key } = generate({ today, seed: args.seed ? Number(args.seed) : undefined });
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'demo-300.csv'), csv);
  writeFileSync(join(out, 'demo-300.key.json'), `${JSON.stringify(key, null, 2)}\n`);
  console.log(`Wrote ${key.rows} rows for ${today} to ${out}`);
}
