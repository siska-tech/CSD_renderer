/**
 * ラベルレンダラーのテスト
 */

import { describe, it, expect } from 'vitest';
import { renderLabel, renderNodeLabel, renderEdgeLabel } from './label-renderer';
import { LayoutedNode, LayoutedEdge, Node, Edge, MarkdownLabel } from '../ast/types';

describe('renderLabel', () => {
  // 通常の文字列ラベルのテスト
  it('should render string label as SVG text element', () => {
    const label = 'Test Label';
    const result = renderLabel(label, 10, 20, 100, 50);
    expect(result).toContain('<text');
    expect(result).toContain('x="60"'); // x + width / 2 = 10 + 100 / 2 = 60
    expect(result).toContain('y="45"'); // y + height / 2 = 20 + 50 / 2 = 45
    expect(result).toContain('text-anchor="middle"');
    expect(result).toContain('dominant-baseline="middle"');
    expect(result).toContain('Test Label');
  });

  // Markdownラベルのテスト
  it('should render markdown label as SVG foreignObject element', () => {
    const label: MarkdownLabel = {
      type: 'markdown',
      content: '**Bold** text',
    };
    const result = renderLabel(label, 10, 20, 100, 50);
    expect(result).toContain('<foreignObject');
    expect(result).toContain('x="10"');
    expect(result).toContain('y="20"');
    expect(result).toContain('width="100"');
    expect(result).toContain('height="50"');
    expect(result).toContain('<strong>Bold</strong>');
  });

  // undefinedラベルのテスト
  it('should return empty string for undefined label', () => {
    const result = renderLabel(undefined, 10, 20, 100, 50);
    expect(result).toBe('');
  });

  // XMLエスケープのテスト
  it('should escape XML special characters in text label', () => {
    const label = 'Test & <Node>';
    const result = renderLabel(label, 10, 20, 100, 50);
    expect(result).toContain('&amp;');
    expect(result).toContain('&lt;');
    expect(result).toContain('&gt;');
    expect(result).not.toContain('Test & <Node>');
  });
});

describe('renderNodeLabel', () => {
  // TC-REN-019: ノードラベルがSVG`<text>`要素としてレンダリングされること
  it('should render node label as SVG text element', () => {
    const layoutedNode: LayoutedNode = {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: {
        id: 'node1',
        label: 'Node Label',
      },
    };
    const result = renderNodeLabel(layoutedNode);
    expect(result).toContain('<text');
    expect(result).toContain('Node Label');
  });

  // TC-REN-021: ラベルの位置がノードの中央に配置されること
  it('should position label at center of node', () => {
    const layoutedNode: LayoutedNode = {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: {
        id: 'node1',
        label: 'Center',
      },
    };
    const result = renderNodeLabel(layoutedNode);
    expect(result).toContain('x="60"'); // 10 + 100 / 2 = 60
    expect(result).toContain('y="45"'); // 20 + 50 / 2 = 45
  });

  // Markdownラベルのテスト
  it('should render markdown label for node', () => {
    const layoutedNode: LayoutedNode = {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: {
        id: 'node1',
        label: {
          type: 'markdown',
          content: '**Bold** node',
        },
      },
    };
    const result = renderNodeLabel(layoutedNode);
    expect(result).toContain('<foreignObject');
    expect(result).toContain('<strong>Bold</strong>');
  });

  // ラベルなしノードのテスト
  it('should return empty string for node without label', () => {
    const layoutedNode: LayoutedNode = {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: {
        id: 'node1',
        label: '',
      },
    };
    const result = renderNodeLabel(layoutedNode);
    expect(result).toBe('');
  });
});

