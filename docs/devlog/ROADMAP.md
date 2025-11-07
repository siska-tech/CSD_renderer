# CSDレンダラー 開発ロードマップ

このドキュメントは、CSDレンダラー・ライブラリの開発タスク全体の見通しを提供します。

## 📊 開発進捗概要

| フェーズ           | タスク数 | 完了  | 進行中 | 未着手 |
| ------------------ | -------- | ----- | ------ | ------ |
| セットアップ       | 1        | 1     | 0      | 0      |
| AST型定義          | 1        | 1     | 0      | 0      |
| エラーハンドリング | 1        | 1     | 0      | 0      |
| パーサー           | 6        | 6     | 0      | 0      |
| レイアウト         | 4        | 4     | 0      | 0      |
| レンダラー         | 5        | 5     | 0      | 0      |
| Public API         | 1        | 1     | 0      | 0      |
| CLI                | 1        | 1     | 0      | 0      |
| テスト             | 1        | 1     | 0      | 0      |
| サンプル           | 1        | 1     | 0      | 0      |
| **合計**           | **22**   | **22** | **0**  | **0** |

進捗率: **100.0%** (22/22) - 全タスク完了

---

## 🎯 タスク一覧

### Phase 1: セットアップ・基盤

#### ✅ Setup-01: プロジェクト初期化
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `setup`, `infrastructure`
- **依存**: なし
- **概要**: TypeScriptプロジェクトの初期化、依存関係のインストール、ビルド設定、ディレクトリ構造の作成
- **ファイル**: `task-setup-01-project-initialization.md`

---

### Phase 2: 型定義・エラーハンドリング

#### ✅ AST-01: AST型定義
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `ast`, `types`
- **依存**: `task-setup-01-project-initialization`
- **概要**: CSDドキュメントを表現する抽象構文木（AST）の型定義を実装
- **ファイル**: `task-ast-01-type-definitions.md`

#### ✅ Errors-01: エラークラス実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `errors`, `error-handling`
- **依存**: `task-setup-01-project-initialization`, `task-ast-01-type-definitions`
- **概要**: ライブラリ全体で使用するエラークラス階層を実装
- **ファイル**: `task-errors-01-error-classes.md`

---

### Phase 3: パーサー実装

#### ✅ Parser-01: YAMLパーサー統合
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `yaml`
- **依存**: `task-setup-01-project-initialization`, `task-errors-01-error-classes`
- **概要**: YAML 1.2形式のCSDファイルを解析するためのYAMLパーサーを統合
- **ファイル**: `task-parser-01-yaml-parser.md`

#### ✅ Parser-02: スキーマ検証
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `validation`
- **依存**: `task-parser-01-yaml-parser`, `task-errors-01-error-classes`, `task-ast-01-type-definitions`
- **概要**: パースされたYAMLオブジェクトがCSDスキーマに準拠しているかを検証
- **ファイル**: `task-parser-02-schema-validator.md`

#### ✅ Parser-03: ノード解析
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `nodes`
- **依存**: `task-parser-01-yaml-parser`, `task-parser-02-schema-validator`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: CSDの`nodes`マップを解析し、ASTの`Node`オブジェクトに変換
- **ファイル**: `task-parser-03-node-parser.md`

#### ✅ Parser-04: エッジ解析
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `edges`
- **依存**: `task-parser-01-yaml-parser`, `task-parser-02-schema-validator`, `task-parser-03-node-parser`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: CSDの`edges`配列を解析し、ASTの`Edge`オブジェクトに変換
- **ファイル**: `task-parser-04-edge-parser.md`

#### ✅ Parser-05: 設定・スタイル解析
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `config`, `style`
- **依存**: `task-parser-01-yaml-parser`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: CSDの`config`ブロックと`classes`ブロック、およびインライン`style`ブロックを解析
- **ファイル**: `task-parser-05-config-style-parser.md`

#### ✅ Parser-06: メインパーサー統合
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `parser`, `integration`
- **依存**: `task-parser-01-yaml-parser`, `task-parser-02-schema-validator`, `task-parser-03-node-parser`, `task-parser-04-edge-parser`, `task-parser-05-config-style-parser`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: すべてのパーサーモジュールを統合し、CSD文字列を入力としてASTを出力するメインパーサーを実装
- **ファイル**: `task-parser-06-main-parser.md`

---

### Phase 4: レイアウト実装

