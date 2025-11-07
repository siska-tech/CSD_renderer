import { describe, it, expect, vi } from 'vitest';
import { render, renderToPNG } from './render';
import { CSDRenderError, CSDLayoutError } from '../errors';
import { AdapterFactory } from '../layout/adapter-factory';
import * as svgRenderer from '../renderer/svg-renderer';
import type { Config, LayoutedGraph } from '../ast/types';

// png-converterのモック
vi.mock('../renderer/png-converter', () => ({
  convertSVGToPNG: vi.fn(async () => Buffer.from('mock-png')),
}));

const simpleCSD = `
diagram: flowchart
nodes:
  start:
    label: Start
  end:
    label: End
edges:
  - from: start
    to: end
`;

describe('render', () => {
  it('returns an SVG string for valid CSD input', async () => {
    const svg = await render(simpleCSD);

    expect(svg).toContain('<svg');
    expect(svg.trim()).toMatch(/<svg[\s\S]*<\/svg>$/);
  });

  it('merges layout options from document config and render options', async () => {
    const layoutGraph: LayoutedGraph = {
      width: 400,
      height: 300,
      nodes: [],
      edges: [],
    };

    const processMock = vi.fn(async (_document: unknown, config?: Config) => {
      expect(config?.layout_options).toEqual({ spacing: 80, ranksep: 24 });
      return layoutGraph;
    });

    const adapterMock = {
      process: processMock,
    } as any;

    const createSpy = vi.spyOn(AdapterFactory, 'create').mockReturnValue(adapterMock);
    const renderSVGSpy = vi.spyOn(svgRenderer, 'renderSVG').mockReturnValue('<svg></svg>');

    const csd = `
diagram: flowchart
nodes:
  start:
    label: Start
  end:
    label: End
edges:
  - from: start
    to: end
config:
  layout_engine: elk
  layout_options:
    spacing: 80
`;

    const result = await render(csd, {
      layoutEngine: 'dagre',
      layoutOptions: { ranksep: 24 },
    });

    expect(result).toBe('<svg></svg>');
    expect(createSpy).toHaveBeenCalledTimes(1);

    const configArg = createSpy.mock.calls[0]?.[0];
    expect(configArg).toBeDefined();
    expect(configArg?.layout_engine).toBe('dagre');
    expect(processMock).toHaveBeenCalledTimes(1);
    expect(renderSVGSpy).toHaveBeenCalledWith(layoutGraph, undefined);

    createSpy.mockRestore();
    renderSVGSpy.mockRestore();
  });

  it('rejects when CSD input string is empty', async () => {
    await expect(render('')).rejects.toBeInstanceOf(CSDRenderError);
  });

  it('wraps unexpected layout errors in CSDLayoutError', async () => {
    const adapterMock = {
      process: vi.fn(async () => {
        throw new Error('layout boom');
      }),
    } as any;

    const createSpy = vi.spyOn(AdapterFactory, 'create').mockReturnValue(adapterMock);

    await expect(render(simpleCSD)).rejects.toBeInstanceOf(CSDLayoutError);

    createSpy.mockRestore();
  });
});

describe('renderToPNG', () => {
  it('converts SVG output to PNG buffer', async () => {
    const { convertSVGToPNG } = await import('../renderer/png-converter');
    vi.mocked(convertSVGToPNG).mockResolvedValueOnce(Buffer.from('mock-png'));

    const pngBuffer = await renderToPNG(simpleCSD, {
      width: 256,
      scale: 2,
      backgroundColor: '#ffffff',
    });

    expect(pngBuffer).toBeInstanceOf(Buffer);
    expect(convertSVGToPNG).toHaveBeenCalled();

    const callArgs = vi.mocked(convertSVGToPNG).mock.calls[0];
    if (callArgs) {
      const [svgArg, optionsArg] = callArgs;
      expect(svgArg).toContain('<svg');
      expect(optionsArg).toEqual({
        width: 256,
        height: undefined,
        scale: 2,
        backgroundColor: '#ffffff',
      });
    }

    vi.clearAllMocks();
  });

  it('wraps PNG conversion availability errors', async () => {
    const { convertSVGToPNG } = await import('../renderer/png-converter');
    vi.mocked(convertSVGToPNG).mockRejectedValueOnce(
      Object.assign(new Error('module not found'), { code: 'MODULE_NOT_FOUND' })
    );

    await expect(renderToPNG(simpleCSD)).rejects.toThrow(
      /optional dependency "sharp" is not available/
    );

    vi.clearAllMocks();
  });

  it('wraps other PNG conversion errors in CSDRenderError', async () => {
    const { convertSVGToPNG } = await import('../renderer/png-converter');
    vi.mocked(convertSVGToPNG).mockRejectedValueOnce(new Error('conversion failed'));

    await expect(renderToPNG(simpleCSD)).rejects.toBeInstanceOf(CSDRenderError);

    vi.clearAllMocks();
  });
});
