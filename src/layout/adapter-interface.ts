/**
 * レイアウトアダプタインターフェース
 *
 * レイアウトエンジン（ELK、Dagre等）を抽象化するアダプタインターフェースを定義します。
 * アダプタパターンにより、新しいレイアウトエンジンの追加を容易にします。
 */

import { Document, LayoutedGraph, Config } from '../ast/types';

/**
 * レイアウトアダプタインターフェース
 *
 * 各レイアウトエンジン（ELK、Dagre等）は、このインターフェースを実装することで、
 * 統一された方法でレイアウト計算を実行できます。
 */
export interface ILayoutAdapter {
  /**
   * ASTをレイアウトエンジンの入力形式に変換
   *
   * @param ast - CSDドキュメントのAST
   * @returns レイアウトエンジンの入力形式に変換されたデータ
   */
  convert(ast: Document): Promise<any>;

  /**
   * レイアウト計算を実行
   *
   * @param input - レイアウトエンジンの入力形式のデータ
   * @param options - レイアウトエンジン固有のオプション（config.layout_optionsから渡される）
   * @returns レイアウト済みグラフ
   */
  layout(input: any, options?: Record<string, any>): Promise<LayoutedGraph>;

  /**
   * ASTからレイアウト済みグラフを生成（convert + layout）
   *
   * このメソッドは、convert と layout を順次実行する便利メソッドです。
   *
   * @param ast - CSDドキュメントのAST
   * @param config - 設定オブジェクト（layout_optionsを含む）
   * @returns レイアウト済みグラフ
   */
  process(ast: Document, config?: Config): Promise<LayoutedGraph>;
}
