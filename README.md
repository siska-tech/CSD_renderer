# CSD (Cấu trúc Sơ đồ Dễ) レンダラー・ライブラリ

CSD形式（YAMLベースの宣言的図表言語）で記述されたテキスト入力を解析し、レイアウトエンジン（ELK、Dagre）と連携して、高品質な図解（SVGまたはPNG形式）を生成するライブラリです。

## 概要

CSDレンダラーは、人間の可読性とLLMの生成容易性を両立させることを目的とした、YAMLベースの宣言的図表言語「CSD (Cấu trúc Sơ đồ Dễ)」を、視覚的な図解（SVG/PNG）に変換するコア・ライブラリです。

### 主な特徴

- 📝 **宣言的記述**: YAML形式で直感的に図を記述
- 🔄 **複数レイアウトエンジン対応**: ELK、Dagreなどのレイアウトエンジンを選択可能
- 🎨 **柔軟なスタイリング**: CSSクラスとインラインスタイルによる柔軟なスタイル定義
- 📊 **多様な出力形式**: SVG（ベクター）およびPNG（ラスター）形式での出力
- 📱 **Markdownラベル対応**: ノード・エッジのラベルにMarkdown形式を使用可能
- 🔧 **拡張可能な設計**: アダプタパターンによるレイアウトエンジンの追加が容易

## インストール

```bash
npm install csd-renderer
```

または

```bash
yarn add csd-renderer
```

## クイックスタート

### 基本的な使用例

```typescript
import { render } from 'csd-renderer';

const csdString = `
diagram: flowchart
nodes:
  start:
    label: Start
    shape: rectangle
  process:
    label: Process
  end:
    label: End
edges:
  - from: start
    to: process
  - from: process
    to: end
`;

const svg = await render(csdString);
console.log(svg);
```

### CLI使用例

```bash
# SVG形式で出力
csd-render input.csd -o output.svg

# PNG形式で出力
csd-render input.csd -t png -o output.png

# レイアウトエンジンを指定
csd-render input.csd --layout-engine dagre -o output.svg
```

## 主な機能

### パーサー

- YAML 1.2形式のCSDファイル解析
- ダイアグラムタイプ認識（flowchart, sequence, er, cloud等）
- ノード・エッジの解析と検証
- Config・Classesブロックの解析（layout_engine, layout_options, 再利用可能なスタイル定義）
- インラインスタイル解析（FR3.1.7対応）
- Markdownラベル解析（FR3.1.8対応）

### 抽象構文木 (AST)

- レイアウトエンジン非依存な中間表現（FR3.2.3対応）
- 階層構造（コンテナのネスト）の保持（FR3.2.1対応）
- ソース位置情報の保持（FR3.2.2対応、デバッグ用）
- 完全な型定義（Node, Edge, Document, Config, Classes, Style, MarkdownLabel）

### レイアウトアダプタ

- **ELKアダプタ**: ELKレイアウトエンジンへの変換
- **Dagreアダプタ**: Dagreレイアウトエンジンへの変換
- レイアウトオプションの透過的適用

### レンダラー

- SVG生成（W3C標準準拠）
- 形状レンダリング（rectangle, cylinder, person, circle, ellipse等）
- スタイル適用（クラス、インラインスタイル）
- Markdownラベルのレンダリング
- PNG変換

### Public API

- `render(csdString, options?)`: CSD文字列からSVGを生成
- `renderToPNG(csdString, options?)`: CSD文字列からPNGを生成
- `parse(csdString)`: CSD文字列を解析してASTを返す

### CLI

- コマンドラインからのレンダリング実行
- 出力形式の選択（SVG/PNG）
- レイアウトエンジンの選択
- エラーメッセージの表示

## アーキテクチャ

本ライブラリは、**パイプラインアーキテクチャ**を採用し、以下の4つの主要コンポーネントから構成されます。

```
┌─────────┐     ┌─────┐     ┌─────────────┐     ┌──────────┐
│  Parser │ --> │ AST │ --> │   Layout    │ --> │ Renderer │
│         │     │     │     │   Adapter   │     │          │
└─────────┘     └─────┘     └─────────────┘     └──────────┘
   CSD(YAML)    中間表現      レイアウト計算         SVG/PNG
```

### コンポーネント

