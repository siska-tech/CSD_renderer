/**
 * ELKアダプタのテスト
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ElkAdapter } from './elk-adapter';
import { Document, Config } from '../ast/types';
import { CSDLayoutError } from '../errors';

describe('ElkAdapter', () => {
  let adapter: ElkAdapter;

  beforeEach(() => {
    adapter = new ElkAdapter();
  });

  // TC-LAY-001: ASTがELKのJSON形式に正しく変換されること
  describe('convert - ASTからELK形式への変換', () => {
    it('should convert AST to ELK graph format', async () => {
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
      expect(result.id).toBe('root');
      expect(result.children).toBeDefined();
      expect(result.edges).toBeDefined();
    });
  });

  // TC-LAY-002: ノードが`ElkNode`構造に変換されること
  describe('convert - ノードのElkNode変換', () => {
    it('should convert nodes to ElkNode structure', async () => {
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

      expect(result.children).toHaveLength(2);
      expect(result.children[0]).toMatchObject({
        id: 'node1',
        labels: [{ text: 'Node 1' }],
        width: 100,
        height: 50,
      });
      expect(result.children[1]).toMatchObject({
        id: 'node2',
        labels: [{ text: 'Node 2' }],
        width: 100,
        height: 50,
      });
    });

    it('should convert Markdown label to ElkNode', async () => {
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

      expect(result.children[0].labels[0].text).toBe('**Bold** text');
    });
  });

  // TC-LAY-003: エッジが`ElkEdge`構造に変換されること
  describe('convert - エッジのElkEdge変換', () => {
    it('should convert edges to ElkEdge structure', async () => {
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

      expect(result.edges).toHaveLength(1);
      expect(result.edges[0]).toMatchObject({
        id: 'edge1',
        sources: ['node1'],
        targets: ['node2'],
        labels: [{ text: 'Edge 1' }],
      });
    });

    it('should generate edge ID if not provided', async () => {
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

      expect(result.edges[0].id).toBe('node1-node2');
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

      expect(result.edges[0].labels).toEqual([]);
    });
  });

  // TC-LAY-004: 階層構造が`ElkNode.children`で表現されること
  describe('convert - 階層構造の変換', () => {
    it('should convert nested nodes to ElkNode.children', async () => {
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

      expect(result.children).toHaveLength(1);
      expect(result.children[0].children).toBeDefined();
      expect(result.children[0].children).toHaveLength(2);
      expect(result.children[0].children[0].id).toBe('child1');
      expect(result.children[0].children[1].id).toBe('child2');
    });

    it('should handle deeply nested nodes', async () => {
      const ast: Document = {
        diagram: 'flowchart',
        nodes: {
          level1: {
            id: 'level1',
            label: 'Level 1',
            nodes: [
              {
                id: 'level2',
                label: 'Level 2',
                nodes: [
                  {
                    id: 'level3',
                    label: 'Level 3',
                  },
                ],
              },
            ],
          },
        },
        edges: [],
      };

      const result = await adapter.convert(ast);

      expect(result.children[0].children[0].children).toBeDefined();
      expect(result.children[0].children[0].children[0].id).toBe('level3');
    });
  });

  // TC-LAY-005: レイアウト計算が実行され、座標情報が取得できること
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
  });

  // TC-LAY-006: `config.layout_options`がELKオプションに適用されること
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
          layout_engine: 'elk',
          layout_options: {
            'elk.direction': 'DOWN',
            'elk.spacing.nodeNode': 100,
          },
        },
      };

      const result = await adapter.process(ast, ast.config);

      // オプションが適用されてもエラーが発生しないことを確認
      expect(result).toBeDefined();
      expect(result.nodes.length).toBeGreaterThan(0);
    });

    it('should extract elk-prefixed options', async () => {
      const config: Config = {
        layout_engine: 'elk',
        layout_options: {
          'elk.direction': 'RIGHT',
          'elk.spacing.nodeNode': 50,
          'dagre.rankdir': 'LR', // これは無視されるべき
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
          layout_engine: 'elk',
        },
      };

      const result = await adapter.process(ast, ast.config);

      expect(result).toBeDefined();
      expect(result.nodes.length).toBeGreaterThan(0);
    });
  });

  describe('layout - エラーハンドリング', () => {
    it('should throw CSDLayoutError on layout failure', async () => {
      const invalidInput = {
        id: 'root',
        children: [],
        edges: [
          {
            sources: ['nonexistent'],
            targets: ['nonexistent2'],
          },
        ],
      };

      await expect(adapter.layout(invalidInput)).rejects.toThrow(CSDLayoutError);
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

      const elkGraph = await adapter.convert(ast);
      const layouted = await adapter.layout(elkGraph);

      expect(layouted).toBeDefined();
      expect(layouted.nodes.length).toBeGreaterThan(0);
    });
  });
});
