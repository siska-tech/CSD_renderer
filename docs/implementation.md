# CSD (Cấu trúc Sơ đồ Dễ) レンダラー・ライブラリ
## 実装仕様書 (Implementation Specification)

### 1. 概要

#### 1.1 文書の目的
本文書は、「CSD (Cấu trúc Sơ đồ Dễ) レンダラー・ライブラリ」の実装仕様を定義する。要件定義書で定義された要件を実現するための技術的な設計、アーキテクチャ、データ構造、API仕様、実装方針を詳細に記述する。

#### 1.2 関連文書
- [要件定義書](requirements.md) - 機能要件・非機能要件の定義
- [開発ログ](devlog/README.md) - 開発タスク一覧

#### 1.3 実装環境
本ライブラリは、以下の環境を主要ターゲットとして開発する。

- **実行環境**: Node.js 18+ / ブラウザ (WebAssembly対応予定)
- **開発言語**: TypeScript 5.0+
- **パッケージマネージャー**: npm / yarn / pnpm
- **ビルドツール**: tsup / esbuild / vite (検討中)

---

### 2. アーキテクチャ設計

#### 2.1 全体アーキテクチャ

本ライブラリは、**パイプラインアーキテクチャ**を採用し、以下の4つの主要コンポーネントから構成される。

```
┌─────────┐     ┌─────┐     ┌─────────────┐     ┌──────────┐
│  Parser │ --> │ AST │ --> │   Layout    │ --> │ Renderer │
│         │     │     │     │   Adapter   │     │          │
└─────────┘     └─────┘     └─────────────┘     └──────────┘
   CSD(YAML)    中間表現      レイアウト計算         SVG/PNG
```

#### 2.2 コンポーネント設計

##### 2.2.1 パーサー (Parser)

**責任範囲**:
- YAML 1.2形式のCSDファイルの解析
- CSDスキーマの検証
- ダイアグラムタイプの認識とスキーマ切り替え
- ASTへの変換

**主要モジュール**:
- `src/parser/yaml-parser.ts` - YAML解析
- `src/parser/schema-validator.ts` - スキーマ検証
- `src/parser/node-parser.ts` - ノード解析
- `src/parser/edge-parser.ts` - エッジ解析
- `src/parser/config-parser.ts` - 設定解析
- `src/parser/style-parser.ts` - スタイル解析

**入力**: `string` (CSD YAML文字列)
**出力**: `CSDAST` (抽象構文木)

##### 2.2.2 抽象構文木 (AST)

**責任範囲**:
- CSDドキュメントの構造的・意味的表現
- レイアウトエンジン非依存な中間表現
- 階層構造（コンテナのネスト）の保持

**主要データ構造**:
- `Document` - ルートノード（config、classesを含む）
- `Node` - ノード（ID、ラベル、形状、スタイル、ネストノード）
- `Edge` - エッジ（from、to、ラベル、スタイル）
- `Container` - コンテナ（ノードの階層構造）

**定義ファイル**: `src/ast/types.ts`

##### 2.2.3 レイアウトアダプタ (Layout Adapter)

**責任範囲**:
- ASTをレイアウトエンジンの入力形式に変換
- レイアウトエンジンの実行
- 座標情報付きグラフデータの取得

**アダプタパターン**:
- `ILayoutAdapter` - 共通インターフェース
- `ElkAdapter` - ELKエンジン用アダプタ
- `DagreAdapter` - Dagreエンジン用アダプタ

**主要モジュール**:
- `src/layout/adapter-interface.ts` - アダプタインターフェース
- `src/layout/elk-adapter.ts` - ELKアダプタ実装
- `src/layout/dagre-adapter.ts` - Dagreアダプタ実装
- `src/layout/adapter-factory.ts` - アダプタファクトリー

**入力**: `CSDAST`, `LayoutConfig`
**出力**: `LayoutedGraph` (座標情報付きグラフ)

##### 2.2.4 レンダラー (Renderer)

