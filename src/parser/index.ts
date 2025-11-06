/**
 * パーサーモジュール
 *
 * YAML形式のCSDファイルを解析し、ASTを生成します。
 */

import { Document } from '../ast/types';
import { parseYAML } from './yaml-parser';
import { validateSchema } from './schema-validator';
import { parseNodes } from './node-parser';
import { parseEdges } from './edge-parser';
import { parseConfig } from './config-parser';
import { parseClasses } from './style-parser';

/**
 * CSD文字列を解析してASTを返す
 *
 * @param csdString - 解析するCSD文字列（YAML形式）
 * @returns 解析されたDocument（AST）
 * @throws {CSDParseError} YAML構文エラーが発生した場合
 * @throws {CSDSemanticError} スキーマに準拠していない場合
 */
export function parse(csdString: string): Document {
  // 1. YAML解析
  const yamlData = parseYAML(csdString);

  // 2. スキーマ検証
  validateSchema(yamlData);

  // 3. ノード解析
  const nodes = parseNodes(yamlData.nodes || {});
  const nodeIds = new Set(Object.keys(nodes));

  // 4. エッジ解析
  const edges = parseEdges(yamlData.edges || [], nodeIds);

  // 5. 設定解析
  const config = parseConfig(yamlData);

  // 6. クラス解析
  const classes = parseClasses(yamlData.classes);

  // 7. ドキュメント構築
  const document: Document = {
    diagram: yamlData.diagram,
    nodes,
    edges,
    config,
    classes,
  };

  return document;
}

// 個別モジュールのエクスポート
export { parseYAML } from './yaml-parser';
export { validateSchema, validateEdges } from './schema-validator';
export { parseNodes } from './node-parser';
export { parseEdges } from './edge-parser';
export { parseConfig } from './config-parser';
export { parseStyle, parseClasses } from './style-parser';
