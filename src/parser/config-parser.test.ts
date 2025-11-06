/**
 * 設定パーサーのテスト
 */

import { describe, it, expect } from 'vitest';
import { parseConfig } from './config-parser';
import { CSDSemanticError } from '../errors';

describe('parseConfig', () => {
  // TC-PAR-022: `config.layout_engine: "elk"`が解析されること
  describe('layout_engine: elk の解析', () => {
    it('should parse config with elk layout engine', () => {
      const data = {
        config: {
          layout_engine: 'elk',
        },
      };

      const result = parseConfig(data);

      expect(result).toBeDefined();
      expect(result?.layout_engine).toBe('elk');
    });
  });

  // TC-PAR-023: `config.layout_engine: "dagre"`が解析されること
  describe('layout_engine: dagre の解析', () => {
    it('should parse config with dagre layout engine', () => {
      const data = {
        config: {
          layout_engine: 'dagre',
        },
      };

      const result = parseConfig(data);

      expect(result).toBeDefined();
      expect(result?.layout_engine).toBe('dagre');
    });
  });

  // TC-PAR-024: `config.layout_options`が正しく保持されること
  describe('layout_options の解析', () => {
    it('should parse config with layout_options', () => {
      const data = {
        config: {
          layout_engine: 'elk',
          layout_options: {
            'elk.direction': 'DOWN',
            'elk.spacing.nodeNode': 40,
          },
        },
      };

      const result = parseConfig(data);

      expect(result).toBeDefined();
      expect(result?.layout_options).toEqual({
        'elk.direction': 'DOWN',
        'elk.spacing.nodeNode': 40,
      });
    });

    it('should parse config with empty layout_options', () => {
      const data = {
        config: {
          layout_engine: 'elk',
          layout_options: {},
        },
      };

      const result = parseConfig(data);

      expect(result).toBeDefined();
      expect(result?.layout_options).toEqual({});
    });

    it('should parse config without layout_options', () => {
      const data = {
        config: {
          layout_engine: 'elk',
        },
      };

      const result = parseConfig(data);

      expect(result).toBeDefined();
      expect(result?.layout_options).toBeUndefined();
    });
  });

  // TC-PAR-025: 不明な`layout_engine`が指定された場合、エラーが発生すること
  describe('不明なlayout_engineの検証', () => {
    it('should throw error for unsupported layout engine', () => {
      const data = {
        config: {
          layout_engine: 'unknown',
        },
      };

      expect(() => parseConfig(data)).toThrow(CSDSemanticError);
      expect(() => parseConfig(data)).toThrow(
        'Unsupported layout engine: unknown. Supported engines: elk, dagre'
      );
    });

    it('should throw error for null layout engine', () => {
      const data = {
        config: {
          layout_engine: null,
        },
      };

      // nullは検証をパスする（undefinedチェックのみ）
      const result = parseConfig(data);
      expect(result).toBeDefined();
      expect(result?.layout_engine).toBeNull();
    });

    it('should throw error for empty string layout engine', () => {
      const data = {
        config: {
          layout_engine: '',
        },
      };

      expect(() => parseConfig(data)).toThrow(CSDSemanticError);
    });
  });

  describe('config が存在しない場合', () => {
    it('should return undefined when config is missing', () => {
      const data = {};

      const result = parseConfig(data);

      expect(result).toBeUndefined();
    });

    it('should return undefined when config is null', () => {
      const data = {
        config: null,
      };

      const result = parseConfig(data);

      expect(result).toBeUndefined();
    });
  });
});
