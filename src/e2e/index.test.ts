/**
 * エンドツーエンドテスト
 *
 * 公開APIを通じて、パイプライン全体の挙動を検証する。
 */

import { describe, expect, it } from 'vitest';
import { parse, render, renderToPNG } from '../api';

const basicCSD = `
diagram: flowchart
nodes:
  start:
    label: Start
    shape: rectangle
  process:
    label: Process
  end:
    label: End
edges:
  - from: start
    to: process
  - from: process
    to: end
`;

describe('End-to-End Tests', () => {
  describe('render function', () => {
    it('renders basic flowchart to SVG', async () => {
      const svg = await render(basicCSD);

      expect(svg).toBeDefined();
      expect(typeof svg).toBe('string');
      expect(svg).toContain('<svg');
      expect(svg).toContain('Start');
      expect(svg).toContain('Process');
      expect(svg).toContain('End');
    });

    it('renders with custom layout engine dagre', async () => {
      const svg = await render(basicCSD, { layoutEngine: 'dagre' });

      expect(svg).toBeDefined();
      expect(svg).toContain('<svg');
    });

    it('renders markdown labels inside foreignObject', async () => {
      const csdWithMarkdown = `
diagram: flowchart
nodes:
  node1:
    label: |
      |md
      **Bold** text
      - Item 1
      - Item 2
edges: []
`;

      const svg = await render(csdWithMarkdown);

      expect(svg).toContain('<foreignObject');
      expect(svg).toContain('<strong>Bold</strong>');
      expect(svg).toContain('<li>Item 1</li>');
      expect(svg).toContain('<li>Item 2</li>');
    });

    it('applies classes and inline styles', async () => {
      const csdWithStyles = `
diagram: flowchart
nodes:
  node1:
    label: Node 1
    class: highlight
    style:
      fill: red
classes:
  highlight:
    stroke: blue
    stroke-width: 2
edges: []
`;

      const svg = await render(csdWithStyles);

      expect(svg).toContain('class="node highlight"');
      expect(svg).toContain('fill: red');
      expect(svg).toContain('stroke: blue');
      expect(svg).toContain('stroke-width: 2');
    });
  });

  describe('parse function', () => {
    it('parses basic CSD document', () => {
      const document = parse(basicCSD);

      expect(document).toBeDefined();
      expect(document.diagram).toBe('flowchart');
      expect(Object.keys(document.nodes)).toEqual(
        expect.arrayContaining(['start', 'process', 'end'])
      );
      expect(document.edges).toHaveLength(2);
    });

    it('throws validation error for invalid yaml', () => {
      expect(() => parse('invalid: yaml')).toThrow();
    });
  });

  describe('complex CSD scenarios', () => {
    it('renders nested nodes', async () => {
      const csdWithNested = `
diagram: flowchart
nodes:
  container:
    label: Container
    nodes:
      inner1:
        label: Inner 1
      inner2:
        label: Inner 2
edges: []
`;

      const svg = await render(csdWithNested);

      expect(svg).toContain('<svg');
      expect(svg).toContain('Container');
      expect(svg).toContain('Inner 1');
      expect(svg).toContain('Inner 2');
    });

    it('renders multiple edges with labels', async () => {
      const csdWithMultipleEdges = `
diagram: flowchart
nodes:
  a:
    label: A
  b:
    label: B
  c:
    label: C
edges:
  - from: a
    to: b
    label: Edge 1
  - from: b
    to: c
    label: Edge 2
`;

      const svg = await render(csdWithMultipleEdges);

      expect(svg).toContain('Edge 1');
      expect(svg).toContain('Edge 2');
    });
  });

  describe('renderToPNG', () => {
    it('renders to PNG when sharp dependency is available', async () => {
      let sharpAvailable = true;
      try {
        await import('sharp');
      } catch {
        sharpAvailable = false;
      }

      if (!sharpAvailable) {
        await expect(renderToPNG(basicCSD)).rejects.toThrow(
          /optional dependency "sharp" is not available/i
        );
        return;
      }

      const pngBuffer = await renderToPNG(basicCSD);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);
    });
  });
});
