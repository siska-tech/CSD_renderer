/**
 * スタイルパーサー
 *
 * CSDの`classes`ブロックとインライン`style`ブロックを解析し、ASTの`Style`および`Classes`オブジェクトに変換します。
 * 再利用可能なスタイル定義（`classes`）の解析、インラインスタイルの解析を実装します。
 */

import { Style, Classes } from '../ast/types';

/**
 * スタイルデータを解析してStyleオブジェクトに変換する
 *
 * @param styleData - 解析するスタイルデータ
 * @returns Styleオブジェクト
 */
export function parseStyle(styleData: any): Style {
  const style: Style = {};

  for (const [key, value] of Object.entries(styleData)) {
    style[key] = value as string | number;
  }

  return style;
}

/**
 * クラス定義データを解析してClassesオブジェクトに変換する
 *
 * @param classesData - 解析するクラス定義データ
 * @returns 解析されたClassesオブジェクト、または`classesData`が存在しない場合は`undefined`
 */
export function parseClasses(classesData: any): Classes | undefined {
  if (!classesData) {
    return undefined;
  }

  const classes: Classes = {};

  for (const [className, styleData] of Object.entries(classesData)) {
    classes[className] = parseStyle(styleData);
  }

  return classes;
}
