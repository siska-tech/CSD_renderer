/**
 * SVGレンダラー
 *
 * レイアウト済みグラフデータからW3C標準に準拠したSVG文字列を生成します。
 */

import { LayoutedGraph, LayoutedNode, LayoutedEdge, Classes } from '../ast/types';
import { ShapeRendererFactory } from './shape-renderer';
import { applyClassAttribute, mergeStyles } from './style-applier';

/**
 * レイアウト済みグラフからSVG文字列を生成する
 *
 * @param graph - レイアウト済みグラフデータ
 * @param classes - クラス定義（オプション）
 * @returns W3C標準に準拠したSVG文字列
 */
export function renderSVG(graph: LayoutedGraph, classes?: Classes): string {
  const svgParts: string[] = [];

  // SVG開始タグ
  svgParts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${graph.width}" height="${graph.height}">`
  );

  // defsセクション（グラデーション、フィルター等）
  svgParts.push('<defs></defs>');

  // グラフコンテナ
  svgParts.push('<g class="graph">');

  // エッジのレンダリング（ノードの下に配置）
  // ノードの位置情報をマップに変換（エッジのパス計算に使用）
  const nodeMap = new Map<string, LayoutedNode>();
  for (const node of graph.nodes) {
    nodeMap.set(node.id, node);
  }

  svgParts.push('<g class="edges">');
  for (const edge of graph.edges) {
    svgParts.push(renderEdge(edge, nodeMap, classes));
  }
  svgParts.push('</g>');

  // ノードのレンダリング
  svgParts.push('<g class="nodes">');
  for (const node of graph.nodes) {
    svgParts.push(renderNode(node, classes));
  }
  svgParts.push('</g>');

  svgParts.push('</g>');
  svgParts.push('</svg>');

  return svgParts.join('\n');
}

/**
 * レイアウト済みノードをSVG要素としてレンダリングする
 *
 * @param layoutedNode - レイアウト済みノード
 * @param classes - クラス定義（オプション）
 * @returns SVG要素文字列
 */
function renderNode(layoutedNode: LayoutedNode, classes?: Classes): string {
  const { node } = layoutedNode;
  const { x, y, width, height } = layoutedNode;

  // ノードの形状をレンダリング
  const shapeRenderer = ShapeRendererFactory.create(node.shape);
  const shapeElement = shapeRenderer.render(layoutedNode);

  // クラス属性の適用
  const classAttr = applyClassAttribute(node);

  // スタイル属性の適用（優先順位: インライン > クラス > デフォルト）
  const styleAttr = mergeStyles(node, classes);

  // グループ要素でラップ（ラベルを追加するため）
  const parts: string[] = [];
  const classAttrStr = classAttr ? ` class="node ${classAttr}"` : ' class="node"';
  const styleAttrStr = styleAttr ? ` style="${styleAttr}"` : '';
  parts.push(`<g${classAttrStr}${styleAttrStr}>`);
  parts.push(shapeElement);

  // ラベルのレンダリング（詳細は後続タスクで実装）
  if (node.label) {
    const labelText = typeof node.label === 'string' ? node.label : node.label.content;
    const textX = x + width / 2;
    const textY = y + height / 2;
    parts.push(
      `<text x="${textX}" y="${textY}" text-anchor="middle" dominant-baseline="middle">${escapeXml(labelText)}</text>`
    );
  }

  parts.push('</g>');

  return parts.join('\n');
}

/**
 * レイアウト済みエッジをSVG要素としてレンダリングする
 *
 * @param layoutedEdge - レイアウト済みエッジ
 * @param nodeMap - ノードIDからレイアウト済みノードへのマップ
 * @param classes - クラス定義（オプション）
 * @returns SVG要素文字列
 */
function renderEdge(
  layoutedEdge: LayoutedEdge,
  nodeMap: Map<string, LayoutedNode>,
  classes?: Classes
): string {
  const { edge, points } = layoutedEdge;

  // パスデータの構築
  let pathData = '';
  let edgePoints: Array<{ x: number; y: number }> = [];

  if (points && points.length > 0) {
    // パス制御点がある場合
    edgePoints = points;
    pathData = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathData += ` L ${points[i].x} ${points[i].y}`;
    }
  } else {
    // パス制御点がない場合、ノードの位置から計算
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);

    if (fromNode && toNode) {
      // ノードの中心点を計算
      const fromX = fromNode.x + fromNode.width / 2;
      const fromY = fromNode.y + fromNode.height / 2;
      const toX = toNode.x + toNode.width / 2;
      const toY = toNode.y + toNode.height / 2;

      edgePoints = [
        { x: fromX, y: fromY },
        { x: toX, y: toY },
      ];

      pathData = `M ${fromX} ${fromY} L ${toX} ${toY}`;
    }
  }

  // クラス属性の適用
  const classAttr = applyClassAttribute(edge);

  // スタイル属性の適用（優先順位: インライン > クラス > デフォルト）
  const styleAttr = mergeStyles(edge, classes);

  const parts: string[] = [];
  if (pathData) {
    const classAttrStr = classAttr ? ` class="edge ${classAttr}"` : ' class="edge"';
    const styleAttrStr = styleAttr ? ` style="${styleAttr}"` : '';
    parts.push(`<path d="${pathData}"${classAttrStr}${styleAttrStr} />`);
  }

  // ラベルのレンダリング（詳細は後続タスクで実装）
  if (edge.label && pathData && edgePoints.length > 0) {
    const labelText = typeof edge.label === 'string' ? edge.label : edge.label.content;
    // エッジの中点にラベルを配置
    const midIndex = Math.floor(edgePoints.length / 2);
    const midPoint = edgePoints[midIndex];
    parts.push(
      `<text x="${midPoint.x}" y="${midPoint.y}" text-anchor="middle" dominant-baseline="middle">${escapeXml(labelText)}</text>`
    );
  }

  return parts.join('\n');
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
