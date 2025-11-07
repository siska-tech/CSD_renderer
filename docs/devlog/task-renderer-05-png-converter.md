---
status: completed
priority: high
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [renderer, png]
depends_on: [task-renderer-01-svg-renderer]
---

# タスク: PNG変換実装

## 概要
生成されたSVG文字列をPNG形式のバイナリバッファに変換する機能を実装する。`sharp`ライブラリを使用してSVGからPNGへの変換を行う。

## 要件
- FR3.4.7: ライブラリは、生成されたSVG文字列を入力とし、PNG形式のバイナリバッファを返す補助関数を提供する
- 幅・高さオプションのサポート
- 背景色オプションのサポート
- スケールオプションのサポート

## 実装内容

### 1. PNG変換実装 (`src/renderer/png-converter.ts`)

```typescript
/**
 * PNG変換
 *
 * SVG文字列をPNG形式のバイナリバッファに変換します。
 */

import sharp from 'sharp';

export interface PNGConversionOptions {
  width?: number;
  height?: number;
  scale?: number;
  backgroundColor?: string;
}

/**
 * SVG文字列をPNGバッファに変換する
 *
 * @param svgString - 変換するSVG文字列
 * @param options - PNG変換オプション
 * @returns PNGバッファのPromise
 */
export async function convertSVGToPNG(
  svgString: string,
  options?: PNGConversionOptions
): Promise<Buffer> {
  try {
    let pipeline = sharp(Buffer.from(svgString));

    // 背景色の設定
    if (options?.backgroundColor) {
      pipeline = pipeline.ensureAlpha().composite([
        {
          input: {
            create: {
              width: options.width || 800,
              height: options.height || 600,
              channels: 4,
              background: options.backgroundColor,
            },
          },
          blend: 'over',
        },
      ]);
    }

    // リサイズ処理
    if (options?.scale) {
      pipeline = pipeline.resize({
        width: Math.round((options.width || 800) * options.scale),
        height: Math.round((options.height || 600) * options.scale),
        fit: 'contain',
      });
    } else if (options?.width || options?.height) {
      pipeline = pipeline.resize({
        width: options.width,
        height: options.height,
        fit: 'contain',
      });
    }

    // PNGに変換
    const pngBuffer = await pipeline.png().toBuffer();

    return pngBuffer;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`PNG conversion failed: ${error.message}`);
    }
    throw new Error('PNG conversion failed: Unknown error');
  }
}

/**
 * sharpライブラリが利用可能かどうかを確認する
 *
 * @returns sharpが利用可能な場合true
 */
export function isPNGConversionAvailable(): boolean {
  try {
    require('sharp');
    return true;
  } catch {
    return false;
  }
}
```

### 2. レンダラーモジュールへの統合 (`src/renderer/index.ts`)

```typescript
export { convertSVGToPNG, isPNGConversionAvailable, type PNGConversionOptions } from './png-converter';
```

### 3. エラーハンドリング

- `sharp`ライブラリがインストールされていない場合、適切なエラーメッセージを表示
- SVGのパースエラーを適切に処理
- リサイズや変換エラーを適切に処理

## 関連要件
- 要件定義書 FR3.4.7
- 実装仕様書 セクション5.3.5（PNG変換）
- テスト仕様書 セクション4.4.7（PNG変換テスト）

## テストケース
- TC-REN-027: SVG文字列からPNGバッファが生成されること
- TC-REN-028: PNGバッファが有効なPNG形式であること
- TC-REN-029: 幅・高さオプションが正しく適用されること
- TC-REN-030: 背景色オプションが正しく適用されること
- TC-REN-031: スケールオプションが正しく適用されること
- TC-REN-032: `sharp`ライブラリが利用できない場合、適切なエラーが発生すること

## 依存関係

### 必須依存関係
- `sharp`: PNG変換ライブラリ（オプショナル依存として設定）

### package.jsonの更新

```json
{
  "optionalDependencies": {
    "sharp": "^0.32.0"
  }
}
```

## 完了条件
- [x] PNG変換関数が実装されている
- [x] 幅・高さオプションがサポートされている
- [x] 背景色オプションがサポートされている
- [x] スケールオプションがサポートされている
- [x] エラーハンドリングが適切に実装されている
- [x] ユニットテストが実装されている
- [x] `sharp`ライブラリがオプショナル依存として設定されている

