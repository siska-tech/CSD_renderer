/**
 * PNG変換
 *
 * SVG文字列をPNG形式のバイナリバッファに変換します。
 */

import sharp from 'sharp';

const DEFAULT_WIDTH = 800;
const DEFAULT_HEIGHT = 600;

export interface PNGConversionOptions {
  width?: number;
  height?: number;
  scale?: number;
  backgroundColor?: string;
}

function validateDimension(label: 'width' | 'height', value: number | undefined): void {
  if (value === undefined) {
    return;
  }

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`PNG conversion failed: ${label} must be a positive number.`);
  }
}

function validateScale(scale: number | undefined): void {
  if (scale === undefined) {
    return;
  }

  if (!Number.isFinite(scale) || scale <= 0) {
    throw new Error('PNG conversion failed: scale must be greater than 0.');
  }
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
  if (!svgString || !svgString.trim()) {
    throw new Error('PNG conversion failed: SVG input is empty.');
  }

  validateDimension('width', options?.width);
  validateDimension('height', options?.height);
  validateScale(options?.scale);

  try {
    let pipeline = sharp(Buffer.from(svgString, 'utf-8'));
    const metadata = await pipeline.metadata();

    const baseWidth = options?.width ?? metadata.width ?? DEFAULT_WIDTH;
    const baseHeight = options?.height ?? metadata.height ?? DEFAULT_HEIGHT;

    if (options?.scale !== undefined) {
      pipeline = pipeline.resize({
        width: Math.round(baseWidth * options.scale),
        height: Math.round(baseHeight * options.scale),
        fit: 'contain',
      });
    } else if (options?.width !== undefined || options?.height !== undefined) {
      pipeline = pipeline.resize({
        width: options.width,
        height: options.height,
        fit: 'contain',
      });
    }

    if (options?.backgroundColor) {
      pipeline = pipeline.ensureAlpha().flatten({ background: options.backgroundColor });
    }

    let pngBuffer = await pipeline.png().toBuffer();

    if (options?.backgroundColor) {
      const outputMetadata = await sharp(pngBuffer).metadata();

      if (outputMetadata.hasAlpha) {
        pngBuffer = await sharp(pngBuffer).removeAlpha().png().toBuffer();
      }
    }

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

