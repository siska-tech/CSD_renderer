/**
 * SVGレンダラー
 *
 * レイアウト済みグラフデータからW3C標準に準拠したSVG文字列を生成します。
 */

import { LayoutedGraph, LayoutedNode, LayoutedEdge } from '../ast/types';

/**
 * レイアウト済みグラフからSVG文字列を生成する
 *
 * @param graph - レイアウト済みグラフデータ
 * @returns W3C標準に準拠したSVG文字列
 */
export function renderSVG(graph: LayoutedGraph): string {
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
    svgParts.push(renderEdge(edge, nodeMap));
  }
  svgParts.push('</g>');

  // ノードのレンダリング
  svgParts.push('<g class="nodes">');
  for (const node of graph.nodes) {
    svgParts.push(renderNode(node));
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
 * @returns SVG要素文字列
 */
function renderNode(layoutedNode: LayoutedNode): string {
  const { node } = layoutedNode;
  const { x, y, width, height } = layoutedNode;

  // ノードの形状をレンダリング（デフォルトは矩形）
  // 詳細な形状レンダリングは後続タスク（shape-renderer.ts）で実装
  const shape = node.shape || 'rectangle';
  let shapeElement = '';

  switch (shape) {
    case 'rectangle':
      shapeElement = `<rect x="${x}" y="${y}" width="${width}" height="${height}" />`;
      break;
    case 'circle':
      const radius = Math.min(width, height) / 2;
      const cx = x + width / 2;
      const cy = y + height / 2;
      shapeElement = `<circle cx="${cx}" cy="${cy}" r="${radius}" />`;
      break;
    case 'ellipse':
      const rx = width / 2;
      const ry = height / 2;
      const ecx = x + width / 2;
      const ecy = y + height / 2;
      shapeElement = `<ellipse cx="${ecx}" cy="${ecy}" rx="${rx}" ry="${ry}" />`;
      break;
    default:
      // デフォルトは矩形
      shapeElement = `<rect x="${x}" y="${y}" width="${width}" height="${height}" />`;
  }

  // クラス属性の構築
  const classAttr = buildClassAttribute(node.class);

  // スタイル属性の構築
  const styleAttr = buildStyleAttribute(node.style);

  // グループ要素でラップ（ラベルを追加するため）
  const parts: string[] = [];
  parts.push(
    `<g class="node${classAttr ? ' ' + classAttr : ''}"${styleAttr ? ' style="' + styleAttr + '"' : ''}>`
  );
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
 * @returns SVG要素文字列
 */
function renderEdge(layoutedEdge: LayoutedEdge, nodeMap: Map<string, LayoutedNode>): string {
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

  // クラス属性の構築
  const classAttr = buildClassAttribute(edge.class);

  // スタイル属性の構築
  const styleAttr = buildStyleAttribute(edge.style);

  const parts: string[] = [];
  if (pathData) {
    parts.push(
      `<path d="${pathData}" class="edge${classAttr ? ' ' + classAttr : ''}"${styleAttr ? ' style="' + styleAttr + '"' : ''} />`
    );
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
 * クラス属性文字列を構築する
 *
 * @param classes - クラス名（文字列または文字列配列）
 * @returns クラス属性値（空文字列の場合は空文字列を返す）
 */
function buildClassAttribute(classes?: string | string[]): string {
  if (!classes) {
    return '';
  }

  if (typeof classes === 'string') {
    return classes;
  }

  if (Array.isArray(classes)) {
    return classes.join(' ');
  }

  return '';
}

/**
 * スタイル属性文字列を構築する
 *
 * @param style - スタイルオブジェクト
 * @returns スタイル属性値（空文字列の場合は空文字列を返す）
 */
function buildStyleAttribute(style?: Record<string, string | number>): string {
  if (!style || Object.keys(style).length === 0) {
    return '';
  }

  const styleParts: string[] = [];
  for (const [key, value] of Object.entries(style)) {
    // CSSプロパティ名をケバブケースに変換（camelCase -> kebab-case）
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    styleParts.push(`${cssKey}: ${value}`);
  }

  return styleParts.join('; ');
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
