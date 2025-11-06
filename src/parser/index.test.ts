/**
 * メインパーサーの統合テスト
 */

import { describe, it, expect } from 'vitest';
import { parse } from './index';
import { CSDParseError, CSDSemanticError } from '../errors';

describe('parse', () => {
  // TC-API-010: CSD文字列を入力としてASTが返されること
  describe('TC-API-010: CSD文字列を入力としてASTが返されること', () => {
    it('should return AST for valid CSD string', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
  node2:
    label: End
edges:
  - from: node1
    to: node2
`;

      const result = parse(csdString);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('diagram');
      expect(result).toHaveProperty('nodes');
      expect(result).toHaveProperty('edges');
    });

    it('should return AST with all components', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
  node2:
    label: End
edges:
  - from: node1
    to: node2
config:
  layout_engine: elk
classes:
  highlight:
    color: red
`;

      const result = parse(csdString);

      expect(result.diagram).toBe('flowchart');
      expect(result.nodes).toBeDefined();
      expect(result.edges).toBeDefined();
      expect(result.config).toBeDefined();
      expect(result.classes).toBeDefined();
    });
  });

  // TC-API-011: 返されるASTが正しい構造であること
  describe('TC-API-011: 返されるASTが正しい構造であること', () => {
    it('should return AST with correct node structure', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
    shape: rectangle
    icon: play
    class: start-node
  node2:
    label: Process
    style:
      color: blue
      fontSize: 14
edges:
  - from: node1
    to: node2
`;

      const result = parse(csdString);

      expect(result.nodes.node1).toBeDefined();
      expect(result.nodes.node1.id).toBe('node1');
      expect(result.nodes.node1.label).toBe('Start');
      expect(result.nodes.node1.shape).toBe('rectangle');
      expect(result.nodes.node1.icon).toBe('play');
      expect(result.nodes.node1.class).toBe('start-node');

      expect(result.nodes.node2).toBeDefined();
      expect(result.nodes.node2.id).toBe('node2');
      expect(result.nodes.node2.label).toBe('Process');
      expect(result.nodes.node2.style).toBeDefined();
      expect(result.nodes.node2.style?.color).toBe('blue');
      expect(result.nodes.node2.style?.fontSize).toBe(14);
    });

    it('should return AST with correct edge structure', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
  node2:
    label: End
edges:
  - id: edge1
    from: node1
    to: node2
    label: connection
    class: highlight
    style:
      stroke: red
      strokeWidth: 2
`;

      const result = parse(csdString);

      expect(result.edges).toHaveLength(1);
      expect(result.edges[0].id).toBe('edge1');
      expect(result.edges[0].from).toBe('node1');
      expect(result.edges[0].to).toBe('node2');
      expect(result.edges[0].label).toBe('connection');
      expect(result.edges[0].class).toBe('highlight');
      expect(result.edges[0].style).toBeDefined();
      expect(result.edges[0].style?.stroke).toBe('red');
      expect(result.edges[0].style?.strokeWidth).toBe(2);
    });

    it('should return AST with correct config structure', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: node1
config:
  layout_engine: dagre
  layout_options:
    rankdir: TB
    nodesep: 50
`;

      const result = parse(csdString);

      expect(result.config).toBeDefined();
      expect(result.config?.layout_engine).toBe('dagre');
      expect(result.config?.layout_options).toBeDefined();
      expect(result.config?.layout_options?.rankdir).toBe('TB');
      expect(result.config?.layout_options?.nodesep).toBe(50);
    });

    it('should return AST with correct classes structure', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: node1
classes:
  highlight:
    color: red
    fontSize: 16
  warning:
    color: orange
    fontWeight: bold
`;

      const result = parse(csdString);

      expect(result.classes).toBeDefined();
      expect(result.classes?.highlight).toBeDefined();
      expect(result.classes?.highlight.color).toBe('red');
      expect(result.classes?.highlight.fontSize).toBe(16);
      expect(result.classes?.warning).toBeDefined();
      expect(result.classes?.warning.color).toBe('orange');
      expect(result.classes?.warning.fontWeight).toBe('bold');
    });

    it('should handle nested nodes', () => {
      const csdString = `
diagram: flowchart
nodes:
  container:
    label: Container
    nodes:
      inner1:
        label: Inner 1
      inner2:
        label: Inner 2
edges:
  - from: container
    to: container
`;

      const result = parse(csdString);

      expect(result.nodes.container).toBeDefined();
      expect(result.nodes.container.nodes).toBeDefined();
      expect(Array.isArray(result.nodes.container.nodes)).toBe(true);
      expect(result.nodes.container.nodes).toHaveLength(2);
      expect(result.nodes.container.nodes?.[0].id).toBe('inner1');
      expect(result.nodes.container.nodes?.[1].id).toBe('inner2');
    });

    it('should handle markdown labels', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: '|md
# Title
**Bold** text |'
edges:
  - from: node1
    to: node1
    label: '|md
Link: [example](https://example.com) |'
`;

      const result = parse(csdString);

      expect(result.nodes.node1.label).toBeDefined();
      if (typeof result.nodes.node1.label === 'object' && 'type' in result.nodes.node1.label) {
        expect(result.nodes.node1.label.type).toBe('markdown');
        expect(result.nodes.node1.label.content).toContain('# Title');
        expect(result.nodes.node1.label.content).toContain('**Bold**');
      }

      expect(result.edges[0].label).toBeDefined();
      if (
        result.edges[0].label &&
        typeof result.edges[0].label === 'object' &&
        'type' in result.edges[0].label
      ) {
        expect(result.edges[0].label.type).toBe('markdown');
        expect(result.edges[0].label.content).toContain('Link:');
      }
    });
  });

  // TC-API-012: エラーが適切にスローされること
  describe('TC-API-012: エラーが適切にスローされること', () => {
    it('should throw CSDParseError for invalid YAML syntax', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
    invalid: [unclosed
`;

      expect(() => parse(csdString)).toThrow(CSDParseError);
    });

    it('should throw CSDSemanticError for missing diagram key', () => {
      const csdString = `
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: node1
`;

      expect(() => parse(csdString)).toThrow(CSDSemanticError);
      expect(() => parse(csdString)).toThrow("Missing required 'diagram' key");
    });

    it('should throw CSDSemanticError for unsupported diagram type', () => {
      const csdString = `
diagram: unsupported
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: node1
`;

      expect(() => parse(csdString)).toThrow(CSDSemanticError);
      expect(() => parse(csdString)).toThrow('Unsupported diagram type');
    });

    it('should throw CSDSemanticError for missing node label', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1: {}
edges:
  - from: node1
    to: node1
`;

      expect(() => parse(csdString)).toThrow(CSDSemanticError);
      expect(() => parse(csdString)).toThrow("missing required 'label' property");
    });

    it('should throw CSDSemanticError for edge referencing non-existent node', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: nonexistent
`;

      expect(() => parse(csdString)).toThrow(CSDSemanticError);
      expect(() => parse(csdString)).toThrow("Node 'nonexistent' referenced in edge");
    });

    it('should throw CSDSemanticError for unsupported layout engine', () => {
      const csdString = `
diagram: flowchart
nodes:
  node1:
    label: Start
edges:
  - from: node1
    to: node1
config:
  layout_engine: unsupported
`;

      expect(() => parse(csdString)).toThrow(CSDSemanticError);
      expect(() => parse(csdString)).toThrow('Unsupported layout engine');
    });
  });

  describe('統合テスト: 完全なCSDドキュメントの解析', () => {
    it('should parse complete CSD document with all features', () => {
      const csdString = `
diagram: flowchart
nodes:
  start:
    label: Start
    shape: rectangle
    icon: play
    class: start-node
  process:
    label: Process
    shape: rectangle
    style:
      color: blue
      fontSize: 14
  decision:
    label: Decision?
    shape: diamond
    class: decision-node
  end:
    label: End
    shape: rectangle
    icon: stop
    class: end-node
edges:
  - id: e1
    from: start
    to: process
    label: begin
  - id: e2
    from: process
    to: decision
    label: check
  - id: e3
    from: decision
    to: end
    label: yes
    class: highlight
  - id: e4
    from: decision
    to: process
    label: no
    style:
      stroke: red
      strokeWidth: 2
config:
  layout_engine: elk
  layout_options:
    algorithm: layered
    direction: DOWN
classes:
  highlight:
    color: red
    fontSize: 16
  start-node:
    fill: green
  end-node:
    fill: red
  decision-node:
    fill: yellow
`;

      const result = parse(csdString);

      // 基本構造の検証
      expect(result.diagram).toBe('flowchart');
      expect(Object.keys(result.nodes)).toHaveLength(4);
      expect(result.edges).toHaveLength(4);

      // ノードの検証
      expect(result.nodes.start).toBeDefined();
      expect(result.nodes.start.label).toBe('Start');
      expect(result.nodes.start.shape).toBe('rectangle');
      expect(result.nodes.start.icon).toBe('play');
      expect(result.nodes.start.class).toBe('start-node');

      expect(result.nodes.process).toBeDefined();
      expect(result.nodes.process.style).toBeDefined();
      expect(result.nodes.process.style?.color).toBe('blue');

      // エッジの検証
      expect(result.edges[0].id).toBe('e1');
      expect(result.edges[0].from).toBe('start');
      expect(result.edges[0].to).toBe('process');
      expect(result.edges[0].label).toBe('begin');

      expect(result.edges[2].class).toBe('highlight');
      expect(result.edges[3].style?.stroke).toBe('red');

      // 設定の検証
      expect(result.config?.layout_engine).toBe('elk');
      expect(result.config?.layout_options?.algorithm).toBe('layered');

      // クラスの検証
      expect(result.classes?.highlight).toBeDefined();
      expect(result.classes?.highlight.color).toBe('red');
      expect(result.classes?.['start-node']?.fill).toBe('green');
      expect(result.classes?.['end-node']?.fill).toBe('red');
      expect(result.classes?.['decision-node']?.fill).toBe('yellow');
    });
  });
});
