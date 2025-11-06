---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [layout, elk]
depends_on: [task-layout-01-adapter-interface, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: ELKアダプタ実装

## 概要
ELKレイアウトエンジン用のアダプタを実装する。ASTをELKが要求するJSON形式（`ElkNode`構造）に変換し、レイアウト計算を実行して、座標情報付きグラフデータを取得する。

## 要件
- FR3.3.1: `config.layout_engine`が "elk" の場合、アダプタはCSD-ASTをELKが要求するJSON形式（`ElkNode`構造）に変換する
- FR3.3.3: `config.layout_options`がELKオプションに適用される

## 実装内容

### 1. ELKアダプタ実装 (`src/layout/elk-adapter.ts`)

```typescript
import ELK from 'elkjs';
import { ILayoutAdapter } from './adapter-interface';
import { Document, LayoutedGraph, LayoutedNode, LayoutedEdge, Config } from '../ast/types';
import { CSDLayoutError } from '../errors';

export class ElkAdapter implements ILayoutAdapter {
  private elk: ELK;

  constructor() {
    this.elk = new ELK();
  }

  async convert(ast: Document): Promise<any> {
    // ASTをElkNode構造に変換
    const elkGraph = this.convertToElkGraph(ast);
    return elkGraph;
  }

  async layout(input: any, options?: Record<string, any>): Promise<LayoutedGraph> {
    try {
      const layouted = await this.elk.layout(input, { layoutOptions: options });
      return this.convertFromElkGraph(layouted, input);
    } catch (error) {
      throw new CSDLayoutError(
        `ELK layout error: ${error.message}`,
        undefined,
        'elk'
      );
    }
  }

  async process(ast: Document, config?: Config): Promise<LayoutedGraph> {
    const elkGraph = await this.convert(ast);
    const layoutOptions = this.extractLayoutOptions(config, 'elk');
    return await this.layout(elkGraph, layoutOptions);
  }

  private convertToElkGraph(ast: Document): any {
    // ノードをElkNodeに変換
    const children = Object.values(ast.nodes).map(node => this.convertNode(node));
    
    // エッジをElkEdgeに変換
    const edges = ast.edges.map(edge => this.convertEdge(edge));
    
    return {
      id: 'root',
      children,
      edges,
    };
  }

  private convertNode(node: any): any {
    const elkNode: any = {
      id: node.id,
      labels: [{ text: typeof node.label === 'string' ? node.label : node.label.content }],
      width: 100, // デフォルト幅
      height: 50, // デフォルト高さ
    };
    
    // ネストノードの処理
    if (node.nodes && node.nodes.length > 0) {
      elkNode.children = node.nodes.map((n: any) => this.convertNode(n));
    }
    
    return elkNode;
  }

  private convertEdge(edge: any): any {
    return {
      id: edge.id || `${edge.from}-${edge.to}`,
      sources: [edge.from],
      targets: [edge.to],
      labels: edge.label ? [{ text: typeof edge.label === 'string' ? edge.label : edge.label.content }] : [],
    };
  }

  private convertFromElkGraph(elkGraph: any, originalAst: Document): LayoutedGraph {
    // ElkNodeからLayoutedGraphに変換
    const nodes: LayoutedNode[] = [];
    const edges: LayoutedEdge[] = [];
    
    this.extractNodes(elkGraph, originalAst, nodes);
    this.extractEdges(elkGraph, originalAst, edges);
    
    return {
      nodes,
      edges,
      width: elkGraph.width || 800,
      height: elkGraph.height || 600,
    };
  }

  private extractNodes(elkNode: any, originalAst: Document, result: LayoutedNode[]): void {
    if (elkNode.children) {
      for (const child of elkNode.children) {
        const originalNode = this.findNodeById(child.id, originalAst);
        if (originalNode) {
          result.push({
            id: child.id,
            x: child.x || 0,
            y: child.y || 0,
            width: child.width || 100,
            height: child.height || 50,
            node: originalNode,
          });
        }
        // 再帰的に処理
        this.extractNodes(child, originalAst, result);
      }
    }
  }

  private extractEdges(elkGraph: any, originalAst: Document, result: LayoutedEdge[]): void {
    if (elkGraph.edges) {
      for (const elkEdge of elkGraph.edges) {
        const originalEdge = originalAst.edges.find(e => 
          e.from === elkEdge.sources[0] && e.to === elkEdge.targets[0]
        );
        if (originalEdge) {
          result.push({
            id: elkEdge.id,
            from: elkEdge.sources[0],
            to: elkEdge.targets[0],
            points: elkEdge.sections?.flatMap((s: any) => s.bendPoints || []),
            edge: originalEdge,
          });
        }
      }
    }
  }

  private findNodeById(id: string, ast: Document): any {
    return ast.nodes[id] || this.findNestedNode(id, Object.values(ast.nodes));
  }

  private findNestedNode(id: string, nodes: any[]): any {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.nodes) {
        const found = this.findNestedNode(id, node.nodes);
        if (found) return found;
      }
    }
    return null;
  }

  private extractLayoutOptions(config: Config | undefined, engine: string): Record<string, any> {
    if (!config?.layout_options) return {};
    
    // 'elk.' プレフィックスを削除
    const options: Record<string, any> = {};
    for (const [key, value] of Object.entries(config.layout_options)) {
      if (key.startsWith(`${engine}.`)) {
        options[key.substring(engine.length + 1)] = value;
      } else if (!key.includes('.')) {
        options[key] = value;
      }
    }
    return options;
  }
}
```

### 2. エクスポート
- `src/layout/index.ts`でクラスをエクスポート

## 関連要件
- 要件定義書 FR3.3.1, FR3.3.3
- 実装仕様書 セクション5.2.2（ELKアダプタ実装）
- テスト仕様書 セクション4.3.1（ELKアダプタテスト）

## テストケース
- TC-LAY-001: ASTがELKのJSON形式に正しく変換されること
- TC-LAY-002: ノードが`ElkNode`構造に変換されること
- TC-LAY-003: エッジが`ElkEdge`構造に変換されること
- TC-LAY-004: 階層構造が`ElkNode.children`で表現されること
- TC-LAY-005: レイアウト計算が実行され、座標情報が取得できること
- TC-LAY-006: `config.layout_options`がELKオプションに適用されること

## 完了条件
- [x] ELKアダプタが実装されている
- [x] ASTからELK形式への変換が実装されている
- [x] ELK形式からLayoutedGraphへの変換が実装されている
- [x] レイアウトオプションの適用が実装されている
- [x] ユニットテストが実装されている
