/**
 * ラベルレンダラー
 *
 * ノードとエッジのラベルをSVG要素としてレンダリングします。
 * 通常の文字列ラベルとMarkdownラベルの両方に対応します。
 */

import { Node, Edge, MarkdownLabel, LayoutedNode, LayoutedEdge } from '../ast/types';
import { convertMarkdownToHTML } from './markdown-renderer';

/**
 * ラベルをSVG要素としてレンダリングする
 *
 * @param label - レンダリングするラベル（文字列、Markdown、またはundefined）
 * @param x - X座標
 * @param y - Y座標
 * @param width - 幅
 * @param height - 高さ
 * @returns SVG要素文字列
 */
export function renderLabel(
  label: string | MarkdownLabel | undefined,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  if (!label) return '';

  if (typeof label === 'string') {
    return renderTextLabel(label, x, y, width, height);
  } else if (label.type === 'markdown') {
    return renderMarkdownLabel(label.content, x, y, width, height);
  }

  return '';
}

/**
 * テキストラベルをSVG `<text>`要素としてレンダリングする
 *
 * @param text - レンダリングするテキスト
 * @param x - X座標
 * @param y - Y座標
 * @param width - 幅
 * @param height - 高さ
 * @returns SVG `<text>`要素文字列
 */
function renderTextLabel(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  const cx = x + width / 2;
  const cy = y + height / 2;
  return `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle">${escapeXml(text)}</text>`;
}

/**
 * MarkdownラベルをSVG `<foreignObject>`要素としてレンダリングする
 *
 * @param content - Markdownコンテンツ
 * @param x - X座標
 * @param y - Y座標
 * @param width - 幅
 * @param height - 高さ
 * @returns SVG `<foreignObject>`要素文字列
 */
function renderMarkdownLabel(
  content: string,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  // MarkdownをHTMLに変換
  const html = convertMarkdownToHTML(content);

  return `<foreignObject x="${x}" y="${y}" width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:4px;box-sizing:border-box;">
      ${html}
    </div>
  </foreignObject>`;
}

/**
 * XML特殊文字をエスケープする
 *
 * @param text - エスケープするテキスト
 * @returns エスケープされたテキスト
 */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * レイアウト済みノードのラベルをレンダリングする
 *
 * @param node - レイアウト済みノード
 * @returns SVG要素文字列
 */
export function renderNodeLabel(node: LayoutedNode): string {
  const label = node.node.label;
  return renderLabel(label, node.x, node.y, node.width, node.height);
}

/**
 * レイアウト済みエッジのラベルをレンダリングする
 *
 * @param edge - レイアウト済みエッジ
 * @param nodeMap - ノードIDからレイアウト済みノードへのマップ（エッジの位置計算に使用）
 * @returns SVG要素文字列
 */
export function renderEdgeLabel(edge: LayoutedEdge, nodeMap: Map<string, LayoutedNode>): string {
  const label = edge.edge.label;
  if (!label) return '';

  // エッジの中央位置を計算
  const points = edge.points || [];
  let labelX = 0;
  let labelY = 0;

  if (points.length > 0) {
    // パスの中央点を計算
    const midPoint = calculateMidPoint(points);
    labelX = midPoint.x;
    labelY = midPoint.y;
  } else {
    // ポイントがない場合はfromとtoの中点を使用
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);

    if (fromNode && toNode) {
      const fromX = fromNode.x + fromNode.width / 2;
      const fromY = fromNode.y + fromNode.height / 2;
      const toX = toNode.x + toNode.width / 2;
      const toY = toNode.y + toNode.height / 2;

      labelX = (fromX + toX) / 2;
      labelY = (fromY + toY) / 2;
    }
  }

  // ラベルのサイズ（デフォルト値）
  const labelWidth = 100;
  const labelHeight = 20;

  return renderLabel(
    label,
    labelX - labelWidth / 2,
    labelY - labelHeight / 2,
    labelWidth,
    labelHeight
  );
}

/**
 * パスの中央点を計算する
 *
 * @param points - パス制御点の配列
 * @returns 中央点の座標
 */
function calculateMidPoint(points: Array<{ x: number; y: number }>): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  const midIndex = Math.floor(points.length / 2);
  return points[midIndex];
}
