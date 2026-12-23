// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { generate } from './gen-demo-data.mjs';

type Planted = { uat: string; patient_id: string; test_type: string; lab: string; line: number };
type Key = { rows: number; planted: Planted[] };

const TODAY = '2026-12-22';
const { csv, key } = generate({ today: TODAY }) as { csv: string; key: Key };
const lines = csv.trimEnd().split('\n');
const column = (name: string) => {
  const index = lines[0].split(',').indexOf(name);
  return lines.slice(1).map((line) => line.split(',')[index]);
};

describe('demo data generator (FR15)', () => {
  it('writes 300 rows over at least 3 labs, 4 clinicians and all 10 test types', () => {
    expect(lines).toHaveLength(301);
    expect(key.rows).toBe(300);
    expect(new Set(column('lab')).size).toBeGreaterThanOrEqual(3);
    expect(new Set(column('ordering_clinician')).size).toBeGreaterThanOrEqual(4);
    expect(new Set(column('test_type')).size).toBe(10);
  });

  it('plants every UAT case and the key points at the right file line', () => {
    for (let n = 1; n <= 7; n += 1) {
      expect(key.planted.some((p) => p.uat === `UAT-${n}`)).toBe(true);
    }
    for (const planted of key.planted) {
      expect(lines[planted.line - 1].startsWith(`${planted.patient_id},`)).toBe(true);
    }
  });

  it('plants labs that print different ranges for the same test (UAT-6)', () => {
    const ranges = key.planted.filter((p) => p.uat === 'UAT-6').map((p) => p.lab);
    expect(new Set(ranges).size).toBe(2);
  });

  it('is the same for the same day and seed, and moves with the day', () => {
    expect(generate({ today: TODAY }).csv).toBe(csv);
    expect(generate({ today: '2026-12-23' }).csv).not.toBe(csv);
  });

  it('uses only synthetic patient IDs', () => {
    expect(column('patient_id').every((id) => /^SYN-\d{4}$/.test(id))).toBe(true);
  });
});
