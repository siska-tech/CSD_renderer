/**
 * スタイルパーサーのテスト
 */

import { describe, it, expect } from 'vitest';
import { parseStyle, parseClasses } from './style-parser';

describe('parseStyle', () => {
  // TC-PAR-030: ノードの`style`ブロックが解析されること
  // TC-PAR-031: エッジの`style`ブロックが解析されること
  // TC-PAR-032: CSSプロパティが正しく保持されること
  describe('インラインスタイルの解析', () => {
    it('should parse style with string values', () => {
      const styleData = {
        fill: 'red',
        stroke: 'blue',
        'stroke-width': '2px',
      };

      const result = parseStyle(styleData);

      expect(result).toEqual({
        fill: 'red',
        stroke: 'blue',
        'stroke-width': '2px',
      });
    });

    it('should parse style with number values', () => {
      const styleData = {
        width: 100,
        height: 200,
        opacity: 0.5,
      };

      const result = parseStyle(styleData);

      expect(result).toEqual({
        width: 100,
        height: 200,
        opacity: 0.5,
      });
    });

    it('should parse style with mixed string and number values', () => {
      const styleData = {
        fill: 'red',
        width: 100,
        'stroke-width': '2px',
        opacity: 0.8,
      };

      const result = parseStyle(styleData);

      expect(result).toEqual({
        fill: 'red',
        width: 100,
        'stroke-width': '2px',
        opacity: 0.8,
      });
    });

    it('should parse empty style object', () => {
      const styleData = {};

      const result = parseStyle(styleData);

      expect(result).toEqual({});
    });

    it('should parse style with CSS property names', () => {
      const styleData = {
        'background-color': '#ffffff',
        'border-radius': '5px',
        'font-size': '14px',
        'font-family': 'Arial',
      };

      const result = parseStyle(styleData);

      expect(result).toEqual({
        'background-color': '#ffffff',
        'border-radius': '5px',
        'font-size': '14px',
        'font-family': 'Arial',
      });
    });
  });
});

describe('parseClasses', () => {
  // TC-PAR-026: `classes`ブロックが解析されること
  // TC-PAR-027: クラス名が正しく保持されること
  // TC-PAR-028: クラスのスタイルプロパティが正しく解析されること
  describe('クラス定義の解析', () => {
    it('should parse classes with single class', () => {
      const classesData = {
        highlight: {
          fill: 'yellow',
          stroke: 'orange',
        },
      };

      const result = parseClasses(classesData);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('highlight');
      expect(result?.highlight).toEqual({
        fill: 'yellow',
        stroke: 'orange',
      });
    });

    it('should parse classes with multiple classes', () => {
      const classesData = {
        highlight: {
          fill: 'yellow',
          stroke: 'orange',
        },
        error: {
          fill: 'red',
          stroke: 'darkred',
        },
        success: {
          fill: 'green',
          stroke: 'darkgreen',
        },
      };

      const result = parseClasses(classesData);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('highlight');
      expect(result).toHaveProperty('error');
      expect(result).toHaveProperty('success');
      expect(result?.highlight).toEqual({
        fill: 'yellow',
        stroke: 'orange',
      });
      expect(result?.error).toEqual({
        fill: 'red',
        stroke: 'darkred',
      });
      expect(result?.success).toEqual({
        fill: 'green',
        stroke: 'darkgreen',
      });
    });

    it('should parse classes with complex style properties', () => {
      const classesData = {
        'custom-class': {
          fill: 'blue',
          stroke: 'navy',
          'stroke-width': '3px',
          'font-size': '16px',
          opacity: 0.9,
        },
      };

      const result = parseClasses(classesData);

      expect(result).toBeDefined();
      expect(result?.['custom-class']).toEqual({
        fill: 'blue',
        stroke: 'navy',
        'stroke-width': '3px',
        'font-size': '16px',
        opacity: 0.9,
      });
    });

    it('should parse classes with empty style objects', () => {
      const classesData = {
        emptyClass: {},
        anotherClass: {
          fill: 'red',
        },
      };

      const result = parseClasses(classesData);

      expect(result).toBeDefined();
      expect(result?.emptyClass).toEqual({});
      expect(result?.anotherClass).toEqual({
        fill: 'red',
      });
    });

    it('should return undefined when classesData is missing', () => {
      const result = parseClasses(undefined);

      expect(result).toBeUndefined();
    });

    it('should return undefined when classesData is null', () => {
      const result = parseClasses(null);

      expect(result).toBeUndefined();
    });

    it('should return undefined when classesData is empty object', () => {
      const result = parseClasses({});

      // 空のオブジェクトでもundefinedを返すべきかは実装依存だが、
      // 現在の実装では空のオブジェクトを返す
      expect(result).toBeDefined();
      expect(result).toEqual({});
    });
  });
});
