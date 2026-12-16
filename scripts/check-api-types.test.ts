// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkApiTypes, generateTypes } from './check-api-types.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(HERE, 'fixtures', 'tiny-openapi.json');
const SCRATCH_PARENT = resolve(HERE, '..', 'node_modules', '.cache', 'check-api-types-test');

describe('check-api-types', () => {
  let scratch: string;

  beforeEach(() => {
    mkdirSync(SCRATCH_PARENT, { recursive: true });
    scratch = mkdtempSync(join(SCRATCH_PARENT, 'case-'));
  });

  afterEach(() => {
    rmSync(scratch, { recursive: true, force: true });
  });

  it('passes when the committed types match, and fails on a difference or a missing file', () => {
    const generated = generateTypes(FIXTURE);
    expect(generated).toContain('Health');

    const matching = join(scratch, 'matching.d.ts');
    writeFileSync(matching, generated);
    expect(checkApiTypes(FIXTURE, matching).ok).toBe(true);

    const stale = join(scratch, 'stale.d.ts');
    writeFileSync(stale, generated.replace('"ok"', '"stale"'));
    const staleResult = checkApiTypes(FIXTURE, stale);
    expect(staleResult.ok).toBe(false);
    expect(staleResult.message).toContain('npm run gen:api');

    expect(checkApiTypes(FIXTURE, join(scratch, 'missing.d.ts')).ok).toBe(false);
    expect(() => generateTypes(join(scratch, 'no-such-schema.json'))).toThrow(/openapi-typescript/);
  });
});
