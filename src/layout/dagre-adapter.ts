/**
 * Dagreアダプタ実装
 *
 * Dagreレイアウトエンジン用のアダプタを実装します。
 * ASTを`dagre.graphlib.Graph`オブジェクトに変換し、
 * レイアウト計算を実行して、座標情報付きグラフデータを取得します。
 */

import * as dagre from 'dagre';
import { ILayoutAdapter } from './adapter-interface';
import {
  Document,
  LayoutedGraph,
  LayoutedNode,
  LayoutedEdge,
  Config,
  Node,
  Edge,
} from '../ast/types';
import { CSDLayoutError } from '../errors';

/**
 * Dagreアダプタ
 *
 * Dagreレイアウトエンジンを使用してグラフのレイアウトを計算します。
 */
export class DagreAdapter implements ILayoutAdapter {
  /**
   * ASTをDagreの入力形式に変換
   *
   * @param ast - CSDドキュメントのAST
   * @returns Dagreの入力形式（dagre.graphlib.Graph）
   */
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

  /**
   * レイアウト計算を実行
   *
   * @param input - Dagreの入力形式のデータ
   * @param options - Dagre固有のレイアウトオプション
   * @returns レイアウト済みグラフ
   */
  async layout(input: dagre.graphlib.Graph, options?: Record<string, any>): Promise<LayoutedGraph> {
    try {
      // Dagreオプションの適用
      if (options) {
        input.setGraph(options);
      }

      // レイアウト計算
      dagre.layout(input);

      return this.convertFromDagreGraphWithoutAST(input, input);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new CSDLayoutError(`Dagre layout error: ${errorMessage}`, undefined, 'dagre');
    }
  }

  /**
   * ASTからレイアウト済みグラフを生成（convert + layout）
   *
   * @param ast - CSDドキュメントのAST
   * @param config - 設定オブジェクト（layout_optionsを含む）
   * @returns レイアウト済みグラフ
   */
  async process(ast: Document, config?: Config): Promise<LayoutedGraph> {
    const graph = await this.convert(ast);
    const layoutOptions = this.extractLayoutOptions(config, 'dagre');

    // Dagreオプションの適用
    if (layoutOptions) {
      graph.setGraph(layoutOptions);
    }

    // レイアウト計算
    dagre.layout(graph);

    return this.convertFromDagreGraph(graph, ast);
  }

  /**
   * ASTのノードをDagreグラフに追加
   *
   * @param graph - Dagreグラフ
   * @param nodes - CSDノードのレコード
   */
  private addNodes(graph: dagre.graphlib.Graph, nodes: Record<string, Node>): void {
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

  /**
   * ネストされたノードをDagreグラフに追加
   *
   * @param graph - Dagreグラフ
   * @param nodes - ネストされたCSDノードの配列
   */
  private addNestedNodes(graph: dagre.graphlib.Graph, nodes: Node[]): void {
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

  /**
   * ASTのエッジをDagreグラフに追加
   *
   * @param graph - Dagreグラフ
   * @param edges - CSDエッジの配列
   */
  private addEdges(graph: dagre.graphlib.Graph, edges: Edge[]): void {
    for (const edge of edges) {
      const label = edge.label
        ? typeof edge.label === 'string'
          ? edge.label
          : edge.label.content
        : undefined;
      graph.setEdge(edge.from, edge.to, {
        label,
      });
    }
  }

  /**
   * Dagreグラフ構造からLayoutedGraphに変換
   *
   * @param dagreGraph - Dagreレイアウト済みグラフ
   * @param originalAst - 元のCSDドキュメントAST
   * @returns レイアウト済みグラフ
   */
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
      const originalEdge = originalAst.edges.find((e) => e.from === edge.v && e.to === edge.w);

      if (originalEdge && dagreEdge) {
        // Dagreのエッジパスからポイントを抽出
        const points: Array<{ x: number; y: number }> = [];
        if (dagreEdge.points && Array.isArray(dagreEdge.points)) {
          for (const point of dagreEdge.points) {
            points.push({ x: point.x, y: point.y });
          }
        }

        edges.push({
          id: originalEdge.id || `${edge.v}-${edge.w}`,
          from: edge.v,
          to: edge.w,
          points: points.length > 0 ? points : undefined,
          edge: originalEdge,
        });
      }
    });

