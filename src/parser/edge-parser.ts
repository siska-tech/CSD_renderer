/**
 * エッジパーサー
 *
 * CSDの`edges`配列を解析し、ASTの`Edge`オブジェクトに変換します。
 * 必須プロパティ（`from`、`to`）の検証、オプショナルプロパティ（`id`、`label`、`style`、`class`）の解析、
 * Markdownラベルの処理を実装します。
 */

import { Edge, MarkdownLabel, Style } from '../ast/types';
import { CSDSemanticError } from '../errors';

/**
 * エッジ配列を解析してEdgeオブジェクトの配列に変換する
 *
 * @param edgesArray - 解析するエッジ配列
 * @param nodeIds - 有効なノードIDのセット（参照検証用）
 * @returns 解析されたEdgeオブジェクトの配列
 * @throws {CSDSemanticError} 必須プロパティの欠如や存在しないノードIDへの参照がある場合
 */
export function parseEdges(edgesArray: any[], nodeIds: Set<string>): Edge[] {
  return edgesArray.map((edgeData, index) => {
    // 必須プロパティの検証
    if (!edgeData.from) {
      throw new CSDSemanticError(`Edge at index ${index} is missing required 'from' property`);
    }
    if (!edgeData.to) {
      throw new CSDSemanticError(`Edge at index ${index} is missing required 'to' property`);
    }

    // ノードID参照の検証（念のため再確認）
    if (!nodeIds.has(edgeData.from)) {
      throw new CSDSemanticError(
        `Node '${edgeData.from}' referenced in edge at index ${index} is not defined`
      );
    }
    if (!nodeIds.has(edgeData.to)) {
      throw new CSDSemanticError(
        `Node '${edgeData.to}' referenced in edge at index ${index} is not defined`
      );
    }

    return parseEdge(edgeData);
  });
}

/**
 * 単一のエッジを解析してEdgeオブジェクトに変換する
 *
 * @param data - エッジデータ
 * @returns 解析されたEdgeオブジェクト
 */
function parseEdge(data: any): Edge {
  const edge: Edge = {
    id: data.id,
    from: data.from,
    to: data.to,
    label: data.label ? parseLabel(data.label) : undefined,
    class: data.class,
    style: data.style ? parseStyle(data.style) : undefined,
  };

  return edge;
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
