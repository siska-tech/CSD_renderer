---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [layout, dagre]
depends_on: [task-layout-01-adapter-interface, task-ast-01-type-definitions, task-errors-01-error-classes]
---

# タスク: Dagreアダプタ実装

## 概要
Dagreレイアウトエンジン用のアダプタを実装する。ASTを`dagre.graphlib.Graph`オブジェクトに変換し、レイアウト計算を実行して、座標情報付きグラフデータを取得する。

## 要件
- FR3.3.2: `config.layout_engine`が "dagre" の場合、アダプタは`dagre.graphlib.Graph`オブジェクトを構築し、`g.setNode()`および`g.setEdge()`を使用してグラフを定義する
- FR3.3.3: `config.layout_options`がDagreオプションに適用される

## 実装内容

### 1. Dagreアダプタ実装 (`src/layout/dagre-adapter.ts`)

```typescript
import * as dagre from 'dagre';
import { ILayoutAdapter } from './adapter-interface';
import { Document, LayoutedGraph, LayoutedNode, LayoutedEdge, Config } from '../ast/types';
import { CSDLayoutError } from '../errors';

export class DagreAdapter implements ILayoutAdapter {
  async convert(ast: Document): Promise<dagre.graphlib.Graph> {
    const graph = new dagre.graphlib.Graph();
    
    // グラフ設定
    graph.setDefaultEdgeLabel(() => ({}));
    graph.setGraph({});
    
    // ノードを追加
    this.addNodes(graph, ast.nodes);
    
    // エッジを追加
    this.addEdges(graph, ast.edges);
    
    return graph;
  }

  async layout(input: dagre.graphlib.Graph, options?: Record<string, any>): Promise<LayoutedGraph> {
    try {
      // Dagreオプションの適用
      if (options) {
        input.setGraph(options);
      }
      
      // レイアウト計算
      dagre.layout(input);
      
      return this.convertFromDagreGraph(input, input);
    } catch (error) {
      throw new CSDLayoutError(
        `Dagre layout error: ${error.message}`,
        undefined,
        'dagre'
      );
    }
  }

  async process(ast: Document, config?: Config): Promise<LayoutedGraph> {
    const graph = await this.convert(ast);
    const layoutOptions = this.extractLayoutOptions(config, 'dagre');
    return await this.layout(graph, layoutOptions);
  }

  private addNodes(graph: dagre.graphlib.Graph, nodes: Record<string, any>): void {
    for (const [id, node] of Object.entries(nodes)) {
      const label = typeof node.label === 'string' ? node.label : node.label.content;
      graph.setNode(id, {
        label,
        width: 100, // デフォルト幅
        height: 50, // デフォルト高さ
      });
      
      // ネストノードの処理（Dagreは階層構造を直接サポートしないため、フラット化）
      if (node.nodes && node.nodes.length > 0) {
        this.addNestedNodes(graph, node.nodes);
      }
    }
  }

  private addNestedNodes(graph: dagre.graphlib.Graph, nodes: any[]): void {
    for (const node of nodes) {
      const label = typeof node.label === 'string' ? node.label : node.label.content;
      graph.setNode(node.id, {
        label,
        width: 100,
        height: 50,
      });
      
      if (node.nodes && node.nodes.length > 0) {
        this.addNestedNodes(graph, node.nodes);
      }
    }
  }

  private addEdges(graph: dagre.graphlib.Graph, edges: any[]): void {
    for (const edge of edges) {
      const label = edge.label 
        ? (typeof edge.label === 'string' ? edge.label : edge.label.content)
        : undefined;
      graph.setEdge(edge.from, edge.to, {
        label,
      });
    }
  }

  private convertFromDagreGraph(
    dagreGraph: dagre.graphlib.Graph,
    originalAst: Document
  ): LayoutedGraph {
    const nodes: LayoutedNode[] = [];
    const edges: LayoutedEdge[] = [];
    
    // ノードの変換
    dagreGraph.nodes().forEach((nodeId) => {
      const dagreNode = dagreGraph.node(nodeId);
      const originalNode = this.findNodeById(nodeId, originalAst);
      
      if (originalNode && dagreNode) {
        nodes.push({
          id: nodeId,
          x: dagreNode.x || 0,
          y: dagreNode.y || 0,
          width: dagreNode.width || 100,
          height: dagreNode.height || 50,
          node: originalNode,
        });
      }
    });
    
    // エッジの変換
    dagreGraph.edges().forEach((edge) => {
      const dagreEdge = dagreGraph.edge(edge);
      const originalEdge = originalAst.edges.find(e => 
        e.from === edge.v && e.to === edge.w
      );
      
      if (originalEdge && dagreEdge) {
        edges.push({
          id: `${edge.v}-${edge.w}`,
          from: edge.v,
          to: edge.w,
          points: dagreEdge.points,
          edge: originalEdge,
        });
      }
    });
    
    // グラフ全体のサイズ計算
    const graphWidth = Math.max(...nodes.map(n => n.x + n.width), 800);
    const graphHeight = Math.max(...nodes.map(n => n.y + n.height), 600);
    
    return {
      nodes,
      edges,
      width: graphWidth,
      height: graphHeight,
    };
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
    
    // 'dagre.' プレフィックスを削除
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
- 要件定義書 FR3.3.2, FR3.3.3
- 実装仕様書 セクション5.2.3（Dagreアダプタ実装）
- テスト仕様書 セクション4.3.2（Dagreアダプタテスト）

## テストケース
- TC-LAY-007: ASTが`dagre.graphlib.Graph`に正しく変換されること
- TC-LAY-008: `g.setNode()`でノードが追加されること
- TC-LAY-009: `g.setEdge()`でエッジが追加されること
- TC-LAY-010: レイアウト計算が実行され、座標情報が取得できること

## 完了条件
- [x] Dagreアダプタが実装されている
- [x] ASTからDagre形式への変換が実装されている
- [x] Dagre形式からLayoutedGraphへの変換が実装されている
- [x] レイアウトオプションの適用が実装されている
- [x] ユニットテストが実装されている
