---
status: completed
priority: medium
assignee: Backend
start_date: 2025-11-07
end_date: 2025-11-07
tags: [examples, benchmark]
depends_on: [task-parser-06-main-parser, task-renderer-04-label-renderer, task-renderer-05-png-converter]
---

# タスク: CSDベンチマークサンプルの追加

## 概要
`examples/benchmark` ディレクトリに格納されている D2 ベンチマーク図表を参照し、同等の構造と表現力を備えた CSD (YAML) サンプルを `examples/` ディレクトリに整備する。CSD_RENDERER の利用者がリポジトリ内のサンプルを即座に試せるようにし、ベンチマーク資産との比較検証を容易にする。

## 要件
- 各 D2 ベンチマーク (`01`〜`08`) に対応する `.csd` ファイルを `examples/` 配下に追加すること
- 形状、スタイル、Markdown ラベル、階層構造、シーケンス、ER、クラウド構成といった表現要素を CSD で再現すること
- 追加したサンプルの存在を `README.md` と `docs/devlog/ROADMAP.md` に反映し、開発進捗セクションを更新すること
- 既存テストスイート (`npm test`) を実行し、フォーマッター (`npm run format`) を適用すること

## 実装内容
1. `examples/01-basic-flowchart.csd` 〜 `examples/08-cloud-architecture.csd` を新規作成し、各 D2 ベンチマークのノード・エッジ構成、スタイル、Markdown ラベルを CSD 形式へ移植
2. 階層的 ID とクラス定義を用いてネスト構造を表現し、ER 図やクラウド構成の関係性をエッジラベルで明示
3. `README.md` の開発進捗セクションおよび `docs/devlog/ROADMAP.md` の進捗概要に「CSD サンプルベンチマーク整備」を追加
4. 追加資産の動作を担保するために `npm test` を実行し、`npm run format` でコード整形を実施

## テスト
- `npm test`
- `npm run format`

## 成果
- CSD ベンチマークサンプルの整備により、D2/Mermaid ベンチマークと対比した検証が容易になった
- ドキュメント更新によって、サンプル資産の所在と進捗が可視化された
- 自動テストとフォーマットの実行により、リポジトリ全体の品質基準を維持した

