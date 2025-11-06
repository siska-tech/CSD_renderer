---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, integration]
depends_on: [task-parser-01-yaml-parser, task-parser-02-schema-validator, task-parser-03-node-parser, task-parser-04-edge-parser, task-parser-05-config-style-parser, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: メインパーサー統合

## 概要
すべてのパーサーモジュールを統合し、CSD文字列を入力としてASTを出力するメインパーサーを実装する。YAML解析、スキーマ検証、ノード解析、エッジ解析、設定解析、スタイル解析を順次実行する。

## 要件
- FR3.1.1〜FR3.1.8: すべてのパーサー機能要件を統合
- IF4.1.3: CSD文字列を解析してASTのみを返す`parse`関数をエクスポート

## 実装内容

### 1. メインパーサー実装 (`src/parser/index.ts`)

```typescript
import { Document } from '../ast/types';
import { parseYAML } from './yaml-parser';
import { validateSchema } from './schema-validator';
import { parseNodes } from './node-parser';
import { parseEdges } from './edge-parser';
import { parseConfig } from './config-parser';
import { parseClasses } from './style-parser';

export function parse(csdString: string): Document {
  // 1. YAML解析
  const yamlData = parseYAML(csdString);
  
  // 2. スキーマ検証
  validateSchema(yamlData);
  
  // 3. ノード解析
  const nodes = parseNodes(yamlData.nodes || {});
  const nodeIds = new Set(Object.keys(nodes));
  
  // 4. エッジ解析
  const edges = parseEdges(yamlData.edges || [], nodeIds);
  
  // 5. 設定解析
  const config = parseConfig(yamlData);
  
  // 6. クラス解析
  const classes = parseClasses(yamlData.classes);
  
  // 7. ドキュメント構築
  const document: Document = {
    diagram: yamlData.diagram,
    nodes,
    edges,
    config,
    classes,
  };
  
  return document;
}

// 個別モジュールのエクスポート
export { parseYAML } from './yaml-parser';
export { validateSchema } from './schema-validator';
export { parseNodes } from './node-parser';
export { parseEdges } from './edge-parser';
export { parseConfig } from './config-parser';
export { parseClasses, parseStyle } from './style-parser';
```

### 2. Public APIへの統合
- `src/api/parse.ts`で`parse`関数を再エクスポート

## 関連要件
- 要件定義書 FR3.1.1〜FR3.1.8, IF4.1.3
- 実装仕様書 セクション5.1（パーサー実装）
- テスト仕様書 セクション4.1（パーサー機能テスト）、セクション4.5.3（`parse`関数テスト）

## テストケース
- TC-API-010: CSD文字列を入力としてASTが返されること
- TC-API-011: 返されるASTが正しい構造であること
- TC-API-012: エラーが適切にスローされること
- すべてのパーサー機能テストケース

## 完了条件
- [x] メインパーサーが実装されている
- [x] すべてのパーサーモジュールが統合されている
- [x] `parse`関数がPublic APIとしてエクスポートされている
- [x] エンドツーエンドの統合テストが実装されている
- [x] すべてのパーサー機能要件が満たされている
