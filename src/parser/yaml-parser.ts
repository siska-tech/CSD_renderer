/**
 * YAMLパーサー
 *
 * YAML 1.2形式のCSDファイルを解析するためのパーサー。
 * js-yamlライブラリを使用してYAML文字列をJavaScriptオブジェクトに変換し、
 * エラーハンドリングを実装します。
 */

import * as yaml from 'js-yaml';
import { CSDParseError } from '../errors';
import type { SourcePosition } from '../ast/types';

/**
 * YAML文字列を解析してJavaScriptオブジェクトに変換する
 *
 * @param csdString - 解析するYAML文字列
 * @returns 解析されたJavaScriptオブジェクト
 * @throws {CSDParseError} YAML構文エラーが発生した場合
 */
export function parseYAML(csdString: string): any {
  try {
    return yaml.load(csdString, { schema: yaml.DEFAULT_SCHEMA });
  } catch (error) {
    // js-yamlのエラーオブジェクトから位置情報を抽出
    const position: SourcePosition | undefined =
      error && typeof error === 'object' && 'mark' in error && error.mark
        ? {
            line: error.mark.line + 1, // js-yamlは0ベース、SourcePositionは1ベース
            column: error.mark.column + 1,
          }
        : undefined;

    const errorMessage = error instanceof Error ? error.message : String(error);

    throw new CSDParseError(
      `YAML syntax error: ${errorMessage}`,
      position,
      error instanceof Error ? error : new Error(String(error))
    );
  }
}
