/**
 * SVGレンダラーのテスト
 */

import { describe, it, expect } from 'vitest';
import { renderSVG } from './svg-renderer';
import { LayoutedGraph, LayoutedNode, LayoutedEdge, Node, Edge, Classes } from '../ast/types';

describe('renderSVG', () => {
  // TC-REN-001: レイアウト済みグラフからSVG文字列が生成されること
  it('should generate SVG string from layouted graph', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toBeDefined();
    expect(typeof svg).toBe('string');
    expect(svg.length).toBeGreaterThan(0);
  });

  // TC-REN-002: SVGがW3C標準に準拠していること（XML名前空間等）
  it('should generate W3C compliant SVG with XML namespace', () => {
    const graph: LayoutedGraph = {
      nodes: [],
      edges: [],
      width: 100,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(svg).toMatch(/^<svg/);
    expect(svg).toMatch(/<\/svg>$/);
  });

  // TC-REN-003: SVGに`width`と`height`属性が含まれること
  it('should include width and height attributes in SVG', () => {
    const graph: LayoutedGraph = {
      nodes: [],
      edges: [],
      width: 500,
      height: 300,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('width="500"');
    expect(svg).toContain('height="300"');
  });

  // TC-REN-004: ノードがSVG要素として正しくレンダリングされること
  it('should render nodes as SVG elements', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Test Node',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<g class="nodes">');
    expect(svg).toContain('<rect');
    expect(svg).toContain('x="10"');
    expect(svg).toContain('y="20"');
    expect(svg).toContain('width="100"');
    expect(svg).toContain('height="50"');
    expect(svg).toContain('Test Node');
  });

  // TC-REN-005: エッジがSVG要素として正しくレンダリングされること
  it('should render edges as SVG elements', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<g class="edges">');
    expect(svg).toContain('<path');
    expect(svg).toContain('class="edge"');
  });

  // エッジにパス制御点がある場合のテスト
  it('should render edges with path control points', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          points: [
            { x: 60, y: 45 },
            { x: 100, y: 45 },
            { x: 200, y: 45 },
          ],
          edge: {
            from: 'node1',
            to: 'node2',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<path');
    expect(svg).toContain('d="M 60 45 L 100 45 L 200 45"');
  });

  // ノードの形状テスト（rectangle）
  it('should render rectangle nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Rectangle',
            shape: 'rectangle',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<rect');
  });

  // ノードの形状テスト（circle）
  it('should render circle nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 100,
          node: {
            id: 'node1',
            label: 'Circle',
            shape: 'circle',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 150,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<circle');
    expect(svg).toContain('cx="60"');
    expect(svg).toContain('cy="70"');
    expect(svg).toContain('r="50"');
  });

  // ノードの形状テスト（ellipse）
  it('should render ellipse nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Ellipse',
            shape: 'ellipse',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('<ellipse');
    expect(svg).toContain('cx="60"');
    expect(svg).toContain('cy="45"');
    expect(svg).toContain('rx="50"');
    expect(svg).toContain('ry="25"');
  });

  // クラス属性のテスト
  it('should include class attributes in nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node',
            class: 'test-class',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('class="node test-class"');
  });

  // 複数のクラス属性のテスト
  it('should include multiple class attributes in nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node',
            class: ['class1', 'class2'],
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('class="node class1 class2"');
  });

  // スタイル属性のテスト
  it('should include style attributes in nodes', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node',
            style: {
              fill: 'red',
              stroke: 'blue',
            },
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('style="');
    expect(svg).toContain('fill: red');
    expect(svg).toContain('stroke: blue');
  });

  // XMLエスケープのテスト
  it('should escape XML special characters in labels', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Test & <Node>',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('Test &amp; &lt;Node&gt;');
    expect(svg).not.toContain('Test & <Node>');
  });

  // エッジのラベルテスト
  it('should render edge labels', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
            label: 'Edge Label',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('Edge Label');
  });

  // 空のグラフのテスト
  it('should handle empty graph', () => {
    const graph: LayoutedGraph = {
      nodes: [],
      edges: [],
      width: 0,
      height: 0,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('width="0"');
    expect(svg).toContain('height="0"');
    expect(svg).toContain('<g class="nodes">');
    expect(svg).toContain('<g class="edges">');
  });

  // TC-REN-007: エッジに適用されたクラス名がSVGの`class`属性に反映されること
  it('should apply class name to edge', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
            class: 'edge-class',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('class="edge edge-class"');
  });

  // TC-REN-011: エッジの`style`ブロックがSVGの`style`属性に反映されること
  it('should apply inline style to edge', () => {
    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
            style: {
              stroke: 'green',
              strokeWidth: 3,
            },
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph);

    expect(svg).toContain('style="');
    expect(svg).toContain('stroke: green');
    expect(svg).toContain('stroke-width: 3');
  });

  // TC-REN-012: インラインスタイルがクラススタイルより優先されること
  it('should prioritize inline style over class style', () => {
    const classes: Classes = {
      'my-class': {
        fill: 'blue',
        stroke: 'black',
        strokeWidth: 2,
      },
    };

    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
            class: 'my-class',
            style: {
              fill: 'red', // インラインスタイルが優先される
            },
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph, classes);

    // インラインスタイルが優先されるため、fillはredになる
    expect(svg).toContain('fill: red');
    // クラススタイルのstrokeとstrokeWidthは適用される
    expect(svg).toContain('stroke: black');
    expect(svg).toContain('stroke-width: 2');
  });

  // クラススタイルの適用テスト
  it('should apply class styles when classes are provided', () => {
    const classes: Classes = {
      highlight: {
        fill: 'yellow',
        stroke: 'orange',
        strokeWidth: 3,
      },
    };

    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
            class: 'highlight',
          },
        },
      ],
      edges: [],
      width: 200,
      height: 100,
    };

    const svg = renderSVG(graph, classes);

    expect(svg).toContain('class="node highlight"');
    expect(svg).toContain('fill: yellow');
    expect(svg).toContain('stroke: orange');
    expect(svg).toContain('stroke-width: 3');
  });

  // エッジにクラススタイルを適用するテスト
  it('should apply class styles to edges', () => {
    const classes: Classes = {
      'dashed-edge': {
        stroke: 'gray',
        strokeWidth: 2,
        strokeDasharray: '5,5',
      },
    };

    const graph: LayoutedGraph = {
      nodes: [
        {
          id: 'node1',
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        {
          id: 'node2',
          x: 150,
          y: 20,
          width: 100,
          height: 50,
          node: {
            id: 'node2',
            label: 'Node 2',
          },
        },
      ],
      edges: [
        {
          from: 'node1',
          to: 'node2',
          edge: {
            from: 'node1',
            to: 'node2',
            class: 'dashed-edge',
          },
        },
      ],
      width: 300,
      height: 100,
    };

    const svg = renderSVG(graph, classes);

    expect(svg).toContain('class="edge dashed-edge"');
    expect(svg).toContain('stroke: gray');
    expect(svg).toContain('stroke-width: 2');
    expect(svg).toContain('stroke-dasharray: 5,5');
  });
});
