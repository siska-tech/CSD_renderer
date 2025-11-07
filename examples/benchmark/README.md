# Benchmark Files

このフォルダには、`examples`フォルダ内のCSDサンプル図表と同等の結果を期待するベンチマークファイルが含まれています。

## ファイル形式

各サンプルには以下の形式のベンチマークファイルが含まれています：

- `.mmd`: Mermaid記法のベンチマークファイル
- `.d2`: D2記法のベンチマークファイル

## 対応ファイル

| CSDファイル | Mermaid | D2 | 説明 |
|------------|---------|----|----|
| `01-basic-flowchart.csd` | ✅ | ✅ | 基本的なフローチャート |
| `02-complex-shapes.csd` | ✅ | ✅ | 複数の形状を含むフローチャート |
| `03-nested-structure.csd` | ✅ | ✅ | ネストされた構造 |
| `04-styled-diagram.csd` | ✅ | ✅ | スタイル付きダイアグラム |
| `05-markdown-labels.csd` | ✅ | ✅ | Markdownラベル |
| `06-sequence-diagram.csd` | ✅ | ✅ | シーケンス図 |
| `07-er-diagram.csd` | ✅ | ✅ | ER図 |
| `08-cloud-architecture.csd` | ✅ | ✅ | クラウドアーキテクチャ |

## 使用方法

### Mermaid

Mermaidファイルは、以下のツールでレンダリングできます：

- [Mermaid Live Editor](https://mermaid.live/)
- [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli)
- [VS Code Mermaid拡張機能](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid)

### D2

D2ファイルは、以下のツールでレンダリングできます：

- [D2 CLI](https://github.com/terrastruct/d2)
- [D2 Online Editor](https://play.d2lang.com/)

## 注意事項

- MermaidとD2は異なる構文を持つため、完全に同じ見た目にはならない場合があります
- 特に形状の表現やスタイルの適用方法が異なる場合があります
- ネストされた構造の表現方法も異なります

## 目的

これらのベンチマークファイルは、CSDレンダラーが他の図表記法（Mermaid、D2）と同等またはそれ以上の表現力を提供できることを示すためのものです。
