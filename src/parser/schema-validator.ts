/**
 * スキーマ検証
 *
 * パースされたYAMLオブジェクトがCSDスキーマに準拠しているかを検証します。
 * トップレベルの`diagram`キーの存在確認、サポートされているダイアグラムタイプの検証、
 * `nodes`と`edges`の構造検証、エッジのセマンティック検証を行います。
 */

import { CSDSemanticError } from '../errors';

/**
 * サポートされているダイアグラムタイプ
 */
const SUPPORTED_DIAGRAM_TYPES = ['flowchart', 'sequence', 'er', 'cloud'] as const;

/**
 * パースされたYAMLオブジェクトがCSDスキーマに準拠しているかを検証する
 *
 * @param data - 検証するデータオブジェクト
 * @throws {CSDSemanticError} スキーマに準拠していない場合
 */
export function validateSchema(data: any): void {
  // diagramキーの検証
  if (!data.diagram) {
    throw new CSDSemanticError("Missing required 'diagram' key");
  }

  // サポートされているダイアグラムタイプの検証
  if (!SUPPORTED_DIAGRAM_TYPES.includes(data.diagram)) {
    throw new CSDSemanticError(
      `Unsupported diagram type: ${data.diagram}. Supported types: ${SUPPORTED_DIAGRAM_TYPES.join(', ')}`
    );
  }

  // nodesの検証
  if (!data.nodes || typeof data.nodes !== 'object' || Array.isArray(data.nodes)) {
    throw new CSDSemanticError("'nodes' must be a map (object)");
  }

  // edgesの検証
  if (!Array.isArray(data.edges)) {
    throw new CSDSemanticError("'edges' must be an array");
  }

  // エッジのセマンティック検証（ノードID参照の検証）
  validateEdges(data.nodes, data.edges);
}

/**
 * エッジが有効なノードIDを参照しているかを検証する
 *
 * @param nodes - ノードのマップ
 * @param edges - 検証するエッジの配列
 * @throws {CSDSemanticError} 無効なノードIDを参照している場合
 */
export function validateEdges(nodes: Record<string, any>, edges: any[]): void {
  const nodeIds = new Set(Object.keys(nodes));

  for (const edge of edges) {
    if (!edge.from || !nodeIds.has(edge.from)) {
      throw new CSDSemanticError(`Node '${edge.from}' referenced in edge is not defined`);
    }
    if (!edge.to || !nodeIds.has(edge.to)) {
      throw new CSDSemanticError(`Node '${edge.to}' referenced in edge is not defined`);
    }
  }
}
