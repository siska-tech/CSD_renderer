/**
 * CSDエラークラス
 *
 * CSDレンダラー・ライブラリ全体で使用するエラークラス階層を定義します。
 * 位置情報を含むエラーメッセージを提供し、エラーの種類ごとに適切な分類を行います。
 */

import type { SourcePosition } from '../ast';

/**
 * ベースエラークラス
 * すべてのCSDエラーの基底クラス
 */
export class CSDError extends Error {
  public readonly position?: SourcePosition;

  constructor(message: string, position?: SourcePosition) {
    super(message);
    this.name = this.constructor.name;
    this.position = position;

    // Error.captureStackTrace は Node.js 環境でのみ利用可能
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }

    // プロトタイプチェーンを正しく設定
    Object.setPrototypeOf(this, CSDError.prototype);
  }

  /**
   * エラーメッセージをフォーマットして返す
   */
  formatMessage(file?: string): string {
    const parts: string[] = [];
    parts.push(`Error: ${this.name} ${this.message}`);

    if (this.position) {
      parts.push(
        `  in "${file || '<unknown>'}" (line ${this.position.line}, column ${this.position.column})`
      );
    }

    return parts.join('\n');
  }
}

/**
 * YAML構文エラー
 * YAMLパース時の構文エラーを表す
 */
export class CSDParseError extends CSDError {
  public readonly yamlError?: Error;

  constructor(message: string, position?: SourcePosition, yamlError?: Error) {
    super(message, position);
    this.yamlError = yamlError;
    Object.setPrototypeOf(this, CSDParseError.prototype);
  }
}

/**
 * CSDセマンティックエラー
 * CSDドキュメントの意味的なエラーを表す（例: 存在しないノードIDへの参照）
 */
export class CSDSemanticError extends CSDError {
  constructor(message: string, position?: SourcePosition) {
    super(message, position);
    Object.setPrototypeOf(this, CSDSemanticError.prototype);
  }
}

/**
 * レイアウトエラー
 * レイアウトエンジンでの処理エラーを表す
 */
export class CSDLayoutError extends CSDError {
  public readonly layoutEngine?: string;

  constructor(message: string, position?: SourcePosition, layoutEngine?: string) {
    super(message, position);
    this.layoutEngine = layoutEngine;
    Object.setPrototypeOf(this, CSDLayoutError.prototype);
  }
}

/**
 * レンダリングエラー
 * SVG/PNGレンダリング時のエラーを表す
 */
export class CSDRenderError extends CSDError {
  constructor(message: string, position?: SourcePosition) {
    super(message, position);
    Object.setPrototypeOf(this, CSDRenderError.prototype);
  }
}