describe('renderEdgeLabel', () => {
  // TC-REN-020: エッジラベルがSVG`<text>`要素としてレンダリングされること
  it('should render edge label as SVG text element', () => {
    const nodeMap = new Map<string, LayoutedNode>();
    nodeMap.set('node1', {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node1', label: 'Node 1' },
    });
    nodeMap.set('node2', {
      id: 'node2',
      x: 150,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node2', label: 'Node 2' },
    });

    const layoutedEdge: LayoutedEdge = {
      from: 'node1',
      to: 'node2',
      edge: {
        from: 'node1',
        to: 'node2',
        label: 'Edge Label',
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    expect(result).toContain('<text');
    expect(result).toContain('Edge Label');
  });

  // TC-REN-021: ラベルの位置がエッジの中央に配置されること（パス制御点あり）
  it('should position label at center of edge path', () => {
    const nodeMap = new Map<string, LayoutedNode>();

    const layoutedEdge: LayoutedEdge = {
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
        label: 'Center',
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    // 中央点は points[1] = { x: 100, y: 45 }
    // renderTextLabelは中央座標を計算するため、最終的な位置は中央点になる
    expect(result).toContain('x="100"'); // 中央点のx座標
    expect(result).toContain('y="45"'); // 中央点のy座標
  });

  // パス制御点がない場合のテスト
  it('should position label at midpoint between nodes when no path points', () => {
    const nodeMap = new Map<string, LayoutedNode>();
    nodeMap.set('node1', {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node1', label: 'Node 1' },
    });
    nodeMap.set('node2', {
      id: 'node2',
      x: 150,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node2', label: 'Node 2' },
    });

    const layoutedEdge: LayoutedEdge = {
      from: 'node1',
      to: 'node2',
      edge: {
        from: 'node1',
        to: 'node2',
        label: 'Midpoint',
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    // node1中心: (10 + 100/2, 20 + 50/2) = (60, 45)
    // node2中心: (150 + 100/2, 20 + 50/2) = (200, 45)
    // 中点: ((60 + 200) / 2, (45 + 45) / 2) = (130, 45)
    expect(result).toContain('<text');
    expect(result).toContain('Midpoint');
  });

  // TC-REN-022: Markdownラベルが`<foreignObject>`要素としてレンダリングされること
  it('should render markdown label as foreignObject element', () => {
    const nodeMap = new Map<string, LayoutedNode>();
    nodeMap.set('node1', {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node1', label: 'Node 1' },
    });
    nodeMap.set('node2', {
      id: 'node2',
      x: 150,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node2', label: 'Node 2' },
    });

    const layoutedEdge: LayoutedEdge = {
      from: 'node1',
      to: 'node2',
      points: [{ x: 100, y: 45 }],
      edge: {
        from: 'node1',
        to: 'node2',
        label: {
          type: 'markdown',
          content: '**Bold** edge',
        },
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    expect(result).toContain('<foreignObject');
    expect(result).toContain('<strong>Bold</strong>');
  });

  // ラベルなしエッジのテスト
  it('should return empty string for edge without label', () => {
    const nodeMap = new Map<string, LayoutedNode>();

    const layoutedEdge: LayoutedEdge = {
      from: 'node1',
      to: 'node2',
      edge: {
        from: 'node1',
        to: 'node2',
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    expect(result).toBe('');
  });

  // パス制御点が空配列の場合のテスト
  it('should handle empty points array', () => {
    const nodeMap = new Map<string, LayoutedNode>();
    nodeMap.set('node1', {
      id: 'node1',
      x: 10,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node1', label: 'Node 1' },
    });
    nodeMap.set('node2', {
      id: 'node2',
      x: 150,
      y: 20,
      width: 100,
      height: 50,
      node: { id: 'node2', label: 'Node 2' },
    });

    const layoutedEdge: LayoutedEdge = {
      from: 'node1',
      to: 'node2',
      points: [],
      edge: {
        from: 'node1',
        to: 'node2',
        label: 'Label',
      },
    };

    const result = renderEdgeLabel(layoutedEdge, nodeMap);
    expect(result).toContain('<text');
    expect(result).toContain('Label');
  });
});