**責任範囲**:
- 座標情報付きグラフデータからSVG生成
- スタイルの適用（クラス、インラインスタイル）
- 形状のレンダリング（rectangle、cylinder、person等）
- Markdownラベルの処理
- PNG変換

**主要モジュール**:
- `src/renderer/svg-renderer.ts` - SVG生成
- `src/renderer/style-applier.ts` - スタイル適用
- `src/renderer/shape-renderer.ts` - 形状レンダリング
- `src/renderer/markdown-renderer.ts` - Markdownラベル処理
- `src/renderer/png-converter.ts` - PNG変換

**入力**: `LayoutedGraph`, `RenderOptions`
**出力**: `string` (SVG) または `Buffer` (PNG)

---

### 3. データ構造定義

#### 3.1 AST型定義

```typescript
// 位置情報（デバッグ用、オプション）
interface SourcePosition {
  line: number;
  column: number;
}

// スタイル定義
interface Style {
  [key: string]: string | number; // CSSプロパティ
}

// ノード型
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

// エッジ型
interface Edge {
  id?: string; // オプション
  from: string; // ノードID
  to: string; // ノードID
  label?: string | MarkdownLabel;
  class?: string | string[];
  style?: Style;
  position?: SourcePosition; // オプション
}

// Markdownラベル
interface MarkdownLabel {
  type: 'markdown';
  content: string;
}

// 設定
interface Config {
  layout_engine?: 'elk' | 'dagre';
  layout_options?: Record<string, any>;
}

// クラス定義
interface Classes {
  [className: string]: Style;
}

// ドキュメント（ASTルート）
interface Document {
  diagram: string; // 'flowchart' | 'sequence' | 'er' | 'cloud' | ...
  nodes: Record<string, Node>;
  edges: Edge[];
  config?: Config;
  classes?: Classes;
}
```

#### 3.2 レイアウト済みグラフ

```typescript
// レイアウト済みノード
interface LayoutedNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  // 元のノード情報を含む
  node: Node;
}

// レイアウト済みエッジ
interface LayoutedEdge {
  id?: string;
  from: string;
  to: string;
  points?: Array<{ x: number; y: number }>; // パス制御点
  // 元のエッジ情報を含む
  edge: Edge;
}

// レイアウト済みグラフ
interface LayoutedGraph {
  nodes: LayoutedNode[];
  edges: LayoutedEdge[];
  width: number; // グラフ全体の幅
  height: number; // グラフ全体の高さ
}
```

#### 3.3 Public API型定義

```typescript
// レンダリングオプション
interface RenderOptions {
  layoutEngine?: 'elk' | 'dagre';
  layoutOptions?: Record<string, any>;
  outputFormat?: 'svg' | 'png';
  width?: number; // SVG幅（オプション）
  height?: number; // SVG高さ（オプション）
  backgroundColor?: string; // PNG背景色
  scale?: number; // PNG解像度スケール
}

// メインAPI
declare function parse(csdString: string): Document;
declare function render(csdString: string, options?: RenderOptions): Promise<string>;
declare function renderToPNG(csdString: string, options?: RenderOptions): Promise<Buffer>;
```

---

### 4. モジュール構成

#### 4.1 ディレクトリ構造

```
src/
├── parser/
│   ├── yaml-parser.ts
│   ├── schema-validator.ts
│   ├── node-parser.ts
│   ├── edge-parser.ts
│   ├── config-parser.ts
│   ├── style-parser.ts
│   └── index.ts
├── ast/
│   ├── types.ts
│   ├── builder.ts
│   └── index.ts
├── layout/
│   ├── adapter-interface.ts
│   ├── elk-adapter.ts
│   ├── dagre-adapter.ts
│   ├── adapter-factory.ts
│   └── index.ts
├── renderer/
│   ├── svg-renderer.ts
│   ├── style-applier.ts
│   ├── shape-renderer.ts
│   ├── markdown-renderer.ts
│   ├── png-converter.ts
│   └── index.ts
├── errors/
│   ├── csd-errors.ts
│   └── index.ts
├── utils/
│   ├── position-tracker.ts
│   └── index.ts
├── api/
│   ├── render.ts
│   ├── parse.ts
│   └── index.ts
└── index.ts
```

