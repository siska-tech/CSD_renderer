/**
 * ノードパーサー
 *
 * CSDの`nodes`マップを解析し、ASTの`Node`オブジェクトに変換します。
 * 必須プロパティ（`id`、`label`）の検証、オプショナルプロパティ（`shape`、`icon`、`style`、`class`、`nodes`）の解析、
 * ネストノードの再帰的解析、Markdownラベルの認識を実装します。
 */

import { Node, MarkdownLabel, Style } from '../ast/types';
import { CSDSemanticError } from '../errors';

/**
 * ノードマップを解析してNodeオブジェクトのマップに変換する
 *
 * @param nodesMap - 解析するノードマップ
 * @returns 解析されたNodeオブジェクトのマップ
 * @throws {CSDSemanticError} ノードIDの重複や必須プロパティの欠如がある場合
 */
export function parseNodes(nodesMap: Record<string, any>): Record<string, Node> {
  const result: Record<string, Node> = {};
  const nodeIds = new Set<string>();

  for (const [id, nodeData] of Object.entries(nodesMap)) {
    // IDの重複チェック
    if (nodeIds.has(id)) {
      throw new CSDSemanticError(`Duplicate node ID: ${id}`);
    }
    nodeIds.add(id);

    // 必須プロパティの検証
    if (!nodeData.label) {
      throw new CSDSemanticError(`Node '${id}' is missing required 'label' property`);
    }

    // ノードの構築
    result[id] = parseNode(id, nodeData);
  }

  return result;
}

/**
 * 単一のノードを解析してNodeオブジェクトに変換する
 *
 * @param id - ノードID
 * @param data - ノードデータ
 * @returns 解析されたNodeオブジェクト
 */
function parseNode(id: string, data: any): Node {
  const node: Node = {
    id,
    label: parseLabel(data.label),
    shape: data.shape,
    icon: data.icon,
    class: data.class,
    style: data.style ? parseStyle(data.style) : undefined,
    nodes: data.nodes ? parseNestedNodes(data.nodes) : undefined,
  };

  return node;
}

/**
 * ラベルを解析し、文字列またはMarkdownLabelオブジェクトを返す
 *
 * @param label - 解析するラベル
 * @returns 文字列またはMarkdownLabelオブジェクト
 */
function parseLabel(label: any): string | MarkdownLabel {
  if (typeof label === 'string') {
    // Markdownラベルの検出: |md ... |
    if (label.startsWith('|md') || label.includes('\n|md')) {
      return parseMarkdownLabel(label);
    }
    return label;
  }
  // 複数行文字列の場合も考慮
  return String(label);
}

/**
 * Markdownラベルを解析してMarkdownLabelオブジェクトに変換する
 *
 * @param label - 解析するMarkdownラベル文字列
 * @returns MarkdownLabelオブジェクト
 */
function parseMarkdownLabel(label: string): MarkdownLabel {
  // |md ... | 形式の解析
  const content = label.replace(/^\|\s*md\s*\n?/, '').replace(/\s*\|$/, '');
  return {
    type: 'markdown',
    content: content.trim(),
  };
}

/**
 * ネストされたノードを解析してNode配列に変換する
 *
 * @param nodesMap - 解析するネストノードマップ
 * @returns 解析されたNode配列
 */
function parseNestedNodes(nodesMap: Record<string, any>): Node[] {
  return Object.entries(nodesMap).map(([id, data]) => parseNode(id, data));
}

/**
 * スタイルデータを解析してStyleオブジェクトに変換する
 *
 * この関数は将来的に`style-parser.ts`に移動される可能性があります。
 *
 * @param styleData - 解析するスタイルデータ
 * @returns Styleオブジェクト
 */
function parseStyle(styleData: any): Style {
  const style: Style = {};

  for (const [key, value] of Object.entries(styleData)) {
    style[key] = value as string | number;
  }

  return style;
}
