<｜tool▁sep｜>status: completed
priority: high
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [renderer, style]
depends_on: [task-renderer-01-svg-renderer, task-ast-01-type-definitions]
---

# タスク: スタイル適用実装

## 概要
CSDの`classes`で定義されたクラススタイルと、ノード/エッジのインライン`style`ブロックをSVG要素に適用するスタイル適用機能を実装する。優先順位（インライン > クラス > デフォルト）を考慮する。

## 要件
- FR3.4.2: CSDの`classes`で定義され、ノード/エッジに適用されたクラス名は、対応するSVG要素の`class`属性として付与される
- FR3.4.3: CSDの`style`ブロックで定義されたインライン・スタイルは、対応するSVG要素の`style`属性として直接埋め込まれる

## 実装内容

### 1. スタイル適用実装 (`src/renderer/style-applier.ts`)

```typescript
import { Node, Edge, Classes, Style } from '../ast/types';

export function applyStyles(
  element: Node | Edge,
  classes?: Classes
): { classAttr?: string; styleAttr?: string } {
  const result: { classAttr?: string; styleAttr?: string } = {};
  
  // クラス属性の適用
  if (element.class) {
    const classNames = Array.isArray(element.class) ? element.class : [element.class];
    result.classAttr = classNames.join(' ');
  }
  
  // スタイル属性の適用（インラインスタイル）
  if (element.style) {
    const styleParts: string[] = [];
    for (const [key, value] of Object.entries(element.style)) {
      const cssKey = camelToKebab(key);
      styleParts.push(`${cssKey}:${value}`);
    }
    result.styleAttr = styleParts.join(';');
  }
  
  return result;
}

export function mergeStyles(
  element: Node | Edge,
  classes?: Classes
): string {
  // 優先順位: インライン > クラス > デフォルト
  const styleParts: string[] = [];
  
  // クラススタイルの適用
  if (element.class && classes) {
    const classNames = Array.isArray(element.class) ? element.class : [element.class];
    for (const className of classNames) {
      const classStyle = classes[className];
      if (classStyle) {
        for (const [key, value] of Object.entries(classStyle)) {
          const cssKey = camelToKebab(key);
          styleParts.push(`${cssKey}:${value}`);
        }
      }
    }
  }
  
  // インラインスタイルの適用（最高優先）
  if (element.style) {
    for (const [key, value] of Object.entries(element.style)) {
      const cssKey = camelToKebab(key);
      styleParts.push(`${cssKey}:${value}`);
    }
  }
  
  return styleParts.join(';');
}

function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
}

export function applyClassAttribute(element: Node | Edge): string | undefined {
  if (!element.class) return undefined;
  const classNames = Array.isArray(element.class) ? element.class : [element.class];
  return classNames.join(' ');
}

export function applyStyleAttribute(element: Node | Edge): string | undefined {
  if (!element.style) return undefined;
  const styleParts: string[] = [];
  for (const [key, value] of Object.entries(element.style)) {
    const cssKey = camelToKebab(key);
    styleParts.push(`${cssKey}:${value}`);
  }
  return styleParts.join(';');
}
```

### 2. SVGレンダラーへの統合
- `src/renderer/svg-renderer.ts`でスタイル適用機能を使用

### 3. エクスポート
- `src/renderer/index.ts`で関数をエクスポート

## 関連要件
- 要件定義書 FR3.4.2, FR3.4.3
- 実装仕様書 セクション5.3.3（スタイル適用）
- テスト仕様書 セクション4.4.2（クラススタイリングテスト）、セクション4.4.3（インラインスタイリングテスト）

## テストケース
- TC-REN-006: ノードに適用されたクラス名がSVGの`class`属性に反映されること
- TC-REN-007: エッジに適用されたクラス名がSVGの`class`属性に反映されること
- TC-REN-008: 複数のクラスが正しく適用されること
- TC-REN-009: 外部CSSでスタイルが上書き可能であること
- TC-REN-010: ノードの`style`ブロックがSVGの`style`属性に反映されること
- TC-REN-011: エッジの`style`ブロックがSVGの`style`属性に反映されること
- TC-REN-012: インラインスタイルがクラススタイルより優先されること

## 完了条件
- [x] スタイル適用機能が実装されている
- [x] クラス属性の適用が実装されている
- [x] インラインスタイル属性の適用が実装されている
- [x] 優先順位が正しく実装されている
- [x] SVGレンダラーに統合されている
- [x] ユニットテストが実装されている
