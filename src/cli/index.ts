#!/usr/bin/env node

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { render, renderToPNG } from '../api';
import { CSDError } from '../errors';

type OutputFormat = 'svg' | 'png';
type LayoutEngine = 'elk' | 'dagre';

export interface CLIOptions {
  input?: string;
  output?: string;
  format?: OutputFormat;
  layoutEngine?: LayoutEngine;
  help?: boolean;
}

const VALID_FORMATS = new Set<OutputFormat>(['svg', 'png']);
const VALID_LAYOUT_ENGINES = new Set<LayoutEngine>(['elk', 'dagre']);

export function parseArgs(args: string[]): CLIOptions {
  const options: CLIOptions = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg) continue;

    switch (arg) {
      case '-o':
      case '--output': {
        const value = args[++index];
        if (!value) {
          throw new Error('Missing value for option "--output".');
        }
        options.output = value;
        break;
      }
      case '-t':
      case '--output-format': {
        const value = args[++index];
        if (!value) {
          throw new Error('Missing value for option "--output-format".');
        }

        const normalized = value.toLowerCase();
        if (!VALID_FORMATS.has(normalized as OutputFormat)) {
          throw new Error(`Invalid output format: "${value}". Supported formats are svg and png.`);
        }
        options.format = normalized as OutputFormat;
        break;
      }
      case '--layout-engine': {
        const value = args[++index];
        if (!value) {
          throw new Error('Missing value for option "--layout-engine".');
        }

        const normalized = value.toLowerCase();
        if (!VALID_LAYOUT_ENGINES.has(normalized as LayoutEngine)) {
          throw new Error(
            `Invalid layout engine: "${value}". Supported engines are elk and dagre.`
          );
        }
        options.layoutEngine = normalized as LayoutEngine;
        break;
      }
      case '-h':
      case '--help':
        options.help = true;
        break;
      default:
        if (arg.startsWith('-')) {
          throw new Error(`Unknown option: "${arg}".`);
        }

        if (!options.input) {
          options.input = arg;
        } else {
          throw new Error('Multiple input files are not supported.');
        }
        break;
    }
  }

  return options;
}

export function printHelp(): void {
  const helpText = `CSD Renderer CLI

Usage:
  csd-render <input> [options]

Options:
  -o, --output <file>        Output file path
  -t, --output-format <fmt>  Output format (svg|png) [default: svg]
  --layout-engine <engine>   Layout engine (elk|dagre) [default: elk]
  -h, --help                 Show this help message

Examples:
  csd-render input.csd -o output.svg
  csd-render input.csd -t png -o output.png
  csd-render input.csd --layout-engine dagre -o output.svg`;

  console.log(helpText);
}

function handleError(error: unknown, inputPath?: string): number {
  if (error instanceof CSDError) {
    console.error(error.formatMessage(inputPath));
    return 1;
  }

  if (error instanceof Error && 'code' in error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === 'ENOENT') {
      console.error(`File not found: ${nodeError.path ?? inputPath ?? '<unknown>'}`);
      return 1;
    }
    if (nodeError.code === 'EACCES' || nodeError.code === 'EPERM') {
      console.error(`Permission denied: ${nodeError.path ?? '<unknown>'}`);
      return 1;
    }
  }

  const message = error instanceof Error ? error.message : String(error);
  console.error(`Unexpected error: ${message}`);
  return 1;
}

async function renderDocument(
  csdString: string,
  format: OutputFormat,
  layoutEngine?: LayoutEngine
): Promise<string | Buffer> {
  if (format === 'png') {
    return renderToPNG(csdString, {
      layoutEngine,
    });
  }

  return render(csdString, {
    layoutEngine,
  });
}

function resolveOutputPath(output: string | undefined, format: OutputFormat): string {
  if (output) {
    return resolve(process.cwd(), output);
  }

  const defaultName = format === 'png' ? 'output.png' : 'output.svg';
  return resolve(process.cwd(), defaultName);
}

async function writeOutputFile(outputPath: string, content: string | Buffer): Promise<void> {
  const directory = dirname(outputPath);
  if (directory && directory !== '.' && directory !== '') {
    await mkdir(directory, { recursive: true });
  }

  if (Buffer.isBuffer(content)) {
    await writeFile(outputPath, content);
  } else {
    await writeFile(outputPath, content, 'utf8');
  }
}

export async function runCLI(rawArgs: string[] = process.argv.slice(2)): Promise<number> {
  let options: CLIOptions;

  try {
    options = parseArgs(rawArgs);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    printHelp();
    return 1;
  }

  if (options.help || !options.input) {
    printHelp();
    return 0;
  }

  const format = options.format ?? 'svg';
  const inputPath = resolve(process.cwd(), options.input);

  try {
    const csdString = await readFile(inputPath, 'utf8');
    const outputContent = await renderDocument(csdString, format, options.layoutEngine);
    const outputPath = resolveOutputPath(options.output, format);

    await writeOutputFile(outputPath, outputContent);

    console.log(`Successfully rendered to ${outputPath}`);
    return 0;
  } catch (error) {
    return handleError(error, inputPath);
  }
}

// Run CLI if executed directly (not imported)
// Check if the current file is the entry point
const scriptPath = process.argv[1];
if (scriptPath) {
  const resolvedEntryPath = resolve(fileURLToPath(import.meta.url));
  const resolvedScriptPath = resolve(scriptPath);

  if (resolvedEntryPath === resolvedScriptPath) {
    runCLI().then(
      (code) => {
        process.exit(code);
      },
      (error) => {
        handleError(error);
        process.exit(1);
      }
    );
  }
}
