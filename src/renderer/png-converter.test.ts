/**
 * PNG変換のテスト
 */

import { describe, it, expect, beforeAll } from 'vitest';
import {
  convertSVGToPNG,
  isPNGConversionAvailable,
  type PNGConversionOptions,
} from './png-converter';

// テスト用の簡単なSVG文字列
const simpleSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <rect x="10" y="10" width="80" height="80" fill="red" />
</svg>`;

describe('PNG Converter', () => {
  const isSharpAvailable = isPNGConversionAvailable();
  type SharpModule = typeof import('sharp');
  let sharpInstance: SharpModule | undefined;

  beforeAll(async () => {
    if (!isSharpAvailable) {
      console.warn('sharpライブラリが利用できないため、PNG変換テストをスキップします');
      return;
    }

    const module = await import('sharp');
    sharpInstance = (module.default ?? module) as SharpModule;
  });

  describe('isPNGConversionAvailable', () => {
    // TC-REN-032: sharpライブラリが利用可能かどうかを確認できること
    it('should check if sharp is available', () => {
      // sharpがoptionalDependenciesに含まれているため、利用可能な場合がある
      expect(typeof isPNGConversionAvailable()).toBe('boolean');
    });
  });

  describe('convertSVGToPNG', () => {
    const testOrSkip = isSharpAvailable ? it : it.skip;

    // TC-REN-027: SVG文字列からPNGバッファが生成されること
    testOrSkip('should generate PNG buffer from SVG string', async () => {
      const pngBuffer = await convertSVGToPNG(simpleSVG);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);
    });

    // TC-REN-028: PNGバッファが有効なPNG形式であること
    testOrSkip('should generate valid PNG format', async () => {
      const pngBuffer = await convertSVGToPNG(simpleSVG);

      // PNGファイルのマジックナンバーを確認（89 50 4E 47 0D 0A 1A 0A）
      const pngSignature = pngBuffer.slice(0, 8);
      expect(pngSignature[0]).toBe(0x89);
      expect(pngSignature[1]).toBe(0x50); // P
      expect(pngSignature[2]).toBe(0x4e); // N
      expect(pngSignature[3]).toBe(0x47); // G
    });

    // TC-REN-029: 幅・高さオプションが正しく適用されること
    testOrSkip('should apply width and height options', async () => {
      const options: PNGConversionOptions = {
        width: 200,
        height: 150,
      };

      const pngBuffer = await convertSVGToPNG(simpleSVG, options);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);

      const metadata = await sharpInstance!(pngBuffer).metadata();
      expect(metadata.width).toBe(200);
      expect(metadata.height).toBe(150);
    });

    // TC-REN-030: 背景色オプションが正しく適用されること
    testOrSkip('should apply background color option', async () => {
      const options: PNGConversionOptions = {
        backgroundColor: '#ffffff',
      };

      const pngBuffer = await convertSVGToPNG(simpleSVG, options);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);

      const metadata = await sharpInstance!(pngBuffer).metadata();
      expect(metadata.hasAlpha).toBe(false);
    });

    // TC-REN-031: スケールオプションが正しく適用されること
    testOrSkip('should apply scale option', async () => {
      const options: PNGConversionOptions = {
        scale: 2.0,
      };

      const pngBuffer = await convertSVGToPNG(simpleSVG, options);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);

      const metadata = await sharpInstance!(pngBuffer).metadata();
      expect(metadata.width).toBe(200);
      expect(metadata.height).toBe(200);
    });

    // 複数のオプションを組み合わせたテスト
    testOrSkip('should apply multiple options together', async () => {
      const options: PNGConversionOptions = {
        width: 300,
        height: 200,
        backgroundColor: '#f0f0f0',
        scale: 1.5,
      };

      const pngBuffer = await convertSVGToPNG(simpleSVG, options);

      expect(pngBuffer).toBeInstanceOf(Buffer);
      expect(pngBuffer.length).toBeGreaterThan(0);

      const metadata = await sharpInstance!(pngBuffer).metadata();
      expect(metadata.width).toBe(450);
      expect(metadata.height).toBe(300);
    });

    // エラーハンドリング: 無効なSVG文字列
    testOrSkip('should handle invalid SVG string', async () => {
      const invalidSVG = '<invalid>svg</invalid>';

      await expect(convertSVGToPNG(invalidSVG)).rejects.toThrow('PNG conversion failed');
    });

    // エラーハンドリング: 空のSVG文字列
    testOrSkip('should handle empty SVG string', async () => {
      await expect(convertSVGToPNG('')).rejects.toThrow(
        'PNG conversion failed: SVG input is empty.'
      );
    });

    testOrSkip('should validate non-positive width and height', async () => {
      await expect(
        convertSVGToPNG(simpleSVG, {
          width: 0,
        })
      ).rejects.toThrow('PNG conversion failed: width must be a positive number.');

      await expect(
        convertSVGToPNG(simpleSVG, {
          height: -10,
        })
      ).rejects.toThrow('PNG conversion failed: height must be a positive number.');
    });

    testOrSkip('should validate non-positive scale values', async () => {
      await expect(
        convertSVGToPNG(simpleSVG, {
          scale: 0,
        })
      ).rejects.toThrow('PNG conversion failed: scale must be greater than 0.');
    });
  });
});
