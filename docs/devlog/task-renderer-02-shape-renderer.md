---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [renderer, shapes]
depends_on: [task-renderer-01-svg-renderer, task-ast-01-type-definitions]
---

# タスク: 形状レンダラー実装

## 概要
ノードの`shape`プロパティに基づいて、適切なSVG要素（`<rect>`, `<path>`, `<circle>`, `<ellipse>`等）を生成する形状レンダラーを実装する。

## 要件
- FR3.4.4: `shape`プロパティ（`rectangle`, `cylinder`, `person`等）に基づき、適切なSVG要素を生成する

## 実装内容

### 1. 形状レンダラー実装 (`src/renderer/shape-renderer.ts`)

```typescript
import { LayoutedNode } from '../ast/types';

export interface ShapeRenderer {
  render(node: LayoutedNode): string; // SVG要素文字列
}

export class RectangleRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    return `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" />`;
  }
}

export class CircleRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    const radius = Math.min(node.width, node.height) / 2;
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    return `<circle cx="${cx}" cy="${cy}" r="${radius}" />`;
  }
}

export class EllipseRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    const rx = node.width / 2;
    const ry = node.height / 2;
    const cx = node.x + rx;
    const cy = node.y + ry;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" />`;
  }
}

export class CylinderRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    // 円柱形状: 上部の楕円 + 矩形 + 下部の楕円
    const rx = node.width / 2;
    const ry = node.height * 0.1; // 上部の楕円の高さ
    const cx = node.x + rx;
    const topCy = node.y + ry;
    const bottomCy = node.y + node.height - ry;
    
    const path = [
      `M ${node.x} ${topCy}`, // 左上
      `A ${rx} ${ry} 0 0 1 ${node.x + node.width} ${topCy}`, // 上部の楕円
      `L ${node.x + node.width} ${bottomCy}`, // 右側の線
      `A ${rx} ${ry} 0 0 1 ${node.x} ${bottomCy}`, // 下部の楕円
      `Z`, // 閉じる
    ].join(' ');
    
    return `<path d="${path}" />`;
  }
}

export class PersonRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    // 人型アイコン（簡易版）
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    const headRadius = Math.min(node.width, node.height) * 0.2;
    const bodyHeight = node.height * 0.4;
    
    const path = [
      `M ${cx} ${node.y + headRadius}`, // 頭の上部
      `A ${headRadius} ${headRadius} 0 0 1 ${cx} ${node.y + headRadius * 2}`, // 頭
      `L ${cx} ${cy}`, // 胴体
      `M ${cx - node.width * 0.2} ${cy + bodyHeight / 2}`, // 左腕
      `L ${cx + node.width * 0.2} ${cy + bodyHeight / 2}`, // 右腕
      `M ${cx} ${cy + bodyHeight}`, // 左足
      `L ${cx - node.width * 0.15} ${node.y + node.height}`,
      `M ${cx} ${cy + bodyHeight}`, // 右足
      `L ${cx + node.width * 0.15} ${node.y + node.height}`,
    ].join(' ');
    
    return `<path d="${path}" />`;
  }
}

export class ShapeRendererFactory {
  private static renderers: Map<string, () => ShapeRenderer> = new Map([
    ['rectangle', () => new RectangleRenderer()],
    ['circle', () => new CircleRenderer()],
    ['ellipse', () => new EllipseRenderer()],
    ['cylinder', () => new CylinderRenderer()],
    ['person', () => new PersonRenderer()],
  ]);

  static create(shape?: string): ShapeRenderer {
    const shapeName = shape || 'rectangle'; // デフォルトは矩形
    const factory = this.renderers.get(shapeName);
    return factory ? factory() : new RectangleRenderer();
  }

  static register(shape: string, factory: () => ShapeRenderer): void {
    this.renderers.set(shape, factory);
  }
}
```

### 2. SVGレンダラーへの統合
- `src/renderer/svg-renderer.ts`で形状レンダラーを使用

### 3. エクスポート
- `src/renderer/index.ts`でクラスと関数をエクスポート

## 関連要件
- 要件定義書 FR3.4.4
- 実装仕様書 セクション5.3.2（形状レンダリング）
- テスト仕様書 セクション4.4.4（形状レンダリングテスト）

## テストケース
- TC-REN-013: `shape: rectangle`が`<rect>`要素としてレンダリングされること
- TC-REN-014: `shape: cylinder`が`<path>`要素としてレンダリングされること
- TC-REN-015: `shape: person`が`<path>`要素としてレンダリングされること
- TC-REN-016: `shape: circle`が`<circle>`要素としてレンダリングされること
- TC-REN-017: `shape: ellipse`が`<ellipse>`要素としてレンダリングされること
- TC-REN-018: 形状が指定されていない場合、デフォルト形状が使用されること

## 完了条件
- [x] すべての形状レンダラーが実装されている
- [x] 形状レンダラーファクトリーが実装されている
- [x] SVGレンダラーに統合されている
- [x] ユニットテストが実装されている
