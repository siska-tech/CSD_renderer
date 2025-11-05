---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, yaml]
depends_on: [task-setup-01-project-initialization, task-errors-01-error-classes]
---

# タスク: YAMLパーサー統合

## 概要
YAML 1.2形式のCSDファイルを解析するためのYAMLパーサーを統合する。`js-yaml`ライブラリを使用してYAML文字列をJavaScriptオブジェクトに変換し、エラーハンドリングを実装する。

## 要件
- FR3.1.1: YAML 1.2仕様に準拠したCSDファイルを受け入れる
- NFR5.4.1: YAML構文エラーを適切に処理し、CSDParseErrorを送出

## 実装内容

### 1. YAMLパーサー実装 (`src/parser/yaml-parser.ts`)

```typescript
import * as yaml from 'js-yaml';
import { CSDParseError } from '../errors';
import { SourcePosition } from '../ast/types';

function parseYAML(csdString: string): any {
  try {
    return yaml.load(csdString, { schema: yaml.DEFAULT_SCHEMA });
  } catch (error) {
    const position: SourcePosition | undefined = error.mark
      ? { line: error.mark.line, column: error.mark.column }
      : undefined;
    
    throw new CSDParseError(
      `YAML syntax error: ${error.message}`,
      position,
      error
    );
  }
}
```

### 2. 機能
- YAML文字列の解析
- YAML構文エラーの検出と変換
- 位置情報（行番号、列番号）の抽出
- CSDParseErrorへの変換

### 3. エクスポート
- `src/parser/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.1.1, NFR5.4.1
- 実装仕様書 セクション5.1.1（YAMLパーサー統合）
- テスト仕様書 セクション4.1.1（YAML解析テスト）

## テストケース
- TC-PAR-001: 正常なYAML形式のCSDファイルを解析できること
- TC-PAR-002: YAML構文エラー（不正なインデント）が検出されること
- TC-PAR-003: YAML構文エラー（不正な文字）が検出されること
- TC-PAR-004: 空のファイルが適切に処理されること
- TC-PAR-005: コメントが正しく無視されること

## 完了条件
- [x] YAMLパーサーが実装されている
- [x] YAML構文エラーが適切に処理される
- [x] 位置情報が正しく抽出される
- [x] CSDParseErrorが適切に送出される
- [x] ユニットテストが実装されている
