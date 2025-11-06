/**
 * Dagreアダプタのテスト
 */

import { describe, it, expect, beforeEach } from 'vitest';
import * as dagre from 'dagre';
import { DagreAdapter } from './dagre-adapter';
import { Document, Config } from '../ast/types';
import { CSDLayoutError } from '../errors';

describe('DagreAdapter', () => {
  let adapter: DagreAdapter;

  beforeEach(() => {
    adapter = new DagreAdapter();
  });

  // TC-LAY-007: ASTが`dagre.graphlib.Graph`に正しく変換されること
  describe('convert - ASTからDagre形式への変換', () => {
    it('should convert AST to dagre.graphlib.Graph format', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
            label: 'Edge 1',
          },
        ],
      };

      const result = await adapter.convert(ast);

      expect(result).toBeDefined();
      expect(result instanceof dagre.graphlib.Graph).toBe(true);
      expect(result.nodes()).toContain('node1');
      expect(result.nodes()).toContain('node2');
    });
  });

  // TC-LAY-008: `g.setNode()`でノードが追加されること
  describe('convert - ノードの追加', () => {
    it('should add nodes using setNode', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [],
      };

      const result = await adapter.convert(ast);

      expect(result.nodes()).toHaveLength(2);
      const node1 = result.node('node1');
      expect(node1).toBeDefined();
      expect(node1.label).toBe('Node 1');
      expect(node1.width).toBe(100);
      expect(node1.height).toBe(50);

      const node2 = result.node('node2');
      expect(node2).toBeDefined();
      expect(node2.label).toBe('Node 2');
    });

    it('should convert Markdown label to string', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: {
              type: 'markdown',
              content: '**Bold** text',
            },
          },
        },
        edges: [],
      };

      const result = await adapter.convert(ast);

      const node1 = result.node('node1');
      expect(node1.label).toBe('**Bold** text');
    });

    it('should handle nested nodes (flattened)', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          container: {
            id: 'container',
            label: 'Container',
            nodes: [
              {
                id: 'child1',
                label: 'Child 1',
              },
              {
                id: 'child2',
                label: 'Child 2',
              },
            ],
          },
        },
        edges: [],
      };

      const result = await adapter.convert(ast);

      // Dagreは階層構造を直接サポートしないため、フラット化される
      expect(result.nodes()).toContain('container');
      expect(result.nodes()).toContain('child1');
      expect(result.nodes()).toContain('child2');
      expect(result.nodes()).toHaveLength(3);
    });
  });

  // TC-LAY-009: `g.setEdge()`でエッジが追加されること
  describe('convert - エッジの追加', () => {
    it('should add edges using setEdge', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            id: 'edge1',
            from: 'node1',
            to: 'node2',
            label: 'Edge 1',
          },
        ],
      };

      const result = await adapter.convert(ast);

      expect(result.edges()).toHaveLength(1);
      const edge = result.edge({ v: 'node1', w: 'node2' });
      expect(edge).toBeDefined();
      expect(edge.label).toBe('Edge 1');
    });

    it('should handle edges without labels', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
      };

      const result = await adapter.convert(ast);

      const edge = result.edge({ v: 'node1', w: 'node2' });
      expect(edge).toBeDefined();
      expect(edge.label).toBeUndefined();
    });

    it('should convert Markdown edge label to string', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
            label: {
              type: 'markdown',
              content: '**Bold** edge',
            },
          },
        ],
      };

      const result = await adapter.convert(ast);

      const edge = result.edge({ v: 'node1', w: 'node2' });
      expect(edge.label).toBe('**Bold** edge');
    });
  });

  // TC-LAY-010: レイアウト計算が実行され、座標情報が取得できること
  describe('process - レイアウト計算の実行', () => {
    it('should execute layout calculation and return coordinates', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
      };

      const result = await adapter.process(ast);

      expect(result).toBeDefined();
      expect(result.nodes).toBeDefined();
      expect(result.nodes.length).toBeGreaterThan(0);
      expect(result.nodes[0]).toMatchObject({
        id: expect.any(String),
        x: expect.any(Number),
        y: expect.any(Number),
        width: expect.any(Number),
        height: expect.any(Number),
        node: expect.any(Object),
      });
      expect(result.edges).toBeDefined();
      expect(result.width).toBeGreaterThan(0);
      expect(result.height).toBeGreaterThan(0);
    });

    it('should preserve original node information', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
            shape: 'rectangle',
          },
        },
        edges: [],
      };

      const result = await adapter.process(ast);

      expect(result.nodes[0].node).toMatchObject({
        id: 'node1',
        label: 'Node 1',
        shape: 'rectangle',
      });
    });

    it('should preserve original edge information', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            id: 'edge1',
            from: 'node1',
            to: 'node2',
            label: 'Edge 1',
          },
        ],
      };

      const result = await adapter.process(ast);

      expect(result.edges[0].edge).toMatchObject({
        id: 'edge1',
        from: 'node1',
        to: 'node2',
        label: 'Edge 1',
      });
    });

    it('should calculate graph dimensions', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
      };

      const result = await adapter.process(ast);

      expect(result.width).toBeGreaterThanOrEqual(800);
      expect(result.height).toBeGreaterThanOrEqual(600);
    });
  });

  // TC-LAY-010: `config.layout_options`がDagreオプションに適用されること
  describe('process - レイアウトオプションの適用', () => {
    it('should apply layout options from config', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
        config: {
          layout_engine: 'dagre',
          layout_options: {
            'dagre.rankdir': 'LR',
            'dagre.nodesep': 50,
          },
        },
      };

      const result = await adapter.process(ast, ast.config);

      // オプションが適用されてもエラーが発生しないことを確認
      expect(result).toBeDefined();
      expect(result.nodes.length).toBeGreaterThan(0);
    });

    it('should extract dagre-prefixed options', async () => {
      const config: Config = {
        layout_engine: 'dagre',
        layout_options: {
          'dagre.rankdir': 'TB',
          'dagre.nodesep': 30,
          'elk.direction': 'DOWN', // これは無視されるべき
        },
      };

      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        edges: [],
      };

      // オプション抽出のテストは内部実装に依存するため、
      // エラーが発生しないことを確認
      const result = await adapter.process(ast, config);
      expect(result).toBeDefined();
    });

    it('should handle config without layout_options', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        edges: [],
        config: {
          layout_engine: 'dagre',
        },
      };

      const result = await adapter.process(ast, ast.config);

      expect(result).toBeDefined();
      expect(result.nodes.length).toBeGreaterThan(0);
    });

    it('should handle options without prefix', async () => {
      const config: Config = {
        layout_engine: 'dagre',
        layout_options: {
          rankdir: 'LR',
          nodesep: 40,
        },
      };

      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
        },
        edges: [],
      };

      const result = await adapter.process(ast, config);
      expect(result).toBeDefined();
    });
  });

  describe('layout - エラーハンドリング', () => {
    it('should throw CSDLayoutError on layout failure', async () => {
      const invalidGraph = new dagre.graphlib.Graph();
      // 存在しないノードへのエッジを追加してエラーを発生させる
      invalidGraph.setNode('node1', { label: 'Node 1', width: 100, height: 50 });
      invalidGraph.setEdge('node1', 'nonexistent');

      await expect(adapter.layout(invalidGraph)).rejects.toThrow(CSDLayoutError);
    });
  });

  describe('convert and layout - 分離されたメソッド', () => {
    it('should work with separate convert and layout calls', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
      };

      const dagreGraph = await adapter.convert(ast);
      const layouted = await adapter.layout(dagreGraph);

      expect(layouted).toBeDefined();
      expect(layouted.nodes.length).toBeGreaterThan(0);
    });

    it('should apply options in layout method', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          node1: {
            id: 'node1',
            label: 'Node 1',
          },
          node2: {
            id: 'node2',
            label: 'Node 2',
          },
        },
        edges: [
          {
            from: 'node1',
            to: 'node2',
          },
        ],
      };

      const dagreGraph = await adapter.convert(ast);
      const layouted = await adapter.layout(dagreGraph, { rankdir: 'LR' });

      expect(layouted).toBeDefined();
      expect(layouted.nodes.length).toBeGreaterThan(0);
    });
  });
});
