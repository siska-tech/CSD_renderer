---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [ast, types]
depends_on: [task-setup-01-project-initialization]
---

# タスク: AST型定義

## 概要
CSDドキュメントを表現する抽象構文木（AST）の型定義を実装する。レイアウトエンジン非依存な中間表現として、すべてのノード、エッジ、コンテナ、設定、スタイル情報を保持する型システムを構築する。

## 要件
- FR3.2.1: ASTは階層構造（コンテナのネスト）を正確に表現する
- FR3.2.2: AST要素はソース位置情報を保持できる（オプション）
- FR3.2.3: AST構造はレイアウトエンジンの実装詳細から独立している

## 実装内容

### 1. 基本型定義 (`src/ast/types.ts`)

#### 位置情報（オプション）
```typescript
interface SourcePosition {
  line: number;
  column: number;
}
```

#### スタイル定義
```typescript
interface Style {
  [key: string]: string | number; // CSSプロパティ
}
```

#### ノード型
```typescript
interface Node {
  id: string;
  label: string | MarkdownLabel;
  shape?: string; // 'rectangle' | 'cylinder' | 'person' | ...
  icon?: string;
  class?: string | string[];
  style?: Style;
  nodes?: Node[]; // ネストノード
  position?: SourcePosition; // オプション
}
```

#### エッジ型
```typescript
interface Edge {
  id?: string; // オプション
  from: string; // ノードID
  to: string; // ノードID
  label?: string | MarkdownLabel;
  class?: string | string[];
  style?: Style;
  position?: SourcePosition; // オプション
}
```

#### Markdownラベル
```typescript
interface MarkdownLabel {
  type: 'markdown';
  content: string;
}
```

#### 設定
```typescript
interface Config {
  layout_engine?: 'elk' | 'dagre';
  layout_options?: Record<string, any>;
}
```

#### クラス定義
```typescript
interface Classes {
  [className: string]: Style;
}
```

#### ドキュメント（ASTルート）
```typescript
interface Document {
  diagram: string; // 'flowchart' | 'sequence' | 'er' | 'cloud' | ...
  nodes: Record<string, Node>;
  edges: Edge[];
  config?: Config;
  classes?: Classes;
}
```

### 2. レイアウト済みグラフ型定義

#### レイアウト済みノード
```typescript
interface LayoutedNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  node: Node; // 元のノード情報
}
```

#### レイアウト済みエッジ
```typescript
interface LayoutedEdge {
  id?: string;
  from: string;
  to: string;
  points?: Array<{ x: number; y: number }>; // パス制御点
  edge: Edge; // 元のエッジ情報
}
```

#### レイアウト済みグラフ
```typescript
interface LayoutedGraph {
  nodes: LayoutedNode[];
  edges: LayoutedEdge[];
  width: number; // グラフ全体の幅
  height: number; // グラフ全体の高さ
}
```

### 3. エクスポート
- `src/ast/index.ts`で型をエクスポート
- 型定義ファイル（.d.ts）の生成確認

## 関連要件
- 要件定義書 FR3.2.1, FR3.2.2, FR3.2.3
- 実装仕様書 セクション3.1（AST型定義）
- 実装仕様書 セクション3.2（レイアウト済みグラフ）

## 完了条件
- [x] すべてのAST型定義が実装されている
- [x] レイアウト済みグラフ型定義が実装されている
- [x] 型定義が適切にエクスポートされている
- [x] TypeScriptの型チェックが通る
- [x] 型定義ファイル（.d.ts）が生成される
