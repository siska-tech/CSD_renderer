---
status: completed
priority: medium
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [test, integration]
depends_on: [task-api-01-public-api, task-cli-01-cli-implementation]
---

# タスク: エンドツーエンドテスト実装

## 概要
CSDレンダラー・ライブラリ全体のエンドツーエンドテストを実装する。パーサーからレンダラーまでの完全なパイプラインが正しく動作することを確認する。

## 要件
- エンドツーエンドテストにより、CSD文字列からSVG/PNGへの変換が正しく動作することを確認する
- Public APIとCLIの統合テストを含む
- 様々なCSDファイルのパターンに対するテストを実装する

## 実装内容

### 1. エンドツーエンドテスト実装 (`src/e2e/index.test.ts`)

```typescript
/**
 * エンドツーエンドテスト
 *
 * CSD文字列からSVG/PNGへの変換の完全なパイプラインをテストする
 */

import { describe, it, expect } from 'vitest';
import { render, renderToPNG, parse } from '../api';

describe('End-to-End Tests', () => {
  const basicCSD = `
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

  // Public API: render関数のテスト
  describe('render function', () => {
    it('should render basic flowchart to SVG', async () => {
      const svg = await render(basicCSD);
      expect(svg).toBeDefined();
      expect(typeof svg).toBe('string');
      expect(svg).toContain('<svg');
      expect(svg).toContain('Start');
      expect(svg).toContain('Process');
      expect(svg).toContain('End');
    });

    it('should render with custom layout engine', async () => {
      const svg = await render(basicCSD, { layoutEngine: 'dagre' });
      expect(svg).toBeDefined();
      expect(svg).toContain('<svg');
    });

    it('should handle markdown labels', async () => {
      const csdWithMarkdown = `
diagram: flowchart
nodes:
  node1:
    label: |md
      **Bold** text
      - Item 1
      - Item 2
edges: []
`;
      const svg = await render(csdWithMarkdown);
      expect(svg).toContain('<foreignObject');
      expect(svg).toContain('<strong>Bold</strong>');
    });

    it('should handle styles and classes', async () => {
      const csdWithStyles = `
diagram: flowchart
nodes:
  node1:
    label: Node 1
    class: highlight
    style:
      fill: red
classes:
  highlight:
    stroke: blue
    stroke-width: 2
edges: []
`;
      const svg = await render(csdWithStyles);
      expect(svg).toContain('class="node highlight"');
      expect(svg).toContain('fill: red');
      expect(svg).toContain('stroke: blue');
    });
  });

  // Public API: parse関数のテスト
  describe('parse function', () => {
    it('should parse basic CSD string', () => {
      const document = parse(basicCSD);
      expect(document).toBeDefined();
      expect(document.diagram).toBe('flowchart');
      expect(document.nodes).toBeDefined();
      expect(document.edges).toBeDefined();
    });

    it('should throw error for invalid CSD', () => {
      expect(() => {
        parse('invalid: yaml');
      }).toThrow();
    });
  });

  // 複雑なCSDファイルのテスト
  describe('complex CSD files', () => {
    it('should handle nested nodes', async () => {
      const csdWithNested = `
diagram: flowchart
nodes:
  container:
    label: Container
    nodes:
      inner1:
        label: Inner 1
      inner2:
        label: Inner 2
edges: []
`;
      const svg = await render(csdWithNested);
      expect(svg).toBeDefined();
      expect(svg).toContain('<svg');
    });

    it('should handle multiple edges', async () => {
      const csdWithMultipleEdges = `
diagram: flowchart
nodes:
  a:
    label: A
  b:
    label: B
  c:
    label: C
edges:
  - from: a
    to: b
    label: Edge 1
  - from: b
    to: c
    label: Edge 2
`;
      const svg = await render(csdWithMultipleEdges);
      expect(svg).toContain('Edge 1');
      expect(svg).toContain('Edge 2');
    });
  });
});
```

### 2. CLI統合テスト (`src/cli/cli.test.ts`)

```typescript
/**
 * CLI統合テスト
 */

import { describe, it, expect } from 'vitest';
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync, existsSync } from 'fs';
import { resolve } from 'path';

describe('CLI Integration Tests', () => {
  const testCSD = `
diagram: flowchart
nodes:
  start:
    label: Start
edges: []
`;

  it('should render SVG file via CLI', () => {
    const inputFile = resolve(__dirname, '../test-input.csd');
    const outputFile = resolve(__dirname, '../test-output.svg');

    try {
      writeFileSync(inputFile, testCSD);
      execSync(`node dist/cli/index.js ${inputFile} -o ${outputFile}`, {
        cwd: resolve(__dirname, '../../'),
      });

      expect(existsSync(outputFile)).toBe(true);
    } finally {
      if (existsSync(inputFile)) unlinkSync(inputFile);
      if (existsSync(outputFile)) unlinkSync(outputFile);
    }
  });
});
```

## 関連要件
- テスト仕様書 セクション4.5（Public API機能テスト）
- テスト仕様書 セクション4.6（CLI機能テスト）

## テストケース
- E2E-001: 基本的なフローチャートが正しくレンダリングされること
- E2E-002: Markdownラベルが正しくレンダリングされること
- E2E-003: スタイルとクラスが正しく適用されること
- E2E-004: ネストノードが正しくレンダリングされること
- E2E-005: 複数のエッジが正しくレンダリングされること
- E2E-006: CLI経由でSVGファイルが生成されること
- E2E-007: CLI経由でPNGファイルが生成されること（実装後）

## 完了条件
- [x] Public APIのエンドツーエンドテストが実装されている
- [x] CLIの統合テストが実装されている
- [x] 様々なCSDパターンに対するテストが実装されている
- [x] すべてのテストがパスする





