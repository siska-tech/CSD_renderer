/**
 * ELKアダプタ実装
 *
 * ELKレイアウトエンジン用のアダプタを実装します。
 * ASTをELKが要求するJSON形式（ElkNode構造）に変換し、
 * レイアウト計算を実行して、座標情報付きグラフデータを取得します。
 */

import ELK from 'elkjs';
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
 * ELKアダプタ
 *
 * ELKレイアウトエンジンを使用してグラフのレイアウトを計算します。
 */
export class ElkAdapter implements ILayoutAdapter {
  private elk: ELK;

  constructor() {
    this.elk = new ELK();
  }

  /**
   * ASTをELKの入力形式に変換
   *
   * @param ast - CSDドキュメントのAST
   * @returns ELKの入力形式（ElkNode構造）
   */
  async convert(ast: Document): Promise<any> {
    const elkGraph = this.convertToElkGraph(ast);
    return elkGraph;
  }

  /**
   * レイアウト計算を実行
   *
   * @param input - ELKの入力形式のデータ
   * @param options - ELK固有のレイアウトオプション
   * @returns レイアウト済みグラフ
   */
  async layout(input: any, options?: Record<string, any>): Promise<LayoutedGraph> {
    try {
      const layouted = await this.elk.layout(input, { layoutOptions: options });
      return this.convertFromElkGraphWithoutAST(layouted, input);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new CSDLayoutError(`ELK layout error: ${errorMessage}`, undefined, 'elk');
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
    const elkGraph = await this.convert(ast);
    const layoutOptions = this.extractLayoutOptions(config, 'elk');
    const layouted = await this.elk.layout(elkGraph, { layoutOptions });
    return this.convertFromElkGraph(layouted, ast);
  }

  /**
   * ASTをELKグラフ構造に変換
   *
   * @param ast - CSDドキュメントのAST
   * @returns ELKグラフ構造
   */
  private convertToElkGraph(ast: Document): any {
    // ノードをElkNodeに変換
    const children = Object.values(ast.nodes).map((node) => this.convertNode(node));

    // エッジをElkEdgeに変換
    const edges = ast.edges.map((edge) => this.convertEdge(edge));

    return {
      id: 'root',
      children,
      edges,
    };
  }

  /**
   * CSDノードをElkNodeに変換
   *
   * @param node - CSDノード
   * @returns ElkNode構造
   */
  private convertNode(node: Node): any {
    const elkNode: any = {
      id: node.id,
      labels: [
        {
          text: typeof node.label === 'string' ? node.label : node.label.content,
        },
      ],
      width: 100, // デフォルト幅
      height: 50, // デフォルト高さ
    };

    // ネストノードの処理
    if (node.nodes && node.nodes.length > 0) {
      elkNode.children = node.nodes.map((n) => this.convertNode(n));
    }

    return elkNode;
  }

  /**
   * CSDエッジをElkEdgeに変換
   *
   * @param edge - CSDエッジ
   * @returns ElkEdge構造
   */
  private convertEdge(edge: Edge): any {
    const elkEdge: any = {
      id: edge.id || `${edge.from}-${edge.to}`,
      sources: [edge.from],
      targets: [edge.to],
    };

    // ラベルの処理
    if (edge.label) {
      elkEdge.labels = [
        {
          text: typeof edge.label === 'string' ? edge.label : edge.label.content,
        },
      ];
    } else {
      elkEdge.labels = [];
    }

    return elkEdge;
  }

  /**
   * ELKグラフ構造からLayoutedGraphに変換
   *
   * @param elkGraph - ELKレイアウト済みグラフ
   * @param originalAst - 元のCSDドキュメントAST
   * @returns レイアウト済みグラフ
   */
  private convertFromElkGraph(elkGraph: any, originalAst: Document): LayoutedGraph {
    const nodes: LayoutedNode[] = [];
    const edges: LayoutedEdge[] = [];

    // ノードの抽出
    this.extractNodes(elkGraph, originalAst, nodes);

    // エッジの抽出
    this.extractEdges(elkGraph, originalAst, edges);

    return {
      nodes,
      edges,
      width: elkGraph.width || 800,
      height: elkGraph.height || 600,
    };
  }

  /**
   * ELKグラフからノードを再帰的に抽出
   *
   * @param elkNode - ELKノード（再帰的に処理）
   * @param originalAst - 元のCSDドキュメントAST
   * @param result - 結果を格納する配列
   */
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

  /**
   * ELKグラフからエッジを抽出
   *
   * @param elkGraph - ELKグラフ
   * @param originalAst - 元のCSDドキュメントAST
   * @param result - 結果を格納する配列
   */
  private extractEdges(elkGraph: any, originalAst: Document, result: LayoutedEdge[]): void {
    if (elkGraph.edges) {
      for (const elkEdge of elkGraph.edges) {
        const originalEdge = originalAst.edges.find(
          (e) =>
            (e.id && e.id === elkEdge.id) ||
            (e.from === elkEdge.sources[0] && e.to === elkEdge.targets[0])
        );
        if (originalEdge) {
          // ELKのエッジパスからポイントを抽出
          const points: Array<{ x: number; y: number }> = [];
          if (elkEdge.sections && elkEdge.sections.length > 0) {
            for (const section of elkEdge.sections) {
              // 開始点
              if (section.startPoint) {
                points.push({
                  x: section.startPoint.x,
                  y: section.startPoint.y,
                });
              }
              // ベンドポイント
              if (section.bendPoints) {
                for (const bendPoint of section.bendPoints) {
                  points.push({ x: bendPoint.x, y: bendPoint.y });
                }
              }
              // 終了点
              if (section.endPoint) {
                points.push({
                  x: section.endPoint.x,
                  y: section.endPoint.y,
                });
              }
            }
          }

          result.push({
            id: elkEdge.id,
            from: elkEdge.sources[0],
            to: elkEdge.targets[0],
            points: points.length > 0 ? points : undefined,
            edge: originalEdge,
          });
        }
      }
    }
  }

  /**
   * ELKグラフ構造からLayoutedGraphに変換（ASTなし版）
   * layoutメソッド用。元のELKグラフから情報を復元します。
   *
   * @param elkGraph - ELKレイアウト済みグラフ
   * @param originalElkGraph - 元のELKグラフ
   * @returns レイアウト済みグラフ
   */
  private convertFromElkGraphWithoutAST(elkGraph: any, originalElkGraph: any): LayoutedGraph {
    const nodes: LayoutedNode[] = [];
    const edges: LayoutedEdge[] = [];

    // ノードの抽出
    this.extractNodesWithoutAST(elkGraph, originalElkGraph, nodes);

    // エッジの抽出
    this.extractEdgesWithoutAST(elkGraph, originalElkGraph, edges);

    return {
      nodes,
      edges,
      width: elkGraph.width || 800,
      height: elkGraph.height || 600,
    };
  }

  /**
   * ELKグラフからノードを再帰的に抽出（ASTなし版）
   *
   * @param elkNode - ELKノード（再帰的に処理）
   * @param originalElkGraph - 元のELKグラフ
   * @param result - 結果を格納する配列
   */
  private extractNodesWithoutAST(
    elkNode: any,
    originalElkGraph: any,
    result: LayoutedNode[]
  ): void {
    if (elkNode.children) {
      for (const child of elkNode.children) {
        const originalNode = this.findNodeInElkGraph(child.id, originalElkGraph);
        if (originalNode) {
          // ELKノードから簡易的なCSDノードを復元
          const csdNode: Node = {
            id: child.id,
            label:
              originalNode.labels && originalNode.labels.length > 0
                ? originalNode.labels[0].text
                : '',
          };
          result.push({
            id: child.id,
            x: child.x || 0,
            y: child.y || 0,
            width: child.width || 100,
            height: child.height || 50,
            node: csdNode,
          });
        }
        // 再帰的に処理
        this.extractNodesWithoutAST(child, originalElkGraph, result);
      }
    }
  }

  /**
   * ELKグラフからエッジを抽出（ASTなし版）
   *
   * @param elkGraph - ELKグラフ
   * @param originalElkGraph - 元のELKグラフ
   * @param result - 結果を格納する配列
   */
  private extractEdgesWithoutAST(
    elkGraph: any,
    originalElkGraph: any,
    result: LayoutedEdge[]
  ): void {
    if (elkGraph.edges) {
      for (const elkEdge of elkGraph.edges) {
        const originalEdge = this.findEdgeInElkGraph(elkEdge.id, originalElkGraph);
        if (originalEdge) {
          // ELKのエッジパスからポイントを抽出
          const points: Array<{ x: number; y: number }> = [];
          if (elkEdge.sections && elkEdge.sections.length > 0) {
            for (const section of elkEdge.sections) {
              // 開始点
              if (section.startPoint) {
                points.push({
                  x: section.startPoint.x,
                  y: section.startPoint.y,
                });
              }
              // ベンドポイント
              if (section.bendPoints) {
                for (const bendPoint of section.bendPoints) {
                  points.push({ x: bendPoint.x, y: bendPoint.y });
                }
              }
              // 終了点
              if (section.endPoint) {
                points.push({
                  x: section.endPoint.x,
                  y: section.endPoint.y,
                });
              }
            }
          }

          // ELKエッジから簡易的なCSDエッジを復元
          const csdEdge: Edge = {
            id: elkEdge.id,
            from: elkEdge.sources[0],
            to: elkEdge.targets[0],
            label:
              originalEdge.labels && originalEdge.labels.length > 0
                ? originalEdge.labels[0].text
                : undefined,
          };

          result.push({
            id: elkEdge.id,
            from: elkEdge.sources[0],
            to: elkEdge.targets[0],
            points: points.length > 0 ? points : undefined,
            edge: csdEdge,
          });
        }
      }
    }
  }

  /**
   * ELKグラフ内でノードIDを検索
   *
   * @param id - ノードID
   * @param elkGraph - ELKグラフ
   * @returns 見つかったELKノード、またはnull
   */
  private findNodeInElkGraph(id: string, elkGraph: any): any {
    if (elkGraph.id === id) {
      return elkGraph;
    }
    if (elkGraph.children) {
      for (const child of elkGraph.children) {
        const found = this.findNodeInElkGraph(id, child);
        if (found) return found;
      }
    }
    return null;
  }

  /**
   * ELKグラフ内でエッジIDを検索
   *
   * @param id - エッジID
   * @param elkGraph - ELKグラフ
   * @returns 見つかったELKエッジ、またはnull
   */
  private findEdgeInElkGraph(id: string, elkGraph: any): any {
    if (elkGraph.edges) {
      for (const edge of elkGraph.edges) {
        if (edge.id === id) {
          return edge;
        }
      }
    }
    if (elkGraph.children) {
      for (const child of elkGraph.children) {
        const found = this.findEdgeInElkGraph(id, child);
        if (found) return found;
      }
    }
    return null;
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
   * @param engine - レイアウトエンジン名（'elk'）
   * @returns レイアウトオプション
   */
  private extractLayoutOptions(config: Config | undefined, engine: string): Record<string, any> {
    if (!config?.layout_options) return {};

    // 'elk.' プレフィックスを削除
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