#### 4.2 エクスポート構造

```typescript
// src/index.ts
export { parse, render, renderToPNG } from './api';
export type { Document, Node, Edge, RenderOptions } from './ast/types';
export { CSDParseError, CSDSemanticError, CSDLayoutError, CSDRenderError } from './errors';
```

---

### 5. 実装詳細

#### 5.1 パーサー実装

##### 5.1.1 YAMLパーサー統合

**技術選択**:
- JavaScript環境: `js-yaml` (YAML 1.2対応)
- エラーハンドリング: YAMLパーサーのエラーを`CSDParseError`に変換

**実装方針**:
```typescript
import * as yaml from 'js-yaml';

function parseYAML(csdString: string): any {
  try {
    return yaml.load(csdString, { schema: yaml.DEFAULT_SCHEMA });
  } catch (error) {
    throw new CSDParseError(
      `YAML syntax error: ${error.message}`,
      error.mark?.line,
      error.mark?.column
    );
  }
}
```

##### 5.1.2 スキーマ検証

**検証項目**:
1. トップレベルに`diagram`キーが存在するか
2. `diagram`の値がサポートされているタイプか（flowchart, sequence, er, cloud等）
3. `nodes`がマップであるか
4. `edges`が配列であるか
5. 各エッジの`from`、`to`が有効なノードIDを参照しているか（セマンティック検証）

##### 5.1.3 ノード・エッジ解析

**ノード解析**:
- 必須プロパティ: `id`, `label`
- オプショナルプロパティ: `shape`, `icon`, `style`, `class`, `nodes`
- ネストノードの再帰的解析

**エッジ解析**:
- 必須プロパティ: `from`, `to`
- オプショナルプロパティ: `id`, `label`, `style`, `class`
- ノードID参照の検証

#### 5.2 レイアウトアダプタ実装

##### 5.2.1 アダプタインターフェース

```typescript
interface ILayoutAdapter {
  /**
   * ASTをレイアウトエンジンの入力形式に変換
   */
  convert(ast: Document): Promise<any>;

  /**
   * レイアウト計算を実行
   */
  layout(input: any, options?: Record<string, any>): Promise<LayoutedGraph>;

  /**
   * ASTからレイアウト済みグラフを生成（convert + layout）
   */
  process(ast: Document, config?: Config): Promise<LayoutedGraph>;
}
```

##### 5.2.2 ELKアダプタ実装

**技術選択**: `elkjs` (JavaScript実装のELK)

**変換ロジック**:
- ASTの`Node`を`ElkNode`に変換
- 階層構造を`ElkNode.children`で表現
- エッジを`ElkEdge`に変換
- `config.layout_options`をELKオプションに適用

```typescript
import ELK from 'elkjs';

class ElkAdapter implements ILayoutAdapter {
  private elk: ELK;

  constructor() {
    this.elk = new ELK();
  }

  async process(ast: Document, config?: Config): Promise<LayoutedGraph> {
    const elkGraph = this.convert(ast);
    const layoutOptions = this.extractLayoutOptions(config, 'elk');
    const layouted = await this.elk.layout(elkGraph, { layoutOptions });
    return this.convertToLayoutedGraph(layouted, ast);
  }
}
```

##### 5.2.3 Dagreアダプタ実装

**技術選択**: `dagre` + `graphlib`

**変換ロジック**:
- `dagre.graphlib.Graph`オブジェクトを構築
- `g.setNode()`でノードを追加
- `g.setEdge()`でエッジを追加
- Dagreのレイアウトアルゴリズムを実行

```typescript
import * as dagre from 'dagre';

class DagreAdapter implements ILayoutAdapter {
  async process(ast: Document, config?: Config): Promise<LayoutedGraph> {
    const graph = new dagre.graphlib.Graph();
    // ノード・エッジを追加
    // レイアウト実行
    // 座標情報を取得
  }
}
```

