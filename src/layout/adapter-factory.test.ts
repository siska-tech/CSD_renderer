/**
 * アダプタファクトリーのテスト
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AdapterFactory } from './adapter-factory';
import { ElkAdapter } from './elk-adapter';
import { DagreAdapter } from './dagre-adapter';
import { Config } from '../ast/types';
import { CSDSemanticError } from '../errors';
import { ILayoutAdapter } from './adapter-interface';

describe('AdapterFactory', () => {
  // テスト用のモックアダプタ
  class MockAdapter implements ILayoutAdapter {
    async convert(): Promise<any> {
      return {};
    }
    async layout(): Promise<any> {
      return { nodes: [], edges: [], width: 0, height: 0 };
    }
    async process(): Promise<any> {
      return { nodes: [], edges: [], width: 0, height: 0 };
    }
  }

  beforeEach(() => {
    // テスト前にサポートされているエンジンのリストを確認
    const engines = AdapterFactory.getSupportedEngines();
    expect(engines).toContain('elk');
    expect(engines).toContain('dagre');
  });

  afterEach(() => {
    // テスト後にモックアダプタを削除（登録されていた場合）
    // 注意: 実際の実装では、registerで追加したアダプタを削除する機能はないため、
    // テストでは元の状態に戻すことはできませんが、各テストは独立して実行されることを前提とします
  });

  // TC-FAC-001: ELKアダプタが正しく生成されること
  describe('create - ELKアダプタの生成', () => {
    it('should create ElkAdapter when layout_engine is "elk"', () => {
      const config: Config = {
        layout_engine: 'elk',
      };

      const adapter = AdapterFactory.create(config);

      expect(adapter).toBeInstanceOf(ElkAdapter);
    });

    it('should create ElkAdapter when layout_engine is not specified (default)', () => {
      const adapter = AdapterFactory.create();

      expect(adapter).toBeInstanceOf(ElkAdapter);
    });

    it('should create ElkAdapter when config is undefined (default)', () => {
      const adapter = AdapterFactory.create(undefined);

      expect(adapter).toBeInstanceOf(ElkAdapter);
    });
  });

  // TC-FAC-002: Dagreアダプタが正しく生成されること
  describe('create - Dagreアダプタの生成', () => {
    it('should create DagreAdapter when layout_engine is "dagre"', () => {
      const config: Config = {
        layout_engine: 'dagre',
      };

      const adapter = AdapterFactory.create(config);

      expect(adapter).toBeInstanceOf(DagreAdapter);
    });
  });

  // TC-FAC-003: サポートされていないレイアウトエンジンが指定された場合にエラーが発生すること
  describe('create - エラーハンドリング', () => {
    it('should throw CSDSemanticError for unsupported layout engine', () => {
      const config: Config = {
        layout_engine: 'unsupported' as any,
      };

      expect(() => {
        AdapterFactory.create(config);
      }).toThrow(CSDSemanticError);

      expect(() => {
        AdapterFactory.create(config);
      }).toThrow(/Unsupported layout engine: unsupported/);
    });

    it('should include supported engines in error message', () => {
      const config: Config = {
        layout_engine: 'invalid' as any,
      };

      try {
        AdapterFactory.create(config);
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeInstanceOf(CSDSemanticError);
        const errorMessage = (error as Error).message;
        expect(errorMessage).toContain('elk');
        expect(errorMessage).toContain('dagre');
      }
    });
  });

  // TC-FAC-004: 新しいレイアウトエンジンを登録できること
  describe('register - 新しいレイアウトエンジンの登録', () => {
    it('should register a new layout engine', () => {
      const mockFactory = () => new MockAdapter();

      AdapterFactory.register('mock', mockFactory);

      const adapter = AdapterFactory.create({ layout_engine: 'mock' as any });
      expect(adapter).toBeInstanceOf(MockAdapter);
    });

    it('should allow overriding existing engine', () => {
      const mockFactory = () => new MockAdapter();

      // elkをモックで上書き
      AdapterFactory.register('elk', mockFactory);

      const adapter = AdapterFactory.create({ layout_engine: 'elk' });
      expect(adapter).toBeInstanceOf(MockAdapter);
    });
  });

  // TC-FAC-005: サポートされているレイアウトエンジンのリストを取得できること
  describe('getSupportedEngines - サポートされているエンジンリストの取得', () => {
    it('should return list of supported engines', () => {
      const engines = AdapterFactory.getSupportedEngines();

      expect(Array.isArray(engines)).toBe(true);
      expect(engines.length).toBeGreaterThan(0);
      expect(engines).toContain('elk');
      expect(engines).toContain('dagre');
    });

    it('should include newly registered engines', () => {
      const initialEngines = AdapterFactory.getSupportedEngines();
      const initialCount = initialEngines.length;

      AdapterFactory.register('new-engine', () => new MockAdapter());

      const engines = AdapterFactory.getSupportedEngines();
      expect(engines.length).toBe(initialCount + 1);
      expect(engines).toContain('new-engine');
    });
  });
});
