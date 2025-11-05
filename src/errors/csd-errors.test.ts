/**
 * CSDエラークラスのテスト
 */

import { describe, it, expect } from 'vitest';
import {
  CSDError,
  CSDParseError,
  CSDSemanticError,
  CSDLayoutError,
  CSDRenderError,
} from './csd-errors';
import type { SourcePosition } from '../ast';

describe('CSDError', () => {
  it('should create an instance with message', () => {
    const error = new CSDError('Test error');
    expect(error.message).toBe('Test error');
    expect(error.name).toBe('CSDError');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CSDError);
  });

  it('should create an instance with position', () => {
    const position: SourcePosition = { line: 5, column: 10 };
    const error = new CSDError('Test error', position);
    expect(error.message).toBe('Test error');
    expect(error.position).toEqual(position);
    expect(error.position?.line).toBe(5);
    expect(error.position?.column).toBe(10);
  });

  it('should format message without file', () => {
    const error = new CSDError('Test error');
    const formatted = error.formatMessage();
    expect(formatted).toContain('Error: CSDError Test error');
  });

  it('should format message with position and file', () => {
    const position: SourcePosition = { line: 5, column: 10 };
    const error = new CSDError('Test error', position);
    const formatted = error.formatMessage('test.csd');
    expect(formatted).toContain('Error: CSDError Test error');
    expect(formatted).toContain('in "test.csd" (line 5, column 10)');
  });

  it('should format message with position but without file', () => {
    const position: SourcePosition = { line: 3, column: 7 };
    const error = new CSDError('Test error', position);
    const formatted = error.formatMessage();
    expect(formatted).toContain('Error: CSDError Test error');
    expect(formatted).toContain('in "<unknown>" (line 3, column 7)');
  });
});

describe('CSDParseError', () => {
  it('should create an instance with message', () => {
    const error = new CSDParseError('Parse error');
    expect(error.message).toBe('Parse error');
    expect(error.name).toBe('CSDParseError');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CSDError);
    expect(error).toBeInstanceOf(CSDParseError);
  });

  it('should create an instance with position', () => {
    const position: SourcePosition = { line: 2, column: 5 };
    const error = new CSDParseError('Parse error', position);
    expect(error.position).toEqual(position);
  });

  it('should create an instance with yamlError', () => {
    const yamlError = new Error('YAML syntax error');
    const error = new CSDParseError('Parse error', undefined, yamlError);
    expect(error.yamlError).toBe(yamlError);
  });

  it('should create an instance with all parameters', () => {
    const position: SourcePosition = { line: 1, column: 1 };
    const yamlError = new Error('YAML syntax error');
    const error = new CSDParseError('Parse error', position, yamlError);
    expect(error.message).toBe('Parse error');
    expect(error.position).toEqual(position);
    expect(error.yamlError).toBe(yamlError);
  });
});

describe('CSDSemanticError', () => {
  it('should create an instance with message', () => {
    const error = new CSDSemanticError('Semantic error');
    expect(error.message).toBe('Semantic error');
    expect(error.name).toBe('CSDSemanticError');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CSDError);
    expect(error).toBeInstanceOf(CSDSemanticError);
  });

  it('should create an instance with position', () => {
    const position: SourcePosition = { line: 10, column: 15 };
    const error = new CSDSemanticError('Semantic error', position);
    expect(error.position).toEqual(position);
  });
});

describe('CSDLayoutError', () => {
  it('should create an instance with message', () => {
    const error = new CSDLayoutError('Layout error');
    expect(error.message).toBe('Layout error');
    expect(error.name).toBe('CSDLayoutError');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CSDError);
    expect(error).toBeInstanceOf(CSDLayoutError);
  });

  it('should create an instance with layoutEngine', () => {
    const error = new CSDLayoutError('Layout error', undefined, 'elk');
    expect(error.layoutEngine).toBe('elk');
  });

  it('should create an instance with all parameters', () => {
    const position: SourcePosition = { line: 20, column: 5 };
    const error = new CSDLayoutError('Layout error', position, 'dagre');
    expect(error.message).toBe('Layout error');
    expect(error.position).toEqual(position);
    expect(error.layoutEngine).toBe('dagre');
  });
});

describe('CSDRenderError', () => {
  it('should create an instance with message', () => {
    const error = new CSDRenderError('Render error');
    expect(error.message).toBe('Render error');
    expect(error.name).toBe('CSDRenderError');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(CSDError);
    expect(error).toBeInstanceOf(CSDRenderError);
  });

  it('should create an instance with position', () => {
    const position: SourcePosition = { line: 15, column: 20 };
    const error = new CSDRenderError('Render error', position);
    expect(error.position).toEqual(position);
  });
});
