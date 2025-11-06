---
status: completed
priority: medium
assignee: Backend
start_date: 2025-11-06
end_date: 2025-11-06
tags: [layout, factory]
depends_on: [task-layout-02-elk-adapter, task-layout-03-dagre-adapter]
---

# タスク: アダプタファクトリー実装

## 概要
レイアウトエンジンの種類に応じて適切なアダプタを生成するファクトリーパターンを実装する。`config.layout_engine`に基づいて、ELKアダプタまたはDagreアダプタを返す。

## 要件
- FR3.3.1, FR3.3.2: レイアウトエンジンの選択機能
- NFR5.3.1: 新しいレイアウトエンジンの追加が容易

## 実装内容

### 1. アダプタファクトリー実装 (`src/layout/adapter-factory.ts`)

```typescript
import { ILayoutAdapter } from './adapter-interface';
import { ElkAdapter } from './elk-adapter';
import { DagreAdapter } from './dagre-adapter';
import { Config } from '../ast/types';
import { CSDSemanticError } from '../errors';

export class AdapterFactory {
  private static adapters: Map<string, () => ILayoutAdapter> = new Map([
    ['elk', () => new ElkAdapter()],
    ['dagre', () => new DagreAdapter()],
  ]);

  /**
   * レイアウトエンジンに応じたアダプタを生成
   */
  static create(config?: Config): ILayoutAdapter {
    const engine = config?.layout_engine || 'elk'; // デフォルトはELK
    
    const adapterFactory = this.adapters.get(engine);
    if (!adapterFactory) {
      throw new CSDSemanticError(
        `Unsupported layout engine: ${engine}. Supported engines: ${Array.from(this.adapters.keys()).join(', ')}`
      );
    }
    
    return adapterFactory();
  }

  /**
   * 新しいレイアウトエンジンを登録
   */
  static register(name: string, factory: () => ILayoutAdapter): void {
    this.adapters.set(name, factory);
  }

  /**
   * サポートされているレイアウトエンジンのリストを取得
   */
  static getSupportedEngines(): string[] {
    return Array.from(this.adapters.keys());
  }
}
```

### 2. エクスポート
- `src/layout/index.ts`でクラスをエクスポート

## 関連要件
- 要件定義書 FR3.3.1, FR3.3.2, NFR5.3.1
- 実装仕様書 セクション8.1（レイアウトエンジンの追加）

## 完了条件
- [ ] アダプタファクトリーが実装されている
- [ ] ELKアダプタとDagreアダプタが登録されている
- [ ] 新しいレイアウトエンジンの登録機能が実装されている
- [ ] デフォルトエンジン（ELK）が設定されている
- [ ] ユニットテストが実装されている
