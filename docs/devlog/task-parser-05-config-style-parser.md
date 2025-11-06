---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [parser, config, style]
depends_on: [task-parser-01-yaml-parser, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: 設定・スタイル解析

## 概要
CSDの`config`ブロックと`classes`ブロック、およびノード・エッジのインライン`style`ブロックを解析する。`layout_engine`、`layout_options`の設定解析、再利用可能なスタイル定義（`classes`）の解析、インラインスタイルの解析を実装する。

## 要件
- FR3.1.5: トップレベルの`config`ブロック（`layout_engine`等）を解析し、レンダリング設定として保持する
- FR3.1.6: トップレベルの`classes`ブロックを解析し、再利用可能なスタイル定義として保持する
- FR3.1.7: 各ノード/エッジのインライン`style`ブロックを解析し、個別のスタイル属性として保持する

## 実装内容

### 1. 設定解析実装 (`src/parser/config-parser.ts`)

```typescript
import { Config } from '../ast/types';
import { CSDSemanticError } from '../errors';

function parseConfig(data: any): Config | undefined {
  if (!data.config) {
    return undefined;
  }
  
  const config: Config = {
    layout_engine: data.config.layout_engine,
    layout_options: data.config.layout_options,
  };
  
  // layout_engineの検証
  if (config.layout_engine && !['elk', 'dagre'].includes(config.layout_engine)) {
    throw new CSDSemanticError(
      `Unsupported layout engine: ${config.layout_engine}. Supported engines: elk, dagre`
    );
  }
  
  return config;
}
```

### 2. スタイル解析実装 (`src/parser/style-parser.ts`)

```typescript
import { Style, Classes } from '../ast/types';

function parseStyle(styleData: any): Style {
  const style: Style = {};
  
  for (const [key, value] of Object.entries(styleData)) {
    style[key] = value as string | number;
  }
  
  return style;
}

function parseClasses(classesData: any): Classes | undefined {
  if (!classesData) {
    return undefined;
  }
  
  const classes: Classes = {};
  
  for (const [className, styleData] of Object.entries(classesData)) {
    classes[className] = parseStyle(styleData);
  }
  
  return classes;
}
```

### 3. エクスポート
- `src/parser/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.1.5, FR3.1.6, FR3.1.7
- 実装仕様書 セクション5.1.3（ノード・エッジ解析）
- テスト仕様書 セクション4.1.5（設定解析テスト）、セクション4.1.6（クラス定義解析テスト）、セクション4.1.7（インラインスタイル解析テスト）

## テストケース
- TC-PAR-022: `config.layout_engine: "elk"`が解析されること
- TC-PAR-023: `config.layout_engine: "dagre"`が解析されること
- TC-PAR-024: `config.layout_options`が正しく保持されること
- TC-PAR-025: 不明な`layout_engine`が指定された場合、エラーが発生すること
- TC-PAR-026: `classes`ブロックが解析されること
- TC-PAR-027: クラス名が正しく保持されること
- TC-PAR-028: クラスのスタイルプロパティが正しく解析されること
- TC-PAR-030: ノードの`style`ブロックが解析されること
- TC-PAR-031: エッジの`style`ブロックが解析されること
- TC-PAR-032: CSSプロパティが正しく保持されること

## 完了条件
- [x] 設定解析が実装されている
- [x] スタイル解析が実装されている
- [x] クラス定義解析が実装されている
- [x] インラインスタイル解析が実装されている
- [x] ユニットテストが実装されている
