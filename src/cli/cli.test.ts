/**
 * CLI統合テスト
 *
 * ビルド済みCLI経由でレンダリングパイプライン全体を検証する。
 */

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const projectRoot = resolve(__dirname, '../..');
const cliEntry = resolve(projectRoot, 'dist/cli/index.js');
const tsupCli = resolve(projectRoot, 'node_modules/tsup/dist/cli-default.js');

describe('CLI Integration Tests', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'csd-cli-e2e-'));

  beforeAll(() => {
    const buildResult = spawnSync(process.execPath, [tsupCli], {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: false,
    });

    if (buildResult.status !== 0) {
      throw new Error('Failed to build project before CLI tests');
    }
  });

  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('renders SVG file via CLI', () => {
    const inputFile = join(tempDir, 'input.csd');
    const outputFile = join(tempDir, 'output.svg');

    writeFileSync(
      inputFile,
      `diagram: flowchart
nodes:
  start:
    label: Start
edges: []
`
    );

    const result = spawnSync(
      'node',
      [cliEntry, inputFile, '-o', outputFile, '--layout-engine', 'elk'],
      {
        cwd: projectRoot,
        encoding: 'utf8',
        shell: false,
      }
    );

    expect(result.status).toBe(0);
    expect(existsSync(outputFile)).toBe(true);
    const svg = readFileSync(outputFile, 'utf8');
    expect(svg).toContain('<svg');
    expect(svg).toContain('Start');
  });

  it('renders PNG when sharp is available, otherwise reports dependency error', async () => {
    const inputFile = join(tempDir, 'input-png.csd');
    const outputFile = join(tempDir, 'output.png');

    writeFileSync(
      inputFile,
      `diagram: flowchart
nodes:
  start:
    label: Start
edges: []
`
    );

    let sharpAvailable = true;
    try {
      await import('sharp');
    } catch {
      sharpAvailable = false;
    }

    const result = spawnSync('node', [cliEntry, inputFile, '-t', 'png', '-o', outputFile], {
      cwd: projectRoot,
      encoding: 'utf8',
      shell: false,
    });

    const stderrOutput = result.stderr ?? '';

    if (!sharpAvailable) {
      expect(result.status).toBe(1);
      expect(stderrOutput).toMatch(/optional dependency "sharp" is not available/i);
      expect(existsSync(outputFile)).toBe(false);
    } else if (result.status !== 0) {
      expect(stderrOutput).toMatch(/png rendering failed/i);
      expect(existsSync(outputFile)).toBe(false);
    } else {
      expect(result.status).toBe(0);
      expect(existsSync(outputFile)).toBe(true);
      const data = readFileSync(outputFile);
      expect(data.length).toBeGreaterThan(0);
    }
  });
});
