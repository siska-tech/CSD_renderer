---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, nodes]
depends_on: [task-parser-01-yaml-parser, task-parser-02-schema-validator, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: ノード解析

## 概要
CSDの`nodes`マップを解析し、ASTの`Node`オブジェクトに変換する。必須プロパティ（`id`、`label`）の検証、オプショナルプロパティ（`shape`、`icon`、`style`、`class`、`nodes`）の解析、ネストノードの再帰的解析を実装する。

## 要件
- FR3.1.3: `nodes`マップを解析し、各ノードのID、`label`、`shape`、`icon`、およびネストされた`nodes`をASTノードとして構築する
- FR3.1.8: ラベル内のMarkdown構文（`label: |md...`）を認識し、ASTノードのプロパティとして保持する

## 実装内容

### 1. ノード解析実装 (`src/parser/node-parser.ts`)

#### 解析項目
- 必須プロパティ: `id`, `label`
- オプショナルプロパティ: `shape`, `icon`, `style`, `class`, `nodes`
- Markdownラベルの認識: `label: |md ... |`
- ネストノードの再帰的解析

#### 実装関数
```typescript
import { Node, MarkdownLabel, SourcePosition } from '../ast/types';
import { CSDSemanticError } from '../errors';

function parseNodes(nodesMap: Record<string, any>): Record<string, Node> {
  const result: Record<string, Node> = {};
  const nodeIds = new Set<string>();
  
  for (const [id, nodeData] of Object.entries(nodesMap)) {
    // IDの重複チェック
    if (nodeIds.has(id)) {
      throw new CSDSemanticError(`Duplicate node ID: ${id}`);
    }
    nodeIds.add(id);
    
    // 必須プロパティの検証
    if (!nodeData.label) {
      throw new CSDSemanticError(`Node '${id}' is missing required 'label' property`);
    }
    
    // ノードの構築
    result[id] = parseNode(id, nodeData);
  }
  
  return result;
}

function parseNode(id: string, data: any): Node {
  const node: Node = {
    id,
    label: parseLabel(data.label),
    shape: data.shape,
    icon: data.icon,
    class: data.class,
    style: data.style ? parseStyle(data.style) : undefined,
    nodes: data.nodes ? parseNestedNodes(data.nodes) : undefined,
  };
  
  return node;
}

function parseLabel(label: any): string | MarkdownLabel {
  if (typeof label === 'string') {
    // Markdownラベルの検出: |md ... |
    if (label.startsWith('|md') || label.includes('\n|md')) {
      return parseMarkdownLabel(label);
    }
    return label;
  }
  // 複数行文字列の場合も考慮
  return String(label);
}

function parseMarkdownLabel(label: string): MarkdownLabel {
  // |md ... | 形式の解析
  const content = label.replace(/^\|\s*md\s*\n?/, '').replace(/\s*\|$/, '');
  return {
    type: 'markdown',
    content: content.trim(),
  };
}

function parseNestedNodes(nodesMap: Record<string, any>): Node[] {
  return Object.entries(nodesMap).map(([id, data]) => parseNode(id, data));
}
```

### 2. エクスポート
- `src/parser/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.1.3, FR3.1.8
- 実装仕様書 セクション5.1.3（ノード・エッジ解析）
- テスト仕様書 セクション4.1.3（ノード解析テスト）

## テストケース
- TC-PAR-012: 基本的なノード（`id`、`label`）が解析されること
- TC-PAR-013: オプショナルプロパティ（`shape`、`icon`）が解析されること
- TC-PAR-014: ネストされた`nodes`が再帰的に解析されること
- TC-PAR-015: ノードの`id`が重複している場合、エラーが発生すること
- TC-PAR-016: 必須プロパティ（`id`、`label`）が欠如している場合、エラーが発生すること
- TC-PAR-033: `label: |md ... |`形式が認識されること
- TC-PAR-034: Markdownコンテンツが正しく保持されること

## 完了条件
- [x] ノード解析が実装されている
- [x] 必須プロパティの検証が実装されている
- [x] オプショナルプロパティの解析が実装されている
- [x] ネストノードの再帰的解析が実装されている
- [x] Markdownラベルの認識が実装されている
- [x] ユニットテストが実装されている
