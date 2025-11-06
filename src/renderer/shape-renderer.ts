/**
 * 形状レンダラー
 *
 * ノードの`shape`プロパティに基づいて、適切なSVG要素を生成します。
 */

import { LayoutedNode } from '../ast/types';

/**
 * 形状レンダラーインターフェース
 */
export interface ShapeRenderer {
  render(node: LayoutedNode): string; // SVG要素文字列
}

/**
 * 矩形レンダラー
 */
export class RectangleRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    return `<rect x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" />`;
  }
}

/**
 * 円形レンダラー
 */
export class CircleRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    const radius = Math.min(node.width, node.height) / 2;
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    return `<circle cx="${cx}" cy="${cy}" r="${radius}" />`;
  }
}

/**
 * 楕円レンダラー
 */
export class EllipseRenderer implements ShapeRenderer {
  render(node: LayoutedNode): string {
    const rx = node.width / 2;
    const ry = node.height / 2;
    const cx = node.x + rx;
    const cy = node.y + ry;
    return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" />`;
  }
}

/**
 * 円柱レンダラー
 */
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

/**
 * 人型レンダラー
 */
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

/**
 * 形状レンダラーファクトリー
 */
export class ShapeRendererFactory {
  private static renderers: Map<string, () => ShapeRenderer> = new Map([
    ['rectangle', () => new RectangleRenderer()],
    ['circle', () => new CircleRenderer()],
    ['ellipse', () => new EllipseRenderer()],
    ['cylinder', () => new CylinderRenderer()],
    ['person', () => new PersonRenderer()],
  ]);

  /**
   * 形状名に基づいて形状レンダラーを作成する
   *
   * @param shape - 形状名（省略時は'rectangle'）
   * @returns 形状レンダラーインスタンス
   */
  static create(shape?: string): ShapeRenderer {
    const shapeName = shape || 'rectangle'; // デフォルトは矩形
    const factory = this.renderers.get(shapeName);
    return factory ? factory() : new RectangleRenderer();
  }

  /**
   * カスタム形状レンダラーを登録する
   *
   * @param shape - 形状名
   * @param factory - 形状レンダラーファクトリー関数
   */
  static register(shape: string, factory: () => ShapeRenderer): void {
    this.renderers.set(shape, factory);
  }
}
