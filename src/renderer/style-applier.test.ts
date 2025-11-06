/**
 * スタイル適用モジュールのテスト
 */

import { describe, it, expect } from 'vitest';
import {
  applyStyles,
  mergeStyles,
  applyClassAttribute,
  applyStyleAttribute,
} from './style-applier';
import { Node, Edge, Classes } from '../ast/types';

describe('style-applier', () => {
  describe('applyClassAttribute', () => {
    // TC-REN-006: ノードに適用されたクラス名がSVGの`class`属性に反映されること
    it('should apply class name to node', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: 'my-class',
      };

      const result = applyClassAttribute(node);

      expect(result).toBe('my-class');
    });

    // TC-REN-007: エッジに適用されたクラス名がSVGの`class`属性に反映されること
    it('should apply class name to edge', () => {
      const edge: Edge = {
        from: 'node1',
        to: 'node2',
        class: 'edge-class',
      };

      const result = applyClassAttribute(edge);

      expect(result).toBe('edge-class');
    });

    // TC-REN-008: 複数のクラスが正しく適用されること
    it('should apply multiple classes correctly', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: ['class1', 'class2', 'class3'],
      };

      const result = applyClassAttribute(node);

      expect(result).toBe('class1 class2 class3');
    });

    it('should return undefined when no class is defined', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
      };

      const result = applyClassAttribute(node);

      expect(result).toBeUndefined();
    });
  });

  describe('applyStyleAttribute', () => {
    // TC-REN-010: ノードの`style`ブロックがSVGの`style`属性に反映されること
    it('should apply inline style to node', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        style: {
          fill: 'red',
          stroke: 'blue',
          strokeWidth: 2,
        },
      };

      const result = applyStyleAttribute(node);

      expect(result).toContain('fill: red');
      expect(result).toContain('stroke: blue');
      expect(result).toContain('stroke-width: 2');
    });

    // TC-REN-011: エッジの`style`ブロックがSVGの`style`属性に反映されること
    it('should apply inline style to edge', () => {
      const edge: Edge = {
        from: 'node1',
        to: 'node2',
        style: {
          stroke: 'green',
          strokeWidth: 3,
        },
      };

      const result = applyStyleAttribute(edge);

      expect(result).toContain('stroke: green');
      expect(result).toContain('stroke-width: 3');
    });

    it('should convert camelCase to kebab-case', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        style: {
          strokeWidth: 2,
          fillOpacity: 0.5,
          textAnchor: 'middle',
        },
      };

      const result = applyStyleAttribute(node);

      expect(result).toContain('stroke-width: 2');
      expect(result).toContain('fill-opacity: 0.5');
      expect(result).toContain('text-anchor: middle');
    });

    it('should return undefined when no style is defined', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
      };

      const result = applyStyleAttribute(node);

      expect(result).toBeUndefined();
    });
  });

  describe('applyStyles', () => {
    it('should apply both class and style attributes', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: 'my-class',
        style: {
          fill: 'red',
        },
      };

      const result = applyStyles(node);

      expect(result.classAttr).toBe('my-class');
      expect(result.styleAttr).toContain('fill: red');
    });

    it('should return empty result when no class or style is defined', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
      };

      const result = applyStyles(node);

      expect(result.classAttr).toBeUndefined();
      expect(result.styleAttr).toBeUndefined();
    });
  });

  describe('mergeStyles', () => {
    // TC-REN-012: インラインスタイルがクラススタイルより優先されること
    it('should prioritize inline style over class style', () => {
      const classes: Classes = {
        'my-class': {
          fill: 'blue',
          stroke: 'black',
        },
      };

      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: 'my-class',
        style: {
          fill: 'red', // インラインスタイルが優先される
        },
      };

      const result = mergeStyles(node, classes);

      // インラインスタイルが優先されるため、fillはredになる
      expect(result).toContain('fill: red');
      // クラススタイルのstrokeは適用される
      expect(result).toContain('stroke: black');
    });

    it('should apply class styles when no inline style is defined', () => {
      const classes: Classes = {
        'my-class': {
          fill: 'blue',
          stroke: 'black',
          strokeWidth: 2,
        },
      };

      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: 'my-class',
      };

      const result = mergeStyles(node, classes);

      expect(result).toContain('fill: blue');
      expect(result).toContain('stroke: black');
      expect(result).toContain('stroke-width: 2');
    });

    it('should apply multiple class styles', () => {
      const classes: Classes = {
        class1: {
          fill: 'blue',
        },
        class2: {
          stroke: 'black',
        },
        class3: {
          strokeWidth: 2,
        },
      };

      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: ['class1', 'class2', 'class3'],
      };

      const result = mergeStyles(node, classes);

      expect(result).toContain('fill: blue');
      expect(result).toContain('stroke: black');
      expect(result).toContain('stroke-width: 2');
    });

    it('should return empty string when no styles are defined', () => {
      const node: Node = {
        id: 'node1',
        label: 'Node 1',
      };

      const result = mergeStyles(node);

      expect(result).toBe('');
    });

    it('should handle edge with class and inline styles', () => {
      const classes: Classes = {
        'edge-class': {
          stroke: 'gray',
          strokeWidth: 1,
        },
      };

      const edge: Edge = {
        from: 'node1',
        to: 'node2',
        class: 'edge-class',
        style: {
          stroke: 'red', // インラインスタイルが優先
        },
      };

      const result = mergeStyles(edge, classes);

      expect(result).toContain('stroke: red');
      expect(result).toContain('stroke-width: 1');
    });

    it('should convert camelCase to kebab-case in merged styles', () => {
      const classes: Classes = {
        'my-class': {
          strokeWidth: 2,
          fillOpacity: 0.5,
        },
      };

      const node: Node = {
        id: 'node1',
        label: 'Node 1',
        class: 'my-class',
        style: {
          textAnchor: 'middle',
        },
      };

      const result = mergeStyles(node, classes);

      expect(result).toContain('stroke-width: 2');
      expect(result).toContain('fill-opacity: 0.5');
      expect(result).toContain('text-anchor: middle');
    });
  });
});
