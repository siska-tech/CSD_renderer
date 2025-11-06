/**
 * Markdownレンダラー
 *
 * MarkdownテキストをHTMLに変換します。
 * 基本的なMarkdown構文（太字、イタリック、リスト）をサポートします。
 */

/**
 * MarkdownテキストをHTMLに変換する
 *
 * @param markdown - 変換するMarkdownテキスト
 * @returns HTML文字列
 */
export function convertMarkdownToHTML(markdown: string): string {
  // 基本的なMarkdown構文のサポート（太字、イタリック、リスト）
  // 処理順序が重要: リスト → 太字 → イタリック
  let html = markdown;

  // リスト: - item または * item
  // リスト項目を先に処理（イタリックの処理より先）
  const lines = html.split('\n');
  const processedLines: string[] = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const listMatch = line.match(/^[-*]\s+(.+)$/);

    if (listMatch) {
      if (!inList) {
        processedLines.push('<ul>');
        inList = true;
      }
      processedLines.push(`<li>${listMatch[1]}</li>`);
    } else {
      if (inList) {
        processedLines.push('</ul>');
        inList = false;
      }
      processedLines.push(line);
    }
  }

  if (inList) {
    processedLines.push('</ul>');
  }

  html = processedLines.join('\n');

  // 太字: **text** または __text__
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

  // イタリック: *text* または _text_
  // 太字の後に処理する必要がある（**text**が先に処理されるため）
  // リスト項目内の*は既に処理済みなので、通常のテキストのみを処理
  html = html.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
  html = html.replace(/(?<!_)_([^_]+)_(?!_)/g, '<em>$1</em>');

  // 改行を<br>に変換（リスト項目内の改行は除く）
  html = html.replace(/\n/g, '<br>');

  return html;
}