#### ✅ Layout-01: レイアウトアダプタインターフェース
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `layout`, `adapter`
- **依存**: `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: レイアウトエンジンを抽象化するアダプタインターフェースを定義
- **ファイル**: `task-layout-01-adapter-interface.md`

#### ✅ Layout-02: ELKアダプタ実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `layout`, `elk`
- **依存**: `task-layout-01-adapter-interface`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: ELKレイアウトエンジン用のアダプタを実装
- **ファイル**: `task-layout-02-elk-adapter.md`

#### ✅ Layout-03: Dagreアダプタ実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `layout`, `dagre`
- **依存**: `task-layout-01-adapter-interface`, `task-ast-01-type-definitions`, `task-errors-01-error-classes`
- **概要**: Dagreレイアウトエンジン用のアダプタを実装
- **ファイル**: `task-layout-03-dagre-adapter.md`

#### ✅ Layout-04: アダプタファクトリー実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `medium`
- **タグ**: `layout`, `factory`
- **依存**: `task-layout-02-elk-adapter`, `task-layout-03-dagre-adapter`
- **概要**: レイアウトエンジンの種類に応じて適切なアダプタを生成するファクトリーパターンを実装
- **ファイル**: `task-layout-04-adapter-factory.md`

---

### Phase 5: レンダラー実装

#### ✅ Renderer-01: SVGレンダラー実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `renderer`, `svg`
- **依存**: `task-layout-04-adapter-factory`, `task-ast-01-type-definitions`
- **概要**: レイアウト済みグラフデータからSVG文字列を生成するSVGレンダラーを実装
- **ファイル**: `task-renderer-01-svg-renderer.md`

#### ✅ Renderer-02: 形状レンダラー実装
- **ステータス**: `completed` (2025-11-06)
- **優先度**: `high`
- **タグ**: `renderer`, `shapes`
- **依存**: `task-renderer-01-svg-renderer`, `task-ast-01-type-definitions`
- **概要**: ノードの`shape`プロパティに基づいて、適切なSVG要素を生成する形状レンダラーを実装
- **ファイル**: `task-renderer-02-shape-renderer.md`

#### ✅ Renderer-03: スタイル適用実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `high`
- **タグ**: `renderer`, `style`
- **依存**: `task-renderer-01-svg-renderer`, `task-ast-01-type-definitions`
- **概要**: CSDの`classes`で定義されたクラススタイルと、インライン`style`ブロックをSVG要素に適用
- **ファイル**: `task-renderer-03-style-applier.md`

#### ✅ Renderer-04: ラベルレンダラー実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `high`
- **タグ**: `renderer`, `labels`
- **依存**: `task-renderer-01-svg-renderer`, `task-ast-01-type-definitions`
- **概要**: ノードとエッジのラベルをSVG要素としてレンダリング（通常の文字列ラベルとMarkdownラベルに対応）
- **ファイル**: `task-renderer-04-label-renderer.md`

#### ✅ Renderer-05: PNG変換実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `high`
- **タグ**: `renderer`, `png`
- **依存**: `task-renderer-01-svg-renderer`
- **概要**: 生成されたSVG文字列をPNG形式のバイナリバッファに変換する機能を実装
- **ファイル**: `task-renderer-05-png-converter.md`

---

### Phase 6: 統合・完成

#### ✅ API-01: Public API実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `high`
- **タグ**: `api`, `integration`
- **依存**: `task-renderer-04-label-renderer`, `task-renderer-05-png-converter`, `task-layout-04-adapter-factory`
- **概要**: CSD文字列を入力としてSVGまたはPNGを生成するPublic APIを実装（`render`関数と`renderToPNG`関数）
- **ファイル**: `task-api-01-public-api.md`

#### ✅ CLI-01: CLI実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `high`
- **タグ**: `cli`, `integration`
- **依存**: `task-api-01-public-api`
- **概要**: CSDレンダラー・ライブラリのコマンドライン・インターフェース（CLI）を実装
- **ファイル**: `task-cli-01-cli-implementation.md`

#### ✅ Test-01: エンドツーエンドテスト実装
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `medium`
- **タグ**: `test`, `integration`
- **依存**: `task-api-01-public-api`, `task-cli-01-cli-implementation`
- **概要**: CSDレンダラー・ライブラリ全体のエンドツーエンドテストを実装
- **ファイル**: `task-test-01-end-to-end-tests.md`

### Phase 7: サンプル・ベンチマーク

#### ✅ Examples-01: CSDベンチマークサンプル整備
- **ステータス**: `completed` (2025-11-07)
- **優先度**: `medium`
- **タグ**: `examples`, `benchmark`
- **依存**: `task-parser-06-main-parser`, `task-renderer-04-label-renderer`, `task-renderer-05-png-converter`
- **概要**: D2/Mermaidベンチマークに対応するCSDサンプルを整備し、`examples/`ディレクトリに追加
- **ファイル**: `task-examples-01-csd-benchmarks.md`

---

## 🔗 依存関係グラフ

```
Setup-01 (完了)
  ├─ AST-01 (完了)
  │   └─ Errors-01 (完了)
  │       ├─ Parser-01
  │       │   ├─ Parser-02
  │       │   │   ├─ Parser-03
  │       │   │   │   └─ Parser-04
  │       │   │   │       └─ Parser-06
  │       │   │   └─ Parser-06
  │       │   ├─ Parser-05
  │       │   │   └─ Parser-06
  │       │   └─ Parser-06
  │       └─ Layout-01
  │           ├─ Layout-02
  │           │   └─ Layout-04
  │           └─ Layout-03
  │               └─ Layout-04
  │                   └─ Renderer-01
  │                       ├─ Renderer-02
  │                       ├─ Renderer-03
  │                       ├─ Renderer-04
  │                       └─ Renderer-05
  │                           ├─ API-01
  │                           │   ├─ CLI-01
  │                           │   └─ Test-01
  │                           └─ Examples-01
