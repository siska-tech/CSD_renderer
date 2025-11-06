/**
 * 設定パーサー
 *
 * CSDの`config`ブロックを解析し、ASTの`Config`オブジェクトに変換します。
 * `layout_engine`と`layout_options`の解析、サポートされているレイアウトエンジンの検証を実装します。
 */

import { Config } from '../ast/types';
import { CSDSemanticError } from '../errors';

/**
 * 設定データを解析してConfigオブジェクトに変換する
 *
 * @param data - 解析するデータオブジェクト（`config`プロパティを含む）
 * @returns 解析されたConfigオブジェクト、または`config`が存在しない場合は`undefined`
 * @throws {CSDSemanticError} サポートされていない`layout_engine`が指定された場合
 */
export function parseConfig(data: any): Config | undefined {
  if (!data.config) {
    return undefined;
  }

  const config: Config = {
    layout_engine: data.config.layout_engine,
    layout_options: data.config.layout_options,
  };

  // layout_engineの検証
  if (
    config.layout_engine !== undefined &&
    config.layout_engine !== null &&
    !['elk', 'dagre'].includes(config.layout_engine)
  ) {
    throw new CSDSemanticError(
      `Unsupported layout engine: ${config.layout_engine}. Supported engines: elk, dagre`
    );
  }

  return config;
}
