---
status: todo
priority: high
assignee: Backend
start_date:
end_date:
tags: [cli, integration]
depends_on: [task-api-01-public-api]
---

# タスク: CLI実装

## 概要
CSDレンダラー・ライブラリのコマンドライン・インターフェース（CLI）を実装する。ユーザーがコマンドラインから簡単にCSDファイルをレンダリングできるようにする。

## 要件
- IF4.2.1: 基本的なレンダリング機能を提供する実行可能なCLIを提供する
- IF4.2.2: 入力ファイルパスと出力ファイルパスを引数として受け付ける
- IF4.2.3: `--output-format`（または`-t`）フラグにより、出力形式（`svg`, `png`）を指定できる
- IF4.2.4: シンタックスエラーを検知した場合、エラーメッセージと行番号を標準エラー出力に出力する

## 実装内容

### 1. CLI実装 (`src/cli/index.ts`)

```typescript
#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';
import { render, renderToPNG } from '../api';

interface CLIOptions {
  input: string;
  output?: string;
  format?: 'svg' | 'png';
  layoutEngine?: 'elk' | 'dagre';
  help?: boolean;
}

function parseArgs(args: string[]): CLIOptions {
  const options: CLIOptions = {
    input: '',
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '-o':
      case '--output':
        options.output = args[++i];
        break;
      case '-t':
      case '--output-format':
        options.format = args[++i] as 'svg' | 'png';
        break;
      case '--layout-engine':
        options.layoutEngine = args[++i] as 'elk' | 'dagre';
        break;
      case '-h':
      case '--help':
        options.help = true;
        break;
      default:
        if (!arg.startsWith('-') && !options.input) {
          options.input = arg;
        }
        break;
    }
  }

  return options;
}

function printHelp() {
  console.log(`
CSD Renderer CLI

Usage:
  csd-render <input> [options]

Options:
  -o, --output <file>        Output file path
  -t, --output-format <fmt> Output format (svg|png) [default: svg]
  --layout-engine <engine>   Layout engine (elk|dagre) [default: elk]
  -h, --help                 Show this help message

Examples:
  csd-render input.csd -o output.svg
  csd-render input.csd -t png -o output.png
  csd-render input.csd --layout-engine dagre -o output.svg
`);
}

async function main() {
  const args = process.argv.slice(2);
  const options = parseArgs(args);

  if (options.help || !options.input) {
    printHelp();
    process.exit(0);
  }

  try {
    // 入力ファイルを読み込む
    const inputPath = resolve(options.input);
    const csdString = readFileSync(inputPath, 'utf-8');

    // 出力形式を決定（デフォルトはSVG）
    const format = options.format || 'svg';

    // レンダリングオプション
    const renderOptions = {
      layoutEngine: options.layoutEngine,
    };

    // レンダリング実行
    let output: string | Buffer;
    if (format === 'png') {
      output = await renderToPNG(csdString, renderOptions);
    } else {
      output = await render(csdString, renderOptions);
    }

    // 出力ファイルパスを決定
    const outputPath = options.output || (format === 'png' ? 'output.png' : 'output.svg');

    // ファイルに書き込む
    if (Buffer.isBuffer(output)) {
      writeFileSync(outputPath, output);
    } else {
      writeFileSync(outputPath, output, 'utf-8');
    }

    console.log(`Successfully rendered to ${outputPath}`);
  } catch (error) {
    // エラーメッセージを標準エラー出力に出力
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
      if (error.stack) {
        console.error(error.stack);
      }
    } else {
      console.error('Unknown error occurred');
    }
    process.exit(1);
  }
}

// CLI実行
if (require.main === module) {
  main();
}
```

### 2. package.jsonの更新

```json
{
  "bin": {
    "csd-render": "./dist/cli/index.js"
  },
  "files": [
    "dist",
    "README.md",
    "LICENSE"
  ]
}
```

### 3. CLIエクスポート (`src/cli/index.ts`)

```typescript
export { main as runCLI } from './index';
```

## 関連要件
- 要件定義書 IF4.2.1, IF4.2.2, IF4.2.3, IF4.2.4
- テスト仕様書 セクション4.6（CLI機能テスト）

## テストケース
- TC-CLI-001: `csd-render input.csd -o output.svg`が正常に実行されること
- TC-CLI-002: 入力ファイルが存在しない場合、エラーが表示されること
- TC-CLI-003: 出力ディレクトリが存在しない場合、作成されること（またはエラー）
- TC-CLI-004: `--output-format png`が正しく動作すること
- TC-CLI-005: `--layout-engine dagre`が正しく動作すること
- TC-CLI-006: シンタックスエラーが適切に表示されること
- TC-CLI-007: `--help`オプションが正しく動作すること

## 完了条件
- [ ] CLIが実装されている
- [ ] 入力ファイルと出力ファイルの指定が可能である
- [ ] 出力形式の選択が可能である
- [ ] レイアウトエンジンの選択が可能である
- [ ] エラーハンドリングが適切に実装されている
- [ ] ユニットテストが実装されている
- [ ] package.jsonにbinエントリが追加されている





