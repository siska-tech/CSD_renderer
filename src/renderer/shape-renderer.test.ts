/**
 * 形状レンダラーのテスト
 */

import { describe, it, expect } from 'vitest';
import {
  RectangleRenderer,
  CircleRenderer,
  EllipseRenderer,
  CylinderRenderer,
  PersonRenderer,
  ShapeRendererFactory,
  ShapeRenderer,
} from './shape-renderer';
import { LayoutedNode, Node } from '../ast/types';

describe('ShapeRenderer', () => {
  const createLayoutedNode = (
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    shape?: string
  ): LayoutedNode => {
    const node: Node = {
      id,
      label: 'Test Node',
      ...(shape && { shape }),
    };
    return {
      id,
      x,
      y,
      width,
      height,
      node,
    };
  };

  describe('RectangleRenderer', () => {
    // TC-REN-013: `shape: rectangle`が`<rect>`要素としてレンダリングされること
    it('should render rectangle shape as <rect> element', () => {
      const renderer = new RectangleRenderer();
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'rectangle');

      const result = renderer.render(node);

      expect(result).toContain('<rect');
      expect(result).toContain('x="10"');
      expect(result).toContain('y="20"');
      expect(result).toContain('width="100"');
      expect(result).toContain('height="50"');
    });
  });

  describe('CircleRenderer', () => {
    // TC-REN-016: `shape: circle`が`<circle>`要素としてレンダリングされること
    it('should render circle shape as <circle> element', () => {
      const renderer = new CircleRenderer();
      const node = createLayoutedNode('node1', 10, 20, 100, 100, 'circle');

      const result = renderer.render(node);

      expect(result).toContain('<circle');
      expect(result).toContain('cx="60"'); // x + width / 2
      expect(result).toContain('cy="70"'); // y + height / 2
      expect(result).toContain('r="50"'); // Math.min(100, 100) / 2
    });

    it('should use minimum dimension for radius', () => {
      const renderer = new CircleRenderer();
      const node = createLayoutedNode('node1', 0, 0, 100, 50, 'circle');

      const result = renderer.render(node);

      expect(result).toContain('r="25"'); // Math.min(100, 50) / 2
    });
  });

  describe('EllipseRenderer', () => {
    // TC-REN-017: `shape: ellipse`が`<ellipse>`要素としてレンダリングされること
    it('should render ellipse shape as <ellipse> element', () => {
      const renderer = new EllipseRenderer();
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'ellipse');

      const result = renderer.render(node);

      expect(result).toContain('<ellipse');
      expect(result).toContain('cx="60"'); // x + width / 2
      expect(result).toContain('cy="45"'); // y + height / 2
      expect(result).toContain('rx="50"'); // width / 2
      expect(result).toContain('ry="25"'); // height / 2
    });
  });

  describe('CylinderRenderer', () => {
    // TC-REN-014: `shape: cylinder`が`<path>`要素としてレンダリングされること
    it('should render cylinder shape as <path> element', () => {
      const renderer = new CylinderRenderer();
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'cylinder');

      const result = renderer.render(node);

      expect(result).toContain('<path');
      expect(result).toContain('d="');
      // パスデータに円柱の特徴的な要素が含まれていることを確認
      expect(result).toMatch(/M \d+ \d+/); // MoveTo
      expect(result).toMatch(/A \d+ \d+/); // Arc
      expect(result).toMatch(/L \d+ \d+/); // LineTo
      expect(result).toContain('Z'); // ClosePath
    });

    it('should generate correct path for cylinder', () => {
      const renderer = new CylinderRenderer();
      const node = createLayoutedNode('node1', 0, 0, 100, 100, 'cylinder');

      const result = renderer.render(node);

      // 上部の楕円の中心Y座標を確認（ry = height * 0.1 = 10）
      expect(result).toContain('M 0 10'); // 左上
      expect(result).toContain('A 50 10'); // 上部の楕円（rx=50, ry=10）
      expect(result).toContain('L 100 90'); // 右側の線（bottomCy = 100 - 10 = 90）
      expect(result).toContain('A 50 10'); // 下部の楕円
    });
  });

  describe('PersonRenderer', () => {
    // TC-REN-015: `shape: person`が`<path>`要素としてレンダリングされること
    it('should render person shape as <path> element', () => {
      const renderer = new PersonRenderer();
      const node = createLayoutedNode('node1', 10, 20, 100, 100, 'person');

      const result = renderer.render(node);

      expect(result).toContain('<path');
      expect(result).toContain('d="');
      // パスデータに人型の特徴的な要素が含まれていることを確認
      expect(result).toMatch(/M \d+ \d+/); // MoveTo
      expect(result).toMatch(/A \d+ \d+/); // Arc (頭)
      expect(result).toMatch(/L \d+ \d+/); // LineTo (胴体、腕、足)
    });
  });

  describe('ShapeRendererFactory', () => {
    // TC-REN-018: 形状が指定されていない場合、デフォルト形状が使用されること
    it('should return RectangleRenderer for undefined shape', () => {
      const renderer = ShapeRendererFactory.create(undefined);
      const node = createLayoutedNode('node1', 10, 20, 100, 50);

      const result = renderer.render(node);

      expect(result).toContain('<rect');
    });

    it('should return RectangleRenderer for empty string', () => {
      const renderer = ShapeRendererFactory.create('');
      const node = createLayoutedNode('node1', 10, 20, 100, 50);

      const result = renderer.render(node);

      expect(result).toContain('<rect');
    });

    it('should return RectangleRenderer for rectangle shape', () => {
      const renderer = ShapeRendererFactory.create('rectangle');
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'rectangle');

      const result = renderer.render(node);

      expect(result).toContain('<rect');
    });

    it('should return CircleRenderer for circle shape', () => {
      const renderer = ShapeRendererFactory.create('circle');
      const node = createLayoutedNode('node1', 10, 20, 100, 100, 'circle');

      const result = renderer.render(node);

      expect(result).toContain('<circle');
    });

    it('should return EllipseRenderer for ellipse shape', () => {
      const renderer = ShapeRendererFactory.create('ellipse');
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'ellipse');

      const result = renderer.render(node);

      expect(result).toContain('<ellipse');
    });

    it('should return CylinderRenderer for cylinder shape', () => {
      const renderer = ShapeRendererFactory.create('cylinder');
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'cylinder');

      const result = renderer.render(node);

      expect(result).toContain('<path');
    });

    it('should return PersonRenderer for person shape', () => {
      const renderer = ShapeRendererFactory.create('person');
      const node = createLayoutedNode('node1', 10, 20, 100, 100, 'person');

      const result = renderer.render(node);

      expect(result).toContain('<path');
    });

    it('should return RectangleRenderer for unknown shape', () => {
      const renderer = ShapeRendererFactory.create('unknown-shape');
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'unknown-shape');

      const result = renderer.render(node);

      expect(result).toContain('<rect');
    });

    it('should allow registering custom shape renderer', () => {
      class CustomRenderer implements ShapeRenderer {
        render(node: LayoutedNode): string {
          return `<custom x="${node.x}" y="${node.y}" />`;
        }
      }

      ShapeRendererFactory.register('custom', () => new CustomRenderer());
      const renderer = ShapeRendererFactory.create('custom');
      const node = createLayoutedNode('node1', 10, 20, 100, 50, 'custom');

      const result = renderer.render(node);

      expect(result).toContain('<custom');
      expect(result).toContain('x="10"');
      expect(result).toContain('y="20"');
    });
  });
});