    // グラフ全体のサイズ計算
    const graphWidth = Math.max(...nodes.map((n) => n.x + n.width), 800);
    const graphHeight = Math.max(...nodes.map((n) => n.y + n.height), 600);

    return {
      nodes,
      edges,
      width: graphWidth,
      height: graphHeight,
    };
  }

  /**
   * Dagreグラフ構造からLayoutedGraphに変換（ASTなし版）
   * layoutメソッド用。元のDagreグラフから情報を復元します。
   *
   * @param dagreGraph - Dagreレイアウト済みグラフ
   * @param originalDagreGraph - 元のDagreグラフ
   * @returns レイアウト済みグラフ
   */
  private convertFromDagreGraphWithoutAST(
    dagreGraph: dagre.graphlib.Graph,
    originalDagreGraph: dagre.graphlib.Graph
  ): LayoutedGraph {
    const nodes: LayoutedNode[] = [];
    const edges: LayoutedEdge[] = [];

    // ノードの変換
    dagreGraph.nodes().forEach((nodeId) => {
      const dagreNode = dagreGraph.node(nodeId);
      if (dagreNode) {
        // Dagreノードから簡易的なCSDノードを復元
        const csdNode: Node = {
          id: nodeId,
          label: dagreNode.label || '',
        };
        nodes.push({
          id: nodeId,
          x: dagreNode.x || 0,
          y: dagreNode.y || 0,
          width: dagreNode.width || 100,
          height: dagreNode.height || 50,
          node: csdNode,
        });
      }
    });

    // エッジの変換
    dagreGraph.edges().forEach((edge) => {
      const dagreEdge = dagreGraph.edge(edge);
      if (dagreEdge) {
        // Dagreエッジから簡易的なCSDエッジを復元
        const csdEdge: Edge = {
          id: `${edge.v}-${edge.w}`,
          from: edge.v,
          to: edge.w,
          label: dagreEdge.label ? String(dagreEdge.label) : undefined,
        };

        // Dagreのエッジパスからポイントを抽出
        const points: Array<{ x: number; y: number }> = [];
        if (dagreEdge.points && Array.isArray(dagreEdge.points)) {
          for (const point of dagreEdge.points) {
            points.push({ x: point.x, y: point.y });
          }
        }

        edges.push({
          id: `${edge.v}-${edge.w}`,
          from: edge.v,
          to: edge.w,
          points: points.length > 0 ? points : undefined,
          edge: csdEdge,
        });
      }
    });

    // グラフ全体のサイズ計算
    const graphWidth = Math.max(...nodes.map((n) => n.x + n.width), 800);
    const graphHeight = Math.max(...nodes.map((n) => n.y + n.height), 600);

    return {
      nodes,
      edges,
      width: graphWidth,
      height: graphHeight,
    };
  }

  /**
   * AST内でノードIDを検索
   *
   * @param id - ノードID
   * @param ast - CSDドキュメントAST
   * @returns 見つかったCSDノード、またはnull
   */
  private findNodeById(id: string, ast: Document): Node | null {
    // トップレベルのノードを検索
    if (ast.nodes[id]) {
      return ast.nodes[id];
    }
    // ネストされたノードを検索
    return this.findNestedNode(id, Object.values(ast.nodes));
  }

  /**
   * ネストされたノードを再帰的に検索
   *
   * @param id - ノードID
   * @param nodes - ノード配列
   * @returns 見つかったCSDノード、またはnull
   */
  private findNestedNode(id: string, nodes: Node[]): Node | null {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.nodes) {
        const found = this.findNestedNode(id, node.nodes);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * 設定からレイアウトオプションを抽出
   *
   * @param config - 設定オブジェクト
   * @param engine - レイアウトエンジン名（'dagre'）
   * @returns レイアウトオプション
   */
  private extractLayoutOptions(config: Config | undefined, engine: string): Record<string, any> {
    if (!config?.layout_options) return {};

    // 'dagre.' プレフィックスを削除
    const options: Record<string, any> = {};
    for (const [key, value] of Object.entries(config.layout_options)) {
      if (key.startsWith(`${engine}.`)) {
        options[key.substring(engine.length + 1)] = value;
      } else if (!key.includes('.')) {
        // プレフィックスなしのオプションも許可
        options[key] = value;
      }
    }
    return options;
  }
}
