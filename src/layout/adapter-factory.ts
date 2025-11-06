/**
 * アダプタファクトリー
 *
 * レイアウトエンジンの種類に応じて適切なアダプタを生成するファクトリーパターンを実装します。
 * config.layout_engineに基づいて、ELKアダプタまたはDagreアダプタを返します。
 */

import { ILayoutAdapter } from './adapter-interface';
import { ElkAdapter } from './elk-adapter';
import { DagreAdapter } from './dagre-adapter';
import { Config } from '../ast/types';
import { CSDSemanticError } from '../errors';

/**
 * アダプタファクトリー
 *
 * レイアウトエンジンに応じたアダプタを生成します。
 */
export class AdapterFactory {
  private static adapters: Map<string, () => ILayoutAdapter> = new Map([
    ['elk', () => new ElkAdapter()],
    ['dagre', () => new DagreAdapter()],
  ]);

  /**
   * レイアウトエンジンに応じたアダプタを生成
   *
   * @param config - 設定オブジェクト（layout_engineを含む）
   * @returns レイアウトアダプタインスタンス
   * @throws CSDSemanticError サポートされていないレイアウトエンジンが指定された場合
   */
  static create(config?: Config): ILayoutAdapter {
    const engine = config?.layout_engine || 'elk'; // デフォルトはELK

    const adapterFactory = this.adapters.get(engine);
    if (!adapterFactory) {
      throw new CSDSemanticError(
        `Unsupported layout engine: ${engine}. Supported engines: ${Array.from(this.adapters.keys()).join(', ')}`
      );
    }

    return adapterFactory();
  }

  /**
   * 新しいレイアウトエンジンを登録
   *
   * @param name - レイアウトエンジン名
   * @param factory - アダプタインスタンスを生成するファクトリー関数
   */
  static register(name: string, factory: () => ILayoutAdapter): void {
    this.adapters.set(name, factory);
  }

  /**
   * サポートされているレイアウトエンジンのリストを取得
   *
   * @returns サポートされているレイアウトエンジン名の配列
   */
  static getSupportedEngines(): string[] {
    return Array.from(this.adapters.keys());
  }
}
