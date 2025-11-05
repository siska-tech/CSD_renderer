---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, validation]
depends_on: [task-parser-01-yaml-parser, task-errors-01-error-classes, task-ast-01-type-definitions]
---

# タスク: スキーマ検証

## 概要
パースされたYAMLオブジェクトがCSDスキーマに準拠しているかを検証する。トップレベルの`diagram`キーの存在確認、サポートされているダイアグラムタイプの検証、`nodes`と`edges`の構造検証を行う。

## 要件
- FR3.1.2: トップレベルの`diagram`キーを認識し、適用するスキーマを切り替える
- NFR5.4.2: CSDセマンティックエラーをレイアウト処理前に検出

## 実装内容

### 1. スキーマ検証実装 (`src/parser/schema-validator.ts`)

#### 検証項目
1. トップレベルに`diagram`キーが存在するか
2. `diagram`の値がサポートされているタイプか（flowchart, sequence, er, cloud等）
3. `nodes`がマップ（オブジェクト）であるか
4. `edges`が配列であるか
5. 各エッジの`from`、`to`が有効なノードIDを参照しているか（セマンティック検証）

#### 実装関数
```typescript
function validateSchema(data: any): void {
  // diagramキーの検証
  if (!data.diagram) {
    throw new CSDSemanticError("Missing required 'diagram' key");
  }
  
  // サポートされているダイアグラムタイプの検証
  const supportedTypes = ['flowchart', 'sequence', 'er', 'cloud'];
  if (!supportedTypes.includes(data.diagram)) {
    throw new CSDSemanticError(
      `Unsupported diagram type: ${data.diagram}. Supported types: ${supportedTypes.join(', ')}`
    );
  }
  
  // nodesの検証
  if (!data.nodes || typeof data.nodes !== 'object') {
    throw new CSDSemanticError("'nodes' must be a map (object)");
  }
  
  // edgesの検証
  if (!Array.isArray(data.edges)) {
    throw new CSDSemanticError("'edges' must be an array");
  }
  
  // エッジのセマンティック検証（ノードID参照の検証）
  validateEdges(data.nodes, data.edges);
}

function validateEdges(nodes: Record<string, any>, edges: any[]): void {
  const nodeIds = new Set(Object.keys(nodes));
  
  for (const edge of edges) {
    if (!edge.from || !nodeIds.has(edge.from)) {
      throw new CSDSemanticError(
        `Node '${edge.from}' referenced in edge is not defined`
      );
    }
    if (!edge.to || !nodeIds.has(edge.to)) {
      throw new CSDSemanticError(
        `Node '${edge.to}' referenced in edge is not defined`
      );
    }
  }
}
```

### 2. エクスポート
- `src/parser/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.1.2, NFR5.4.2
- 実装仕様書 セクション5.1.2（スキーマ検証）
- テスト仕様書 セクション4.1.2（ダイアグラムタイプ認識テスト）

## テストケース
- TC-PAR-006: `diagram: flowchart`が正しく認識されること
- TC-PAR-007: `diagram: sequence`が正しく認識されること
- TC-PAR-008: `diagram: er`が正しく認識されること
- TC-PAR-009: `diagram: cloud`が正しく認識されること
- TC-PAR-010: サポートされていない`diagram`タイプが検出されること
- TC-PAR-011: `diagram`キーが存在しない場合、エラーが発生すること
- TC-PAR-019: 存在しないノードIDを参照するエッジが検出されること

## 完了条件
- [x] スキーマ検証が実装されている
- [x] すべての検証項目が実装されている
- [x] セマンティックエラーが適切に検出される
- [x] CSDSemanticErrorが適切に送出される
- [x] ユニットテストが実装されている
