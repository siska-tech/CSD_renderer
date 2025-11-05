/**
 * エッジパーサーのテスト
 */

import { describe, it, expect } from 'vitest';
import { parseEdges } from './edge-parser';
import { CSDSemanticError } from '../errors';

describe('parseEdges', () => {
  // TC-PAR-017: 基本的なエッジ（`from`、`to`）が解析されること
  describe('基本的なエッジ解析', () => {
    it('should parse edge with from and to', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result).toHaveLength(1);
      expect(result[0].from).toBe('node1');
      expect(result[0].to).toBe('node2');
    });

    it('should parse multiple edges', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
        },
        {
          from: 'node2',
          to: 'node3',
        },
      ];
      const nodeIds = new Set(['node1', 'node2', 'node3']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result).toHaveLength(2);
      expect(result[0].from).toBe('node1');
      expect(result[0].to).toBe('node2');
      expect(result[1].from).toBe('node2');
      expect(result[1].to).toBe('node3');
    });

    it('should parse empty edges array', () => {
      const edgesArray: any[] = [];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result).toHaveLength(0);
    });
  });

  // TC-PAR-018: エッジのオプショナルプロパティ（`id`、`label`）が解析されること
  describe('オプショナルプロパティの解析', () => {
    it('should parse edge with id property', () => {
      const edgesArray = [
        {
          id: 'edge1',
          from: 'node1',
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].id).toBe('edge1');
    });

    it('should parse edge with label property', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          label: 'Connection',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].label).toBe('Connection');
    });

    it('should parse edge with class property', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          class: 'highlight',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].class).toBe('highlight');
    });

    it('should parse edge with class array', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          class: ['highlight', 'important'],
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].class).toEqual(['highlight', 'important']);
    });

    it('should parse edge with style property', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          style: {
            stroke: 'red',
            strokeWidth: 2,
          },
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].style).toBeDefined();
      expect(result[0].style?.stroke).toBe('red');
      expect(result[0].style?.strokeWidth).toBe(2);
    });

    it('should parse edge with all optional properties', () => {
      const edgesArray = [
        {
          id: 'edge1',
          from: 'node1',
          to: 'node2',
          label: 'Complete Edge',
          class: 'important',
          style: {
            stroke: 'blue',
          },
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].id).toBe('edge1');
      expect(result[0].label).toBe('Complete Edge');
      expect(result[0].class).toBe('important');
      expect(result[0].style?.stroke).toBe('blue');
    });
  });

  // TC-PAR-019: 存在しないノードIDを参照するエッジが検出されること
  describe('ノードID参照の検証', () => {
    it('should throw error when from node does not exist', () => {
      const edgesArray = [
        {
          from: 'nonexistent',
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node2']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Node 'nonexistent' referenced in edge at index 0 is not defined"
      );
    });

    it('should throw error when to node does not exist', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'nonexistent',
        },
      ];
      const nodeIds = new Set(['node1']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Node 'nonexistent' referenced in edge at index 0 is not defined"
      );
    });

    it('should throw error with correct index when multiple edges exist', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
        },
        {
          from: 'node3',
          to: 'nonexistent',
        },
      ];
      const nodeIds = new Set(['node1', 'node2', 'node3']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Node 'nonexistent' referenced in edge at index 1 is not defined"
      );
    });
  });

  // TC-PAR-020: 必須プロパティ（`from`、`to`）が欠如している場合、エラーが発生すること
  describe('必須プロパティの検証', () => {
    it('should throw error when from is missing', () => {
      const edgesArray = [
        {
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node2']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Edge at index 0 is missing required 'from' property"
      );
    });

    it('should throw error when to is missing', () => {
      const edgesArray = [
        {
          from: 'node1',
        },
      ];
      const nodeIds = new Set(['node1']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Edge at index 0 is missing required 'to' property"
      );
    });

    it('should throw error when both from and to are missing', () => {
      const edgesArray = [{}];
      const nodeIds = new Set(['node1', 'node2']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Edge at index 0 is missing required 'from' property"
      );
    });

    it('should throw error when from is null', () => {
      const edgesArray = [
        {
          from: null,
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node2']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error when from is undefined', () => {
      const edgesArray = [
        {
          from: undefined,
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node2']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error when from is empty string', () => {
      const edgesArray = [
        {
          from: '',
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node2']);

      // 空文字列は falsy なので、エラーが発生する
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error when to is null', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: null,
        },
      ];
      const nodeIds = new Set(['node1']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error when to is undefined', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: undefined,
        },
      ];
      const nodeIds = new Set(['node1']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error when to is empty string', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: '',
        },
      ];
      const nodeIds = new Set(['node1']);

      // 空文字列は falsy なので、エラーが発生する
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
    });

    it('should throw error with correct index when multiple edges exist', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
        },
        {
          from: 'node3',
        },
      ];
      const nodeIds = new Set(['node1', 'node2', 'node3']);

      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(CSDSemanticError);
      expect(() => parseEdges(edgesArray, nodeIds)).toThrow(
        "Edge at index 1 is missing required 'to' property"
      );
    });
  });

  // TC-PAR-021: 自己ループエッジが許容されること
  describe('自己ループエッジの許容', () => {
    it('should allow self-loop edge', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node1',
        },
      ];
      const nodeIds = new Set(['node1']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result).toHaveLength(1);
      expect(result[0].from).toBe('node1');
      expect(result[0].to).toBe('node1');
    });

    it('should allow self-loop edge with optional properties', () => {
      const edgesArray = [
        {
          id: 'loop1',
          from: 'node1',
          to: 'node1',
          label: 'Self Loop',
        },
      ];
      const nodeIds = new Set(['node1']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].id).toBe('loop1');
      expect(result[0].label).toBe('Self Loop');
    });
  });

  // Markdownラベルの認識（タスクファイルに記載されていないが、実装されている機能）
  describe('Markdownラベルの認識', () => {
    it('should recognize markdown label starting with |md', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          label: '|md **Bold Text** |',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].label).not.toBe('|md **Bold Text** |');
      if (typeof result[0].label !== 'string') {
        expect(result[0].label.type).toBe('markdown');
        expect(result[0].label.content).toBe('**Bold Text**');
      }
    });

    it('should recognize markdown label with newline', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          label: '|md\n# Heading\nSome text |',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      if (typeof result[0].label !== 'string') {
        expect(result[0].label.type).toBe('markdown');
        expect(result[0].label.content).toContain('# Heading');
        expect(result[0].label.content).toContain('Some text');
      }
    });

    it('should not parse regular string as markdown', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
          label: 'Regular text label',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].label).toBe('Regular text label');
      expect(typeof result[0].label).toBe('string');
    });

    it('should handle edge without label', () => {
      const edgesArray = [
        {
          from: 'node1',
          to: 'node2',
        },
      ];
      const nodeIds = new Set(['node1', 'node2']);

      const result = parseEdges(edgesArray, nodeIds);

      expect(result[0].label).toBeUndefined();
    });
  });
});
