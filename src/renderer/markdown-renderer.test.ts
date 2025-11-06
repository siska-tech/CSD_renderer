/**
 * Markdownレンダラーのテスト
 */

import { describe, it, expect } from 'vitest';
import { convertMarkdownToHTML } from './markdown-renderer';

describe('convertMarkdownToHTML', () => {
  // TC-REN-023: 太字（**text**）が正しくレンダリングされること
  it('should convert bold text (**text**) to <strong> tag', () => {
    const markdown = 'This is **bold** text';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<strong>bold</strong>');
  });

  it('should convert bold text (__text__) to <strong> tag', () => {
    const markdown = 'This is __bold__ text';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<strong>bold</strong>');
  });

  // TC-REN-024: イタリック（*text*）が正しくレンダリングされること
  it('should convert italic text (*text*) to <em> tag', () => {
    const markdown = 'This is *italic* text';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<em>italic</em>');
  });

  it('should convert italic text (_text_) to <em> tag', () => {
    const markdown = 'This is _italic_ text';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<em>italic</em>');
  });

  // 太字とイタリックの組み合わせ
  it('should handle bold and italic together', () => {
    const markdown = 'This is ***bold italic*** text';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<strong>');
    expect(html).toContain('<em>');
  });

  // TC-REN-025: リスト（- item）が正しくレンダリングされること
  it('should convert list items (- item) to <ul><li> tags', () => {
    const markdown = '- Item 1\n- Item 2\n- Item 3';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>Item 1</li>');
    expect(html).toContain('<li>Item 2</li>');
    expect(html).toContain('<li>Item 3</li>');
    expect(html).toContain('</ul>');
  });

  it('should convert list items (* item) to <ul><li> tags', () => {
    const markdown = '* Item 1\n* Item 2';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>Item 1</li>');
    expect(html).toContain('<li>Item 2</li>');
  });

  // TC-REN-026: 複数行のMarkdownが正しくレンダリングされること
  it('should convert line breaks to <br> tags', () => {
    const markdown = 'Line 1\nLine 2\nLine 3';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<br>');
  });

  it('should handle multiple markdown features together', () => {
    const markdown = '**Bold** and *italic*\n- List item 1\n- List item 2';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('<strong>Bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>List item 1</li>');
    expect(html).toContain('<li>List item 2</li>');
  });

  // 空の文字列のテスト
  it('should handle empty string', () => {
    const markdown = '';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toBe('');
  });

  // 通常のテキスト（Markdown構文なし）のテスト
  it('should handle plain text without markdown syntax', () => {
    const markdown = 'Plain text without any markdown';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('Plain text without any markdown');
  });

  // リストと通常のテキストの混在
  it('should handle mixed list and plain text', () => {
    const markdown = 'Before list\n- Item 1\n- Item 2\nAfter list';
    const html = convertMarkdownToHTML(markdown);
    expect(html).toContain('Before list');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>Item 1</li>');
    expect(html).toContain('<li>Item 2</li>');
    expect(html).toContain('After list');
  });
});