#### 5.3 レンダラー実装

##### 5.3.1 SVG生成

**実装方針**:
- SVG文字列を直接構築（DOM APIを使用しない）
- W3C SVG 1.1標準に準拠
- 名前空間: `xmlns="http://www.w3.org/2000/svg"`

**SVG構造**:
```xml
<svg xmlns="http://www.w3.org/2000/svg" width="..." height="...">
  <defs>
    <!-- スタイル定義、グラデーション等 -->
  </defs>
  <g class="graph">
    <!-- エッジ -->
    <g class="edges">...</g>
    <!-- ノード -->
    <g class="nodes">...</g>
  </g>
</svg>
```

##### 5.3.2 形状レンダリング

**サポート形状**:
- `rectangle` → `<rect>`
- `cylinder` → `<path>` (楕円形の上部 + 矩形の下部)
- `person` → `<path>` (人型アイコン)
- `circle` → `<circle>`
- `ellipse` → `<ellipse>`
- その他 → 拡張可能な仕組み

**実装パターン**:
```typescript
interface ShapeRenderer {
  render(node: LayoutedNode): string; // SVG要素文字列
}

class RectangleRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    return `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" />`;
  }
}
```

##### 5.3.3 スタイル適用

**優先順位**:
1. インラインスタイル（最高優先）
2. クラススタイル
3. デフォルトスタイル（最低優先）

**実装**:
- クラス名を`class`属性として付与
- インラインスタイルを`style`属性として付与
- 外部CSSでのスタイル上書きを可能にする

##### 5.3.4 Markdownラベル

**実装方針**:
- `marked`または`markdown-it`でMarkdownをHTMLに変換
- `<foreignObject>`要素を使用してSVGに埋め込み
- 基本構文のみサポート（太字、イタリック、リスト）

##### 5.3.5 PNG変換

**技術選択**:
- 第一候補: `sharp` (高速、Node.js専用)
- 第二候補: Puppeteer (ヘッドレスブラウザ、より柔軟)

**実装**:
```typescript
import sharp from 'sharp';

async function convertToPNG(svgString: string, options?: RenderOptions): Promise<Buffer> {
  return await sharp(Buffer.from(svgString))
    .png()
    .resize(options?.scale ? undefined : options?.width, options?.scale ? undefined : options?.height)
    .toBuffer();
}
```

---

### 6. エラーハンドリング

#### 6.1 エラー階層

```typescript
// ベースエラー
class CSDError extends Error {
  constructor(message: string, public position?: SourcePosition) {
    super(message);
    this.name = this.constructor.name;
  }
}

// YAML構文エラー
class CSDParseError extends CSDError {}

// CSDセマンティックエラー
class CSDSemanticError extends CSDError {}

// レイアウトエラー
class CSDLayoutError extends CSDError {}

// レンダリングエラー
class CSDRenderError extends CSDError {}
```

#### 6.2 エラーメッセージ形式

```
Error: [ErrorType] [message]
  at [location]
  in "[file]" (line [line], column [column])
```

**例**:
```
Error: CSDSemanticError Node 'user_db' referenced in edge 'e1' is not defined
  at edge: { from: 'user', to: 'user_db' }
  in "input.csd" (line 15, column 5)
