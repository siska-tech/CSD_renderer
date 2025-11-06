/**
 * スタイル適用モジュール
 *
 * CSDの`classes`で定義されたクラススタイルと、ノード/エッジのインライン`style`ブロックを
 * SVG要素に適用する機能を提供します。優先順位（インライン > クラス > デフォルト）を考慮します。
 */

import { Node, Edge, Classes } from '../ast/types';

/**
 * スタイル適用結果
 */
export interface StyleApplicationResult {
  classAttr?: string;
  styleAttr?: string;
}

/**
 * ノードまたはエッジにスタイルを適用する
 *
 * @param element - ノードまたはエッジ
 * @param classes - クラス定義（オプション）
 * @returns クラス属性とスタイル属性を含む結果オブジェクト
 */
export function applyStyles(element: Node | Edge, classes?: Classes): StyleApplicationResult {
  const result: StyleApplicationResult = {};

  // クラス属性の適用
  if (element.class) {
    const classNames = Array.isArray(element.class) ? element.class : [element.class];
    result.classAttr = classNames.join(' ');
  }

  // スタイル属性の適用（インラインスタイル）
  if (element.style) {
    const styleParts: string[] = [];
    for (const [key, value] of Object.entries(element.style)) {
      const cssKey = camelToKebab(key);
      styleParts.push(`${cssKey}: ${value}`);
    }
    result.styleAttr = styleParts.join('; ');
  }

  return result;
}

/**
 * スタイルをマージする（優先順位: インライン > クラス > デフォルト）
 *
 * @param element - ノードまたはエッジ
 * @param classes - クラス定義（オプション）
 * @returns マージされたスタイル属性文字列
 */
export function mergeStyles(element: Node | Edge, classes?: Classes): string {
  // 優先順位: インライン > クラス > デフォルト
  const styleMap = new Map<string, string>();

  // クラススタイルの適用
  if (element.class && classes) {
    const classNames = Array.isArray(element.class) ? element.class : [element.class];
    for (const className of classNames) {
      const classStyle = classes[className];
      if (classStyle) {
        for (const [key, value] of Object.entries(classStyle)) {
          const cssKey = camelToKebab(key);
          styleMap.set(cssKey, String(value));
        }
      }
    }
  }

  // インラインスタイルの適用（最高優先）
  if (element.style) {
    for (const [key, value] of Object.entries(element.style)) {
      const cssKey = camelToKebab(key);
      styleMap.set(cssKey, String(value));
    }
  }

  // スタイルマップを文字列に変換
  const styleParts: string[] = [];
  for (const [key, value] of styleMap.entries()) {
    styleParts.push(`${key}: ${value}`);
  }

  return styleParts.join('; ');
}

/**
 * キャメルケースをケバブケースに変換する
 *
 * @param str - 変換する文字列
 * @returns ケバブケースに変換された文字列
 */
function camelToKebab(str: string): string {
  return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * クラス属性を適用する
 *
 * @param element - ノードまたはエッジ
 * @returns クラス属性値（クラスがない場合は undefined）
 */
export function applyClassAttribute(element: Node | Edge): string | undefined {
  if (!element.class) return undefined;
  const classNames = Array.isArray(element.class) ? element.class : [element.class];
  return classNames.join(' ');
}

/**
 * スタイル属性を適用する
 *
 * @param element - ノードまたはエッジ
 * @returns スタイル属性値（スタイルがない場合は undefined）
 */
export function applyStyleAttribute(element: Node | Edge): string | undefined {
  if (!element.style) return undefined;
  const styleParts: string[] = [];
  for (const [key, value] of Object.entries(element.style)) {
    const cssKey = camelToKebab(key);
    styleParts.push(`${cssKey}: ${value}`);
  }
  return styleParts.join('; ');
}
