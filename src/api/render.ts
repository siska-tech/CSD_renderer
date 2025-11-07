import { parse } from '../parser';
import { AdapterFactory } from '../layout/adapter-factory';
import { renderSVG } from '../renderer/svg-renderer';
import { CSDLayoutError, CSDRenderError } from '../errors';
import type { Config, Document, LayoutedGraph } from '../ast/types';

export interface RenderOptions {
  layoutEngine?: 'elk' | 'dagre';
  layoutOptions?: Record<string, any>;
}

export interface RenderToPNGOptions extends RenderOptions {
  width?: number;
  height?: number;
  scale?: number;
  backgroundColor?: string;
}

function ensureCSDInput(csdString: string): void {
  if (typeof csdString !== 'string' || !csdString.trim()) {
    throw new CSDRenderError('render failed: CSD input string is empty.');
  }
}

function buildRenderConfig(document: Document, options?: RenderOptions): Config {
  const layoutEngine = options?.layoutEngine ?? document.config?.layout_engine ?? 'elk';
  const mergedLayoutOptions = {
    ...(document.config?.layout_options ?? {}),
    ...(options?.layoutOptions ?? {}),
  };

  const hasLayoutOptions = Object.keys(mergedLayoutOptions).length > 0;

  return {
    layout_engine: layoutEngine,
    layout_options: hasLayoutOptions ? mergedLayoutOptions : undefined,
  } satisfies Config;
}

async function layoutDocument(document: Document, config: Config): Promise<LayoutedGraph> {
  try {
    const adapter = AdapterFactory.create(config);
    return await adapter.process(document, config);
  } catch (error) {
    if (error instanceof CSDLayoutError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    throw new CSDLayoutError(
      `Layout execution failed: ${message}`,
      undefined,
      config.layout_engine
    );
  }
}

export async function render(csdString: string, options?: RenderOptions): Promise<string> {
  ensureCSDInput(csdString);

  const document = parse(csdString);
  const config = buildRenderConfig(document, options);
  const layoutedGraph = await layoutDocument(document, config);

  try {
    return renderSVG(layoutedGraph, document.classes);
  } catch (error) {
    if (error instanceof CSDRenderError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    throw new CSDRenderError(`SVG rendering failed: ${message}`);
  }
}

export async function renderToPNG(
  csdString: string,
  options?: RenderToPNGOptions
): Promise<Buffer> {
  const svg = await render(csdString, options);

  try {
    const { convertSVGToPNG } = await import('../renderer/png-converter');
    return await convertSVGToPNG(svg, {
      width: options?.width,
      height: options?.height,
      scale: options?.scale,
      backgroundColor: options?.backgroundColor,
    });
  } catch (error) {
    if (error instanceof CSDRenderError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);

    if (
      typeof error === 'object' &&
      error &&
      'code' in error &&
      (error as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND'
    ) {
      throw new CSDRenderError(
        'PNG rendering failed: optional dependency "sharp" is not available. Install it to enable PNG rendering.'
      );
    }

    throw new CSDRenderError(`PNG rendering failed: ${message}`);
  }
}
