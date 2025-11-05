/**
 * スキーマ検証のテスト
 */

import { describe, it, expect } from 'vitest';
import { validateSchema, validateEdges } from './schema-validator';
import { CSDSemanticError } from '../errors';

describe('validateSchema', () => {
  // TC-PAR-006: `diagram: flowchart`が正しく認識されること
  describe('サポートされているダイアグラムタイプの検証', () => {
    it('should accept flowchart diagram type', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    // TC-PAR-007: `diagram: sequence`が正しく認識されること
    it('should accept sequence diagram type', () => {
      const data = {
        diagram: 'sequence',
        nodes: {
          node1: { label: 'Actor1' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    // TC-PAR-008: `diagram: er`が正しく認識されること
    it('should accept er diagram type', () => {
      const data = {
        diagram: 'er',
        nodes: {
          node1: { label: 'Entity1' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    // TC-PAR-009: `diagram: cloud`が正しく認識されること
    it('should accept cloud diagram type', () => {
      const data = {
        diagram: 'cloud',
        nodes: {
          node1: { label: 'Service1' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    // TC-PAR-010: サポートされていない`diagram`タイプが検出されること
    it('should reject unsupported diagram type', () => {
      const data = {
        diagram: 'unsupported',
        nodes: {
          node1: { label: 'Node1' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow('Unsupported diagram type: unsupported');
    });

    it('should reject empty string as diagram type', () => {
      const data = {
        diagram: '',
        nodes: {
          node1: { label: 'Node1' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });
  });

  // TC-PAR-011: `diagram`キーが存在しない場合、エラーが発生すること
  describe('diagramキーの検証', () => {
    it('should throw error when diagram key is missing', () => {
      const data = {
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow("Missing required 'diagram' key");
    });

    it('should throw error when diagram is null', () => {
      const data = {
        diagram: null,
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when diagram is undefined', () => {
      const data = {
        diagram: undefined,
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });
  });

  describe('nodesの構造検証', () => {
    it('should accept valid nodes object', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    it('should throw error when nodes is missing', () => {
      const data = {
        diagram: 'flowchart',
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow("'nodes' must be a map (object)");
    });

    it('should throw error when nodes is null', () => {
      const data = {
        diagram: 'flowchart',
        nodes: null,
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when nodes is an array', () => {
      const data = {
        diagram: 'flowchart',
        nodes: [{ label: 'Start' }],
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow("'nodes' must be a map (object)");
    });

    it('should throw error when nodes is a string', () => {
      const data = {
        diagram: 'flowchart',
        nodes: 'invalid',
        edges: [],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should accept empty nodes object', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {},
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });
  });

  describe('edgesの構造検証', () => {
    it('should accept valid edges array', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: 'node1', to: 'node2' }],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    it('should throw error when edges is missing', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow("'edges' must be an array");
    });

    it('should throw error when edges is null', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
        edges: null,
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when edges is an object', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
        edges: { edge1: { from: 'node1', to: 'node2' } },
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow("'edges' must be an array");
    });

    it('should accept empty edges array', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });
  });

  // TC-PAR-019: 存在しないノードIDを参照するエッジが検出されること
  describe('エッジのセマンティック検証', () => {
    it('should accept valid edges referencing existing nodes', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'Process' },
          node3: { label: 'End' },
        },
        edges: [
          { from: 'node1', to: 'node2' },
          { from: 'node2', to: 'node3' },
        ],
      };
      expect(() => validateSchema(data)).not.toThrow();
    });

    it('should throw error when edge references non-existent from node', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: 'nonexistent', to: 'node2' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow(
        "Node 'nonexistent' referenced in edge is not defined"
      );
    });

    it('should throw error when edge references non-existent to node', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: 'node1', to: 'nonexistent' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      expect(() => validateSchema(data)).toThrow(
        "Node 'nonexistent' referenced in edge is not defined"
      );
    });

    it('should throw error when edge has missing from property', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ to: 'node2' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when edge has missing to property', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: 'node1' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when edge has empty string from', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: '', to: 'node2' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error when edge has empty string to', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
          node2: { label: 'End' },
        },
        edges: [{ from: 'node1', to: '' }],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
    });

    it('should throw error for multiple invalid edges', () => {
      const data = {
        diagram: 'flowchart',
        nodes: {
          node1: { label: 'Start' },
        },
        edges: [
          { from: 'nonexistent1', to: 'node1' },
          { from: 'node1', to: 'nonexistent2' },
        ],
      };
      expect(() => validateSchema(data)).toThrow(CSDSemanticError);
      // 最初のエラーが検出される
      expect(() => validateSchema(data)).toThrow(
        "Node 'nonexistent1' referenced in edge is not defined"
      );
    });
  });
});

describe('validateEdges', () => {
  it('should accept valid edges', () => {
    const nodes = {
      node1: { label: 'Start' },
      node2: { label: 'End' },
    };
    const edges = [{ from: 'node1', to: 'node2' }];
    expect(() => validateEdges(nodes, edges)).not.toThrow();
  });

  it('should throw error for non-existent from node', () => {
    const nodes = {
      node1: { label: 'Start' },
      node2: { label: 'End' },
    };
    const edges = [{ from: 'nonexistent', to: 'node2' }];
    expect(() => validateEdges(nodes, edges)).toThrow(CSDSemanticError);
    expect(() => validateEdges(nodes, edges)).toThrow(
      "Node 'nonexistent' referenced in edge is not defined"
    );
  });

  it('should throw error for non-existent to node', () => {
    const nodes = {
      node1: { label: 'Start' },
      node2: { label: 'End' },
    };
    const edges = [{ from: 'node1', to: 'nonexistent' }];
    expect(() => validateEdges(nodes, edges)).toThrow(CSDSemanticError);
    expect(() => validateEdges(nodes, edges)).toThrow(
      "Node 'nonexistent' referenced in edge is not defined"
    );
  });

  it('should accept empty edges array', () => {
    const nodes = {
      node1: { label: 'Start' },
    };
    const edges: any[] = [];
    expect(() => validateEdges(nodes, edges)).not.toThrow();
  });

  it('should accept empty nodes object', () => {
    const nodes = {};
    const edges = [{ from: 'node1', to: 'node2' }];
    expect(() => validateEdges(nodes, edges)).toThrow(CSDSemanticError);
  });
});