1. **パーサー (Parser)**: YAML形式のCSDファイルを解析し、ASTを生成
2. **AST (Abstract Syntax Tree)**: CSDドキュメントの構造的・意味的表現
3. **レイアウトアダプタ (Layout Adapter)**: ASTをレイアウトエンジンの入力形式に変換し、レイアウト計算を実行
4. **レンダラー (Renderer)**: レイアウト済みグラフデータからSVG/PNGを生成

## ドキュメント

詳細なドキュメントは [`docs/`](./docs/) ディレクトリを参照してください。

- [要件定義書](./docs/requirements.md) - 機能要件・非機能要件の定義
- [実装仕様書](./docs/implementation.md) - 実装の技術的詳細
- [テスト仕様書](./docs/test-specification.md) - テスト戦略とテストケース
- [開発ログ](./docs/devlog/README.md) - 開発タスク一覧

## 技術スタック

- **実行環境**: Node.js 18+ / ブラウザ (WebAssembly対応予定)
- **開発言語**: TypeScript 5.0+
- **主要依存関係**:
  - `js-yaml`: YAML 1.2パーサー
  - `elkjs`: ELKレイアウトエンジン
  - `dagre`: Dagreレイアウトエンジン
  - `sharp` (オプション): PNG変換

## 開発

### 開発環境のセットアップ

```bash
# リポジトリのクローン
git clone <repository-url>
cd CSD_renderer

# 依存関係のインストール
npm install

# 開発モードで実行
npm run dev

# テスト実行
npm test

# ビルド
npm run build
```

### プロジェクト構造

```
src/
├── parser/          # パーサーモジュール
├── ast/            # ASTデータ構造
├── layout/          # レイアウトアダプタ
├── renderer/        # レンダラー
├── errors/          # エラークラス
├── utils/           # ユーティリティ
├── api/             # Public API
└── index.ts         # エントリーポイント
```

詳細は [実装仕様書](./docs/implementation.md) を参照してください。

## 開発進捗

### 完了したタスク

- ✅ **プロジェクト初期化** (2025-11-06)
  - TypeScript 5.0+プロジェクトのセットアップ
  - package.json、tsconfig.json、ビルド設定の作成
  - ディレクトリ構造の作成
  - 開発スクリプトの設定（ビルド、テスト、リンター、フォーマッター）

- ✅ **AST型定義** (2025-11-06)
  - AST基本型定義（Node, Edge, Document, Config, Classes, Style, MarkdownLabel, SourcePosition）
  - レイアウト済みグラフ型定義（LayoutedNode, LayoutedEdge, LayoutedGraph）
  - 型定義のエクスポート設定

- ✅ **エラークラス実装** (2025-11-06)
  - ベースエラークラス（CSDError）の実装
  - 各エラークラス（CSDParseError, CSDSemanticError, CSDLayoutError, CSDRenderError）の実装
  - 位置情報を含むエラーメッセージ形式の統一
  - エラークラスのユニットテスト

- ✅ **YAMLパーサー統合** (2025-11-06)
  - js-yamlライブラリを使用したYAML 1.2形式のパーサー実装
  - YAML構文エラーの検出とCSDParseErrorへの変換
  - 位置情報（行番号、列番号）の抽出
  - YAMLパーサーのユニットテスト

- ✅ **スキーマ検証** (2025-11-06)
  - トップレベルの`diagram`キーの存在確認
  - サポートされているダイアグラムタイプの検証（flowchart, sequence, er, cloud）
  - `nodes`と`edges`の構造検証
  - エッジのセマンティック検証（ノードID参照の検証）
  - CSDSemanticErrorによる適切なエラー検出
  - スキーマ検証のユニットテスト

- ✅ **ノード解析** (2025-11-06)
  - `nodes`マップの解析とASTの`Node`オブジェクトへの変換
  - 必須プロパティ（`id`、`label`）の検証
  - オプショナルプロパティ（`shape`、`icon`、`style`、`class`）の解析
  - ネストノードの再帰的解析
  - Markdownラベル（`label: |md ... |`）の認識と解析
  - ノードIDの重複チェック
  - ノード解析のユニットテスト

- ✅ **エッジ解析** (2025-11-06)
  - `edges`配列の解析とASTの`Edge`オブジェクトへの変換
  - 必須プロパティ（`from`、`to`）の検証
  - オプショナルプロパティ（`id`、`label`、`style`、`class`）の解析
  - ノードID参照の検証（存在しないノードIDの検出）
  - Markdownラベル（`label: |md ... |`）の認識と解析
  - 自己ループエッジの許容
  - エッジ解析のユニットテスト

