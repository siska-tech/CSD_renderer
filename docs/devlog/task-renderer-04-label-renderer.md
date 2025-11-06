---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [renderer, labels]
depends_on: [task-renderer-01-svg-renderer, task-ast-01-type-definitions]
---

# タスク: ラベルレンダラー実装

## 概要
ノードとエッジのラベルをSVG要素としてレンダリングする。通常の文字列ラベルとMarkdownラベルの両方に対応する。

## 要件
- FR3.4.5: ノードおよびエッジのラベルをSVG `<text>`要素としてレンダリングする
- FR3.4.6: `label: |md`で指定されたMarkdownラベルは、基本的な書式（太字、イタリック、リスト）をサポートするSVG `<foreignObject>`または同等の手段を用いてレンダリングする

## 実装内容

### 1. ラベルレンダラー実装 (`src/renderer/label-renderer.ts`)

```typescript
import { Node, Edge, MarkdownLabel, LayoutedNode, LayoutedEdge } from '../ast/types';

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

function renderMarkdownLabel(
  content: string,
  x: number,
  y: number,
  width: number,
  height: number
): string {
  // MarkdownをHTMLに変換（markdown-renderer.tsで実装）
  const html = convertMarkdownToHTML(content);
  
  return `<foreignObject x="${x}" y="${y}" width="${width}" height="${height}">
    <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
      ${html}
    </div>
  </foreignObject>`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderNodeLabel(node: LayoutedNode): string {
  const label = node.node.label;
  return renderLabel(
    label,
    node.x,
    node.y,
    node.width,
    node.height
  );
}

export function renderEdgeLabel(edge: LayoutedEdge): string {
  const label = edge.edge.label;
  if (!label) return '';
  
  // エッジの中央位置を計算
  const points = edge.points || [];
  if (points.length === 0) {
    // ポイントがない場合はfromとtoの中点を使用
    const fromNode = edge.edge.from; // 実際にはノードの座標が必要
    const toNode = edge.edge.to;
    // 簡易実装（実際にはノードの座標が必要）
    return renderLabel(label, 0, 0, 100, 20);
  }
  
  // パスの中央点を計算
  const midPoint = calculateMidPoint(points);
  return renderLabel(label, midPoint.x, midPoint.y, 100, 20);
}

function calculateMidPoint(points: Array<{ x: number; y: number }>): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  const midIndex = Math.floor(points.length / 2);
  return points[midIndex];
}
```

### 2. Markdownレンダラー実装 (`src/renderer/markdown-renderer.ts`)

```typescript
export function convertMarkdownToHTML(markdown: string): string {
  // 基本的なMarkdown構文のサポート（太字、イタリック、リスト）
  let html = markdown;
  
  // 太字: **text** または __text__
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  
  // イタリック: *text* または _text_
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');
  
  // リスト: - item または * item
  html = html.replace(/^[-*]\s+(.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // 改行を<br>に変換
  html = html.replace(/\n/g, '<br>');
  
  return html;
}
```

### 3. SVGレンダラーへの統合
- `src/renderer/svg-renderer.ts`でラベルレンダラーを使用

### 4. エクスポート
- `src/renderer/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.4.5, FR3.4.6
- 実装仕様書 セクション5.3.4（Markdownラベル）
- テスト仕様書 セクション4.4.5（ラベルレンダリングテスト）、セクション4.4.6（Markdownラベルレンダリングテスト）

## テストケース
- TC-REN-019: ノードラベルがSVG`<text>`要素としてレンダリングされること
- TC-REN-020: エッジラベルがSVG`<text>`要素としてレンダリングされること
- TC-REN-021: ラベルの位置がノード/エッジの中央に配置されること
- TC-REN-022: Markdownラベルが`<foreignObject>`要素としてレンダリングされること
- TC-REN-023: 太字（`**text**`）が正しくレンダリングされること
- TC-REN-024: イタリック（`*text*`）が正しくレンダリングされること
- TC-REN-025: リスト（`- item`）が正しくレンダリングされること
- TC-REN-026: 複数行のMarkdownが正しくレンダリングされること

## 完了条件
- [ ] ラベルレンダラーが実装されている
- [ ] Markdownレンダラーが実装されている
- [ ] 通常の文字列ラベルとMarkdownラベルの両方がサポートされている
- [ ] SVGレンダラーに統合されている
- [ ] ユニットテストが実装されている
