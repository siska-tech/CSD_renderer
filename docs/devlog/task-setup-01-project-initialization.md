---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [setup, infrastructure]
depends_on: []
---

# タスク: プロジェクト初期化

## 概要
CSDレンダラー・ライブラリの開発環境をセットアップする。TypeScriptプロジェクトの初期化、依存関係のインストール、ビルド設定、ディレクトリ構造の作成を行う。

## 要件
- TypeScript 5.0+プロジェクトの初期化
- package.jsonの作成と依存関係の定義
- tsconfig.jsonの設定
- ビルドツール（tsup/esbuild/vite）の設定
- ディレクトリ構造の作成（src/配下）
- 基本的な開発スクリプトの設定

## 実装内容

### 1. プロジェクト設定
- `package.json`の作成
  - プロジェクト名: `csd-renderer`
  - TypeScript 5.0+の設定
  - ビルドツールの選択と設定
  - エントリーポイントの定義

### 2. 依存関係のインストール
必須依存関係:
- `js-yaml`: ^4.1.0 (YAML 1.2パーサー)
- `elkjs`: ^0.9.2 (ELKレイアウトエンジン)
- `dagre`: ^0.8.5 (Dagreレイアウトエンジン)
- `graphlib`: ^2.1.8 (グラフライブラリ)

開発依存関係:
- TypeScript 5.0+
- ビルドツール（tsup/esbuild/vite）
- テストフレームワーク（Jest/Vitest）
- リンター・フォーマッター（ESLint, Prettier）

オプション依存関係:
- `sharp`: ^0.32.0 (PNG変換)
- `marked`: ^9.1.0 (Markdown処理)

### 3. TypeScript設定
- `tsconfig.json`の作成
  - コンパイラオプションの設定
  - 出力形式（CommonJS + ES Modules）
  - 型定義ファイルの生成設定

### 4. ディレクトリ構造の作成
```
src/
├── parser/
├── ast/
├── layout/
├── renderer/
├── errors/
├── utils/
├── api/
└── index.ts
```

### 5. ビルド設定
- ビルドツールの設定ファイル
- 出力形式の設定（CommonJS + ESM）
- 型定義ファイルの生成

### 6. 開発スクリプト
- `npm run dev`: 開発モード
- `npm run build`: ビルド
- `npm test`: テスト実行
- `npm run test:coverage`: カバレッジ付きテスト

## 関連要件
- 実装仕様書 セクション1.3（実装環境）
- 実装仕様書 セクション10（ビルド・配布）
- 実装仕様書 セクション11（依存関係）

## 完了条件
- [x] package.jsonが作成され、必要な依存関係が定義されている
- [x] tsconfig.jsonが適切に設定されている
- [x] ビルドツールが設定され、ビルドが成功する
- [x] ディレクトリ構造が作成されている
- [x] 開発スクリプトが動作する