```

---

## 📝 推奨開発順序

### Step 1: 基盤構築（完了 ✅）
1. ✅ Setup-01: プロジェクト初期化

### Step 2: 型定義・エラーハンドリング（完了 ✅）
1. ✅ AST-01: AST型定義
2. ✅ Errors-01: エラークラス実装

### Step 3: パーサー実装（順次実装）
1. ✅ Parser-01: YAMLパーサー統合
2. ✅ Parser-02: スキーマ検証
3. ✅ Parser-03: ノード解析
4. ✅ Parser-05: 設定・スタイル解析（Parser-04と並行可能）
5. ✅ Parser-04: エッジ解析
6. ✅ Parser-06: メインパーサー統合

### Step 4: レイアウト実装
1. ✅ Layout-01: レイアウトアダプタインターフェース
2. ✅ Layout-02: ELKアダプタ実装（Layout-03と並行可能）
3. ✅ Layout-03: Dagreアダプタ実装（Layout-02と並行可能）
4. ✅ Layout-04: アダプタファクトリー実装

### Step 5: レンダラー実装（完了 ✅）
1. ✅ Renderer-01: SVGレンダラー実装
2. ✅ Renderer-02: 形状レンダラー実装（Renderer-03, Renderer-04, Renderer-05と並行可能）
3. ✅ Renderer-03: スタイル適用実装（Renderer-02, Renderer-04, Renderer-05と並行可能）
4. ✅ Renderer-04: ラベルレンダラー実装（Renderer-02, Renderer-03, Renderer-05と並行可能）
5. ✅ Renderer-05: PNG変換実装（Renderer-02, Renderer-03, Renderer-04と並行可能）

### Step 6: 統合・完成（完了 ✅）
1. ✅ API-01: Public API実装
2. ✅ CLI-01: CLI実装（API-01の後に実装）
3. ✅ Test-01: エンドツーエンドテスト実装（API-01, CLI-01の後に実装）

### Step 7: サンプル整備（完了 ✅）
1. ✅ Examples-01: CSDベンチマークサンプル整備

---

## 🎯 マイルストーン

### Milestone 1: 基盤完成（完了 ✅）
- ✅ プロジェクト初期化
- 目標: 開発環境のセットアップ完了

### Milestone 2: パーサー完成（完了 ✅）
- ✅ AST型定義
- ✅ エラーハンドリング
- ✅ YAMLパーサー統合
- ✅ スキーマ検証
- ✅ ノード解析
- ✅ エッジ解析
- ✅ 設定・スタイル解析
- ✅ メインパーサー統合
- 目標: CSD文字列からASTへの変換が可能 ✅

### Milestone 3: レイアウト完成（完了 ✅）
- ✅ レイアウトアダプタインターフェース
- ✅ ELKアダプタ
- ✅ Dagreアダプタ
- ✅ アダプタファクトリー
- 目標: ASTからレイアウト済みグラフへの変換が可能 ✅

### Milestone 4: レンダラー完成（完了 ✅）
- ✅ SVGレンダラー
- ✅ 形状レンダラー
- ✅ スタイル適用実装
- ✅ ラベルレンダラー
- ✅ PNG変換実装
- 目標: レイアウト済みグラフからSVG/PNGへの変換が可能 ✅

### Milestone 5: 統合完成（完了 ✅）
- ✅ API-01: Public APIの実装
- ✅ CLI-01: CLIの実装
- ✅ Test-01: エンドツーエンドテスト
- 目標: 完全なCSDレンダラー・ライブラリの完成 ✅

### Milestone 6: サンプル資産整備（完了 ✅）
- ✅ Examples-01: CSDベンチマークサンプル整備
- 目標: D2/Mermaidベンチマークに並ぶCSDサンプルを公開し、比較検証を容易にする ✅

---

## 📚 関連ドキュメント

- [要件定義書](../requirements.md)
- [実装仕様書](../implementation.md)
- [テスト仕様書](../test-specification.md)
- [README](../../README.md)

---

最終更新: 2025-11-07