```

---

### 7. パフォーマンス考慮事項

#### 7.1 目標性能

- **SVGレンダリング**: ノード数 < 50、エッジ数 < 50の場合、500ms以内
- **PNG変換**: 5秒以内（ブラウザ起動のオーバーヘッド含む）

#### 7.2 最適化戦略

1. **解析の最適化**
   - YAMLパーサーの効率的使用
   - AST構築時の不要なコピーを避ける

2. **レイアウトの最適化**
   - レイアウトエンジンの設定調整
   - キャッシュ戦略の検討（同じASTの場合）

3. **レンダリングの最適化**
   - 文字列結合の効率化（配列とjoinを使用）
   - SVG生成の最適化

4. **メモリ管理**
   - 大きなグラフに対するストリーミング処理（将来対応）
   - 不要なデータの早期解放

---

### 8. 拡張性設計

#### 8.1 レイアウトエンジンの追加

新しいレイアウトエンジンを追加する場合:

1. `ILayoutAdapter`インターフェースを実装
2. `adapter-factory.ts`に登録
3. `config.layout_engine`で選択可能にする

**例**:
```typescript
class GraphvizAdapter implements ILayoutAdapter {
  // 実装
}

// ファクトリーに登録
AdapterFactory.register('graphviz', GraphvizAdapter);
```

#### 8.2 ダイアグラムタイプの追加

新しいダイアグラムタイプを追加する場合:

1. スキーマ定義を追加（`src/parser/schemas/`）
2. 専用パーサーを実装（必要に応じて）
3. 専用レンダラーを実装（必要に応じて）

**スキーマ切り替え**:
```typescript
const schemas = {
  flowchart: FlowchartSchema,
  sequence: SequenceSchema,
  er: ERSchema,
  gantt: GanttSchema, // 新規追加
};
```

---

### 9. テスト戦略

#### 9.1 テスト構成

- **ユニットテスト**: Jest / Vitest
- **統合テスト**: エンドツーエンドのレンダリングテスト
- **パフォーマンステスト**: ベンチマークスイート

#### 9.2 テストカバレッジ目標

- カバレッジ: 80%以上
- 重要なロジック: 100%カバレッジ

---

### 10. ビルド・配布

#### 10.1 ビルド設定

- **出力形式**: CommonJS + ES Modules
- **TypeScript**: 型定義ファイル（`.d.ts`）を生成
- **バンドル**: ツリーシェイキング対応

#### 10.2 配布

- **npmパッケージ**: `csd-renderer`
- **エントリーポイント**: 
  - `main`: CommonJS
  - `module`: ES Modules
  - `types`: TypeScript型定義

---

### 11. 依存関係

#### 11.1 必須依存関係

```json
{
  "dependencies": {
    "js-yaml": "^4.1.0",
    "elkjs": "^0.9.2",
    "dagre": "^0.8.5",
    "graphlib": "^2.1.8"
  }
}
```

#### 11.2 オプション依存関係

```json
{
  "optionalDependencies": {
    "sharp": "^0.32.0",
    "marked": "^9.1.0"
  },
  "peerDependencies": {
    "puppeteer": "^21.0.0"
  }
}
```

---

### 12. CLI実装

#### 12.1 CLIコマンド

```bash
csd-render <input-file> -o <output-file> [options]
```

**オプション**:
- `-o, --output <file>`: 出力ファイルパス（必須）
- `-t, --output-format <format>`: 出力形式（svg|png、デフォルト: svg）
- `--layout-engine <engine>`: レイアウトエンジン（elk|dagre、デフォルト: elk）
- `-h, --help`: ヘルプ表示

#### 12.2 実装

**技術選択**: `commander` (コマンドラインパーサー)

```typescript
import { Command } from 'commander';
import { render, renderToPNG } from './api';

const program = new Command();

program
  .name('csd-render')
  .argument('<input>', 'Input CSD file')
  .option('-o, --output <file>', 'Output file path')
  .option('-t, --output-format <format>', 'Output format (svg|png)', 'svg')
  .action(async (input, options) => {
    // 実装
  });

program.parse();
```

---

### 13. 今後の拡張計画

#### 13.1 WebAssembly対応

- コアロジックのWASMコンパイル
- ブラウザ環境での実行対応

#### 13.2 追加機能

- インタラクティブなSVG生成（JavaScript埋め込み）
- アニメーション対応
- エクスポート形式の拡張（PDF、JPEG等）

---

### 付録

#### A. 参考実装例

（実際の実装時に追加）

#### B. トラブルシューティング

（実際の実装時に追加）
