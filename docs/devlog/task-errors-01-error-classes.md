---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [errors, error-handling]
depends_on: [task-setup-01-project-initialization, task-ast-01-type-definitions]
---

# タスク: エラークラス実装

## 概要
CSDレンダラー・ライブラリ全体で使用するエラークラス階層を実装する。YAML構文エラー、CSDセマンティックエラー、レイアウトエラー、レンダリングエラーを適切に分類し、位置情報を含むエラーメッセージを提供する。

## 要件
- NFR5.4.1: YAML構文エラーが発生した場合、クラッシュせず適切な例外を送出
- NFR5.4.2: CSDセマンティックエラーをレイアウト処理前に検出し、明確なエラーメッセージを返す

## 実装内容

### 1. ベースエラークラス (`src/errors/csd-errors.ts`)

```typescript
// ベースエラー
class CSDError extends Error {
  constructor(message: string, public position?: SourcePosition) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

### 2. 各エラークラスの実装

#### YAML構文エラー
```typescript
class CSDParseError extends CSDError {
  constructor(
    message: string,
    position?: SourcePosition,
    public yamlError?: Error
  ) {
    super(message, position);
  }
}
```

#### CSDセマンティックエラー
```typescript
class CSDSemanticError extends CSDError {
  constructor(message: string, position?: SourcePosition) {
    super(message, position);
  }
}
```

#### レイアウトエラー
```typescript
class CSDLayoutError extends CSDError {
  constructor(
    message: string,
    position?: SourcePosition,
    public layoutEngine?: string
  ) {
    super(message, position);
  }
}
```

#### レンダリングエラー
```typescript
class CSDRenderError extends CSDError {
  constructor(message: string, position?: SourcePosition) {
    super(message, position);
  }
}
```

### 3. エラーメッセージ形式
エラーメッセージは以下の形式で出力する:
```
Error: [ErrorType] [message]
  at [location]
  in "[file]" (line [line], column [column])
```

### 4. エクスポート
- `src/errors/index.ts`でエラークラスをエクスポート

## 関連要件
- 要件定義書 NFR5.4.1, NFR5.4.2
- 実装仕様書 セクション6（エラーハンドリング）
- テスト仕様書 セクション5.2（エラーハンドリングテスト）

## 完了条件
- [x] ベースエラークラス（CSDError）が実装されている
- [x] すべてのエラークラス（CSDParseError, CSDSemanticError, CSDLayoutError, CSDRenderError）が実装されている
- [x] 位置情報が適切に保持される
- [x] エラークラスが適切にエクスポートされている
- [x] エラーメッセージ形式が統一されている
