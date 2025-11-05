---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, edges]
depends_on: [task-parser-01-yaml-parser, task-parser-02-schema-validator, task-parser-03-node-parser, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: エッジ解析

## 概要
CSDの`edges`配列を解析し、ASTの`Edge`オブジェクトに変換する。必須プロパティ（`from`、`to`）の検証、オプショナルプロパティ（`id`、`label`、`style`、`class`）の解析、Markdownラベルの処理を実装する。

## 要件
- FR3.1.4: `edges`リストを解析し、各エッジの`from`、`to`、`label`をASTエッジとして構築する
- FR3.1.8: ラベル内のMarkdown構文（`label: |md...`）を認識し、ASTエッジのプロパティとして保持する

## 実装内容

### 1. エッジ解析実装 (`src/parser/edge-parser.ts`)

#### 解析項目
- 必須プロパティ: `from`, `to`
- オプショナルプロパティ: `id`, `label`, `style`, `class`
- Markdownラベルの認識: `label: |md ... |`
- ノードID参照の検証（スキーマ検証で既に実施済みだが、再確認）

#### 実装関数
```typescript
import { Edge, MarkdownLabel } from '../ast/types';
import { CSDSemanticError } from '../errors';
import { parseLabel, parseStyle } from './style-parser';

function parseEdges(edgesArray: any[], nodeIds: Set<string>): Edge[] {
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
```

### 2. エクスポート
- `src/parser/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.1.4, FR3.1.8
- 実装仕様書 セクション5.1.3（ノード・エッジ解析）
- テスト仕様書 セクション4.1.4（エッジ解析テスト）

## テストケース
- TC-PAR-017: 基本的なエッジ（`from`、`to`）が解析されること
- TC-PAR-018: エッジのオプショナルプロパティ（`id`、`label`）が解析されること
- TC-PAR-019: 存在しないノードIDを参照するエッジが検出されること
- TC-PAR-020: 必須プロパティ（`from`、`to`）が欠如している場合、エラーが発生すること
- TC-PAR-021: 自己ループエッジが許容されること

## 完了条件
- [x] エッジ解析が実装されている
- [x] 必須プロパティの検証が実装されている
- [x] オプショナルプロパティの解析が実装されている
- [x] Markdownラベルの処理が実装されている
- [x] ユニットテストが実装されている
