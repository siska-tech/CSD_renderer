import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCLI, parseArgs } from './index';
import { CSDParseError } from '../errors';
import { render, renderToPNG } from '../api';

vi.mock('../api', () => ({
  render: vi.fn().mockResolvedValue('<svg />'),
  renderToPNG: vi.fn().mockResolvedValue(Buffer.from('png')),
}));

const mockedRender = vi.mocked(render);
const mockedRenderToPNG = vi.mocked(renderToPNG);

describe('CLI argument parsing', () => {
  it('parses basic arguments correctly', () => {
    const options = parseArgs(['input.csd', '-o', 'out.svg', '--layout-engine', 'dagre']);
    expect(options.input).toBe('input.csd');
    expect(options.output).toBe('out.svg');
    expect(options.layoutEngine).toBe('dagre');
  });

  it('normalizes output format to lowercase', () => {
    const options = parseArgs(['input.csd', '--output-format', 'PNG']);
    expect(options.format).toBe('png');
  });

  it('throws on unknown option', () => {
    expect(() => parseArgs(['input.csd', '--unknown'])).toThrowError('Unknown option: "--unknown".');
  });
});

describe('runCLI', () => {
  let tempDir: string;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

  beforeAll(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'csd-cli-test-'));
  });

  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    vi.clearAllMocks();
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    mockedRender.mockResolvedValue('<svg />');
    mockedRenderToPNG.mockResolvedValue(Buffer.from('png'));
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('returns 0 when showing help', async () => {
    const code = await runCLI(['--help']);
    expect(code).toBe(0);
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it('renders to SVG with defaults', async () => {
    const inputPath = join(tempDir, 'input.csd');
    writeFileSync(inputPath, 'diagram: {}');

    const code = await runCLI([inputPath]);

    expect(code).toBe(0);
    expect(mockedRender).toHaveBeenCalledWith('diagram: {}', { layoutEngine: undefined });
  });

  it('passes the layout engine option to renderer', async () => {
    const inputPath = join(tempDir, 'input.csd');
    writeFileSync(inputPath, 'diagram: {}');

    const code = await runCLI([inputPath, '--layout-engine', 'dagre']);

    expect(code).toBe(0);
    expect(mockedRender).toHaveBeenCalledWith('diagram: {}', { layoutEngine: 'dagre' });
  });

  it('renders to PNG when requested', async () => {
    const inputPath = join(tempDir, 'input.csd');
    const outputPath = join(tempDir, 'output', 'output.png');
    writeFileSync(inputPath, 'diagram: {}');

    const code = await runCLI([inputPath, '-t', 'png', '-o', outputPath]);

    expect(code).toBe(0);
    expect(mockedRenderToPNG).toHaveBeenCalled();
  });

  it('reports parser errors with line information', async () => {
    const inputPath = join(tempDir, 'input.csd');
    writeFileSync(inputPath, 'diagram: {}');

    mockedRender.mockRejectedValue(
      new CSDParseError('Syntax error', { line: 3, column: 5 })
    );

    const code = await runCLI([inputPath]);

    expect(code).toBe(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining('line 3, column 5')
    );
  });

  it('fails for invalid output format', async () => {
    const inputPath = join(tempDir, 'input.csd');
    writeFileSync(inputPath, 'diagram: {}');

    const code = await runCLI([inputPath, '--output-format', 'pdf']);

    expect(code).toBe(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Invalid output format: "pdf". Supported formats are svg and png.'
    );
  });
});

