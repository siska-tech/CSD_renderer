---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [api, integration]
depends_on: [task-renderer-04-label-renderer, task-renderer-05-png-converter, task-layout-04-adapter-factory]
---

# タスク: Public API実装

## 概要
CSD文字列を入力としてSVGまたはPNGを生成するPublic APIを実装する。`render`関数と`renderToPNG`関数を提供し、エンドユーザーが簡単にライブラリを使用できるようにする。

## 要件
- IF4.1.1: CSD文字列を入力とし、SVG文字列を非同期で返す主要な`render`関数をエクスポートする
- IF4.1.2: CSD文字列を入力とし、PNGバッファを非同期で返す`renderToPNG`関数をエクスポートする
- IF4.1.3: CSD文字列を解析してASTのみを返す`parse`関数をエクスポートする（既に実装済み）

## 実装内容

### 1. Public API実装 (`src/api/render.ts`)

```typescript
import { parse } from '../parser';
import { AdapterFactory } from '../layout/adapter-factory';
import { renderSVG } from '../renderer/svg-renderer';
import { Document, LayoutedGraph } from '../ast/types';

export interface RenderOptions {
  layoutEngine?: 'elk' | 'dagre';
  layoutOptions?: Record<string, any>;
}

/**
 * CSD文字列をSVG文字列に変換する
 *
 * @param csdString - CSD形式の文字列
 * @param options - レンダリングオプション
 * @returns SVG文字列のPromise
 */
export async function render(
  csdString: string,
  options?: RenderOptions
): Promise<string> {
  // 1. CSD文字列を解析してASTを取得
  const document = parse(csdString);

  // 2. レイアウトエンジンを選択（デフォルトはELK）
  const layoutEngine = options?.layoutEngine || document.config?.layout_engine || 'elk';
  const adapter = AdapterFactory.create(layoutEngine);

  // 3. レイアウトオプションをマージ
  const layoutOptions = {
    ...document.config?.layout_options,
    ...options?.layoutOptions,
  };

  // 4. ASTをレイアウト済みグラフに変換
  const layoutedGraph = await adapter.layout(document, layoutOptions);

  // 5. レイアウト済みグラフをSVGに変換
  const svg = renderSVG(layoutedGraph, document.classes);

  return svg;
}

/**
 * CSD文字列をPNGバッファに変換する
 *
 * @param csdString - CSD形式の文字列
 * @param options - レンダリングオプション
 * @returns PNGバッファのPromise
 */
export async function renderToPNG(
  csdString: string,
  options?: RenderOptions & {
    width?: number;
    height?: number;
    scale?: number;
    backgroundColor?: string;
  }
): Promise<Buffer> {
  // 1. SVGを生成
  const svg = await render(csdString, options);

  // 2. SVGをPNGに変換（png-converter.tsを使用）
  const { convertSVGToPNG } = await import('../renderer/png-converter');
  return await convertSVGToPNG(svg, {
    width: options?.width,
    height: options?.height,
    scale: options?.scale,
    backgroundColor: options?.backgroundColor,
  });
}
```

### 2. APIモジュールのエクスポート更新 (`src/api/index.ts`)

```typescript
export { parse } from '../parser';
export { render, renderToPNG, type RenderOptions } from './render';
```

### 3. メインエクスポートの更新 (`src/index.ts`)

```typescript
export * from './api';
export * from './ast';
export * from './errors';
export * from './layout';
export * from './parser';
export * from './renderer';
```

## 関連要件
- 要件定義書 IF4.1.1, IF4.1.2, IF4.1.3
- テスト仕様書 セクション4.5（Public API機能テスト）

## テストケース
- TC-API-001: CSD文字列を入力としてSVG文字列が返されること
- TC-API-002: `options.layoutEngine`が正しく適用されること
- TC-API-003: `options.layoutOptions`が正しく適用されること
- TC-API-004: 非同期で実行されること（`Promise`を返す）
- TC-API-005: エラーが適切にスローされること
- TC-API-006: CSD文字列を入力としてPNGバッファが返されること
- TC-API-007: `options`が正しく適用されること
- TC-API-008: 非同期で実行されること
- TC-API-009: PNG変換ライブラリが利用できない場合、適切なエラーが発生すること

## 完了条件
- [x] `render`関数が実装されている
- [x] `renderToPNG`関数が実装されている（PNG変換は後続タスクでも可）
- [x] Public APIがエクスポートされている
- [x] ユニットテストが実装されている
- [x] エラーハンドリングが適切に実装されている

