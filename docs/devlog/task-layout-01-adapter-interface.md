---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [layout, adapter]
depends_on: [task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: レイアウトアダプタインターフェース

## 概要
レイアウトエンジン（ELK、Dagre等）を抽象化するアダプタインターフェースを定義する。アダプタパターンにより、新しいレイアウトエンジンの追加を容易にする。

## 要件
- NFR5.3.1: 新しいレイアウトエンジンを追加する際に、既存のパーサーやレンダラーのコードを大幅に変更する必要がないよう、アダプタ・パターンを用いて設計する
- FR3.3.3: CSDの`config.layout_options`で指定された設定は、各アダプタによって透過的にターゲットエンジンのオプションとして渡される

## 実装内容

### 1. アダプタインターフェース定義 (`src/layout/adapter-interface.ts`)

```typescript
import { Document, LayoutedGraph, Config } from '../ast/types';

export interface ILayoutAdapter {
  /**
   * ASTをレイアウトエンジンの入力形式に変換
   */
  convert(ast: Document): Promise<any>;

  /**
   * レイアウト計算を実行
   */
  layout(input: any, options?: Record<string, any>): Promise<LayoutedGraph>;

  /**
   * ASTからレイアウト済みグラフを生成（convert + layout）
   */
  process(ast: Document, config?: Config): Promise<LayoutedGraph>;
}
```

### 2. エクスポート
- `src/layout/index.ts`でインターフェースをエクスポート

## 関連要件
- 要件定義書 NFR5.3.1, FR3.3.3
- 実装仕様書 セクション5.2.1（アダプタインターフェース）、セクション8.1（レイアウトエンジンの追加）

## 完了条件
- [x] アダプタインターフェースが定義されている
- [x] インターフェースが適切にエクスポートされている
- [x] インターフェースのドキュメントが整備されている