- ✅ **設定・スタイル解析** (2025-11-06)
  - `config`ブロックの解析（`layout_engine`、`layout_options`）
  - サポートされているレイアウトエンジン（elk、dagre）の検証
  - `classes`ブロックの解析（再利用可能なスタイル定義）
  - インライン`style`ブロックの解析（ノード・エッジ用）
  - CSSプロパティ（文字列・数値）の正しい保持
  - 設定・スタイル解析のユニットテスト

- ✅ **メインパーサー統合** (2025-11-06)
  - すべてのパーサーモジュールの統合（YAML解析、スキーマ検証、ノード解析、エッジ解析、設定解析、スタイル解析）
  - CSD文字列を入力としてASTを出力する`parse`関数の実装
  - Public APIへの`parse`関数のエクスポート
  - エンドツーエンドの統合テスト（TC-API-010, TC-API-011, TC-API-012）

- ✅ **レイアウトアダプタインターフェース** (2025-11-06)
  - レイアウトエンジン（ELK、Dagre等）を抽象化する`ILayoutAdapter`インターフェースの定義
  - `convert`、`layout`、`process`メソッドの定義
  - アダプタパターンによる新しいレイアウトエンジン追加の容易化
  - インターフェースの適切なエクスポートとドキュメント整備

- ✅ **ELKアダプタ実装** (2025-11-06)
  - ASTからELK形式（ElkNode構造）への変換
  - ELK形式からLayoutedGraphへの変換
  - レイアウトオプションの適用
  - 階層構造（ネストノード）のサポート
  - ELKアダプタのユニットテスト

- ✅ **Dagreアダプタ実装** (2025-11-06)
  - ASTからDagre形式（dagre.graphlib.Graph）への変換
  - Dagre形式からLayoutedGraphへの変換
  - レイアウトオプションの適用
  - ネストノードのフラット化処理（Dagreは階層構造を直接サポートしないため）
  - Dagreアダプタのユニットテスト

- ✅ **アダプタファクトリー実装** (2025-11-06)
  - レイアウトエンジンの種類に応じて適切なアダプタを生成する`AdapterFactory`クラスの実装
  - ELKアダプタとDagreアダプタの登録
  - デフォルトエンジン（ELK）の設定
  - 新しいレイアウトエンジンの登録機能（`register`メソッド）
  - サポートされているレイアウトエンジンリストの取得機能（`getSupportedEngines`メソッド）
  - アダプタファクトリーのユニットテスト

- ✅ **SVGレンダラー実装** (2025-11-06)
  - レイアウト済みグラフデータからW3C標準に準拠したSVG文字列を生成する`renderSVG`関数の実装
  - ノードの基本的なレンダリング（rectangle, circle, ellipse形状のサポート）
  - エッジの基本的なレンダリング（パス制御点がある場合とない場合の両方に対応）
  - クラス属性とスタイル属性の適用
  - XML特殊文字のエスケープ処理
  - ラベルの基本的なレンダリング（テキストラベルのみ、Markdownラベルは後続タスクで実装）
  - SVGレンダラーのユニットテスト（TC-REN-001, TC-REN-002, TC-REN-003, TC-REN-004, TC-REN-005）

- ✅ **形状レンダラー実装** (2025-11-06)
  - ノードの`shape`プロパティに基づいて適切なSVG要素を生成する形状レンダラーの実装
  - サポート形状: rectangle, circle, ellipse, cylinder, person
  - 各形状に対応するレンダラークラス（RectangleRenderer, CircleRenderer, EllipseRenderer, CylinderRenderer, PersonRenderer）の実装
  - 形状レンダラーファクトリー（ShapeRendererFactory）による形状の動的選択
  - カスタム形状レンダラーの登録機能
  - SVGレンダラーへの統合
  - 形状レンダラーのユニットテスト（TC-REN-013, TC-REN-014, TC-REN-015, TC-REN-016, TC-REN-017, TC-REN-018）

- ✅ **スタイル適用実装** (2025-11-07)
  - CSDの`classes`で定義されたクラススタイルと、ノード/エッジのインライン`style`ブロックをSVG要素に適用する機能の実装
  - クラス属性の適用（`applyClassAttribute`関数）
  - インラインスタイル属性の適用（`applyStyleAttribute`関数）
  - スタイルのマージ機能（`mergeStyles`関数、優先順位: インライン > クラス > デフォルト）
  - キャメルケースからケバブケースへの変換（`camelToKebab`関数）
  - SVGレンダラーへの統合（`renderSVG`関数に`classes`パラメータを追加）
  - スタイル適用機能のユニットテスト（TC-REN-006, TC-REN-007, TC-REN-008, TC-REN-010, TC-REN-011, TC-REN-012）

