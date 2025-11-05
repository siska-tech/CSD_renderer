/**
 * AST (Abstract Syntax Tree) 型定義
 *
 * CSDドキュメントを表現する抽象構文木の型定義を提供します。
 * レイアウトエンジン非依存な中間表現として、すべてのノード、エッジ、
 * コンテナ、設定、スタイル情報を保持する型システムを構築します。
 */

/**
 * ソース位置情報（オプション）
 */
export interface SourcePosition {
  line: number;
  column: number;
}

/**
 * スタイル定義
 * CSSプロパティを表すキー・バリューペア
 */
export interface Style {
  [key: string]: string | number;
}

/**
 * Markdownラベル
 */
export interface MarkdownLabel {
  type: 'markdown';
  content: string;
}

/**
 * ノード型
 * フローチャートやダイアグラムの各要素を表す
 */
export interface Node {
  id: string;
  label: string | MarkdownLabel;
  shape?: string; // 'rectangle' | 'cylinder' | 'person' | ...
  icon?: string;
  class?: string | string[];
  style?: Style;
  nodes?: Node[]; // ネストノード（階層構造）
  position?: SourcePosition; // オプション
}

/**
 * エッジ型
 * ノード間の接続を表す
 */
export interface Edge {
  id?: string; // オプション
  from: string; // ノードID
  to: string; // ノードID
  label?: string | MarkdownLabel;
  class?: string | string[];
  style?: Style;
  position?: SourcePosition; // オプション
}

/**
 * 設定
 * レイアウトエンジンやその他の設定情報
 */
export interface Config {
  layout_engine?: 'elk' | 'dagre';
  layout_options?: Record<string, any>;
}

/**
 * クラス定義
 * スタイルクラス名とそのスタイル定義のマッピング
 */
export interface Classes {
  [className: string]: Style;
}

/**
 * ドキュメント（ASTルート）
 * CSDドキュメント全体を表す最上位の型
 */
export interface Document {
  diagram: string; // 'flowchart' | 'sequence' | 'er' | 'cloud' | ...
  nodes: Record<string, Node>;
  edges: Edge[];
  config?: Config;
  classes?: Classes;
}

/**
 * レイアウト済みノード
 * レイアウトエンジンによって計算された位置情報を含むノード
 */
export interface LayoutedNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  node: Node; // 元のノード情報
}

/**
 * レイアウト済みエッジ
 * レイアウトエンジンによって計算されたパス情報を含むエッジ
 */
export interface LayoutedEdge {
  id?: string;
  from: string;
  to: string;
  points?: Array<{ x: number; y: number }>; // パス制御点
  edge: Edge; // 元のエッジ情報
}

/**
 * レイアウト済みグラフ
 * レイアウトエンジンによって計算された位置情報を含むグラフ全体
 */
export interface LayoutedGraph {
  nodes: LayoutedNode[];
  edges: LayoutedEdge[];
  width: number; // グラフ全体の幅
  height: number; // グラフ全体の高さ
}
