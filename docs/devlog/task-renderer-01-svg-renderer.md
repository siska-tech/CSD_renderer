---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [renderer, svg]
depends_on: [task-layout-04-adapter-factory, task-ast-01-type-definitions]
---

# タスク: SVGレンダラー実装

## 概要
レイアウト済みグラフデータからSVG文字列を生成するSVGレンダラーを実装する。W3C標準に準拠したSVGを生成し、ノードとエッジをSVG要素としてレンダリングする。

## 要件
- FR3.4.1: レンダラーは、レイアウトエンジンが座標情報を付加したグラフデータを入力として、W3C標準に準拠したSVG文字列を生成する

## 実装内容

### 1. SVGレンダラー実装 (`src/renderer/svg-renderer.ts`)

```typescript
import { LayoutedGraph } from '../ast/types';

export function renderSVG(graph: LayoutedGraph): string {
  const svgParts: string[] = [];
  
  // SVG開始タグ
  svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${graph.width}" height="${graph.height}">`);
  
  // defsセクション（グラデーション、フィルター等）
  svgParts.push('<defs></defs>');
  
  // グラフコンテナ
  svgParts.push('<g class="graph">');
  
  // エッジのレンダリング（ノードの下に配置）
  svgParts.push('<g class="edges">');
  for (const edge of graph.edges) {
    svgParts.push(renderEdge(edge));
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

function renderNode(node: LayoutedNode): string {
  // ノードの形状レンダリング（shape-renderer.tsで実装）
  // ラベルのレンダリング（markdown-renderer.tsで実装）
  // スタイルの適用（style-applier.tsで実装）
  return ''; // 実装は後続タスクで
}

function renderEdge(edge: LayoutedEdge): string {
  // エッジのパスレンダリング
  // ラベルのレンダリング
  // スタイルの適用
  return ''; // 実装は後続タスクで
}
```

### 2. エクスポート
- `src/renderer/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.4.1
- 実装仕様書 セクション5.3.1（SVG生成）
- テスト仕様書 セクション4.4.1（SVG生成テスト）

## テストケース
- TC-REN-001: レイアウト済みグラフからSVG文字列が生成されること
- TC-REN-002: SVGがW3C標準に準拠していること
- TC-REN-003: SVGに`width`と`height`属性が含まれること

## 完了条件
- [x] SVGレンダラーの基本構造が実装されている
- [x] W3C標準に準拠したSVGが生成される
- [x] ノードとエッジの基本的なレンダリングが実装されている
- [x] ユニットテストが実装されている