- ✅ **ラベルレンダラー実装** (2025-11-07)
  - ノードとエッジのラベルをSVG要素としてレンダリングする機能の実装
  - 通常の文字列ラベルのレンダリング（SVG `<text>`要素）
  - Markdownラベルのレンダリング（SVG `<foreignObject>`要素）
  - Markdownレンダラーによる基本的なMarkdown構文のサポート（太字、イタリック、リスト）
  - ラベルの位置計算（ノード/エッジの中央配置）
  - XML特殊文字のエスケープ処理
  - SVGレンダラーへの統合
  - ラベルレンダラーのユニットテスト（TC-REN-019, TC-REN-020, TC-REN-021, TC-REN-022, TC-REN-023, TC-REN-024, TC-REN-025, TC-REN-026）

- ✅ **PNG変換実装** (2025-11-07)
  - SVG文字列をPNG形式のバイナリバッファに変換する機能の実装
  - sharpライブラリを使用したPNG変換
  - 幅・高さ・スケール・背景色のオプション対応
  - sharpライブラリ未インストール時の適切なエラーメッセージ
  - PNG変換のユニットテスト（TC-REN-027, TC-REN-028, TC-REN-029, TC-REN-030, TC-REN-031, TC-REN-032）

- ✅ **Public API実装** (2025-11-07)
  - CSD文字列を入力としてSVGまたはPNGを生成する`render`関数と`renderToPNG`関数の実装
  - レイアウトエンジンの選択（elk/dagre）とレイアウトオプションのマージ
  - 包括的なエラーハンドリング（CSDRenderError、CSDLayoutError）
  - PNG変換オプション（幅・高さ・スケール・背景色）
  - Public APIのエクスポート（src/api/index.ts）
  - Public APIのユニットテスト（TC-API-001 ～ TC-API-009）

- ✅ **CLI実装** (2025-11-07)
  - コマンドラインインターフェースの実装（`csd-render`コマンド）
  - コマンドライン引数の解析（入力ファイル、出力ファイル、出力形式、レイアウトエンジン）
  - ヘルプメッセージの表示（`--help`オプション）
  - エラーハンドリング（CSDエラー、ファイルエラー、権限エラー）
  - SVG/PNG出力形式のサポート（`--output-format`または`-t`オプション）
  - レイアウトエンジン選択機能（`--layout-engine`オプション）
  - package.jsonへの`bin`エントリ追加
  - CLIのユニットテスト（TC-CLI-001 ～ TC-CLI-007）

- ✅ **エンドツーエンドテスト実装** (2025-11-07)
  - Public APIのE2Eテストを`src/e2e/index.test.ts`に追加し、SVGレンダリング・Markdownラベル・スタイル適用・複雑なCSDパターンを検証
  - `renderToPNG`の動作を確認し、環境によっては依存関係未導入時のエラーも検証
  - ビルド済みCLIを用いた統合テスト（`src/cli/cli.test.ts`）を実装し、SVG出力およびPNG出力の成功・失敗ハンドリングを確認
  - Windows環境でもCLIが直接実行可能となるよう`src/cli/index.ts`のエントリーポイント判定を改善

- ✅ **CSDサンプルベンチマーク整備** (2025-11-07)
  - `examples/01-basic-flowchart.csd` 〜 `examples/08-cloud-architecture.csd` を追加し、D2/Mermaidベンチマークと対応付け
  - 形状・スタイル・Markdownラベル・シーケンス・ER・クラウド構成など多様な表現をCSDで再現
  - サンプル資産の整備状況をREADMEおよび開発ログに反映

詳細な進捗は [開発ログ](./docs/devlog/) を参照してください。

## ライセンス

MIT License

Copyright (c) 2025 Shion Watanabe

## 貢献

貢献を歓迎します！プルリクエストを送信する前に、[開発ログ](./docs/devlog/README.md) を確認して、現在の開発状況を把握してください。

## 関連リンク

- プロジェクトリポジトリ: https://github.com/siska-tech/CSD_renderer
- イシュー: https://github.com/siska-tech/CSD_renderer/issues

---

**注意**: 本ライブラリは開発中です。APIは変更される可能性があります。
