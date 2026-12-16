#!/usr/bin/env node
/**
 * Contract types check (US1.4, AC1.4.1).
 *
 * Regenerates the TypeScript types from the back end's committed OpenAPI
 * document into a temporary file and compares them with the committed
 * src/api/schema.d.ts. Exits non-zero when they differ, which means the front
 * end is behind the back end's contract: run `npm run gen:api` and commit.
 *
 *   node scripts/check-api-types.mjs [schema.json] [schema.d.ts]
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'node_modules', 'openapi-typescript', 'bin', 'cli.js');

export const DEFAULT_SCHEMA = resolve(ROOT, '..', 'lab-followup-be', 'openapi.json');
export const DEFAULT_TYPES = join(ROOT, 'src', 'api', 'schema.d.ts');
const TEMP_PARENT = join(ROOT, 'node_modules', '.cache', 'check-api-types');

/** Generate types from `schemaPath` exactly as `npm run gen:api` does. */
export function generateTypes(schemaPath) {
  mkdirSync(TEMP_PARENT, { recursive: true });
  const tempDir = mkdtempSync(join(TEMP_PARENT, 'run-'));
  const outFile = join(tempDir, 'schema.d.ts');
  try {
    const result = spawnSync(process.execPath, [CLI, schemaPath, '-o', outFile], {
      cwd: ROOT,
      encoding: 'utf8',
    });
    if (result.status !== 0) {
      throw new Error(
        `openapi-typescript failed for ${schemaPath}: ${result.stderr || result.stdout}`.trim(),
      );
    }
    return readFileSync(outFile, 'utf8');
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

/** Compare freshly generated types with the committed file. */
export function checkApiTypes(schemaPath = DEFAULT_SCHEMA, typesPath = DEFAULT_TYPES) {
  const generated = generateTypes(schemaPath);
  let committed;
  try {
    committed = readFileSync(typesPath, 'utf8');
  } catch {
    return { ok: false, message: `${typesPath} is missing: run npm run gen:api and commit it.` };
  }
  if (generated !== committed) {
    return {
      ok: false,
      message: `${typesPath} differs from the back end's openapi.json: run npm run gen:api and commit it.`,
    };
  }
  return { ok: true, message: `${typesPath} matches the back end's openapi.json.` };
}

function main(argv) {
  const [schemaPath, typesPath] = argv;
  try {
    const result = checkApiTypes(
      schemaPath ? resolve(schemaPath) : DEFAULT_SCHEMA,
      typesPath ? resolve(typesPath) : DEFAULT_TYPES,
    );
    (result.ok ? console.log : console.error)(result.message);
    return result.ok ? 0 : 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 2;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
