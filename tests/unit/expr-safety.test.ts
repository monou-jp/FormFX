import { describe, it, expect } from 'vitest';
import { tokenize } from '../../src/internal/expr/tokenizer';
import { parse } from '../../src/internal/expr/parser';
import { evaluate } from '../../src/internal/expr/evaluator';
import { createFunctionTable, getDependencies } from '../../src/internal/engine';

const run = (expr: string, global: Record<string, any> = {}, row?: Record<string, any>) =>
  evaluate(parse(tokenize(expr)), {
    global: Object.assign(Object.create(null), global),
    row,
    functions: createFunctionTable()
  });

describe('Expression parser robustness', () => {
  it('rejects trailing tokens instead of silently ignoring them', () => {
    expect(() => parse(tokenize('a == 1 b'))).toThrow(/Unexpected token/);
    expect(() => parse(tokenize('a == 1)'))).toThrow(/Unexpected token/);
  });

  it('rejects empty and incomplete expressions with a clear error', () => {
    expect(() => parse(tokenize(''))).toThrow(/Empty expression/);
    expect(() => parse(tokenize('a =='))).toThrow(/Unexpected end/);
    expect(() => parse(tokenize('in(a, '))).toThrow();
    expect(() => parse(tokenize('(a'))).toThrow(/Expected \)/);
  });

  it('rejects unterminated strings and invalid references', () => {
    expect(() => tokenize("a == 'abc")).toThrow(/Unterminated string/);
    expect(() => tokenize('#')).toThrow();
    expect(() => tokenize('@foo.bar')).toThrow(/@row/);
    expect(() => tokenize('a = 1')).toThrow(/Unexpected character/);
  });

  it('limits nesting depth and expression length', () => {
    expect(() => parse(tokenize('('.repeat(150) + '1' + ')'.repeat(150)))).toThrow(/nested too deeply/);
    expect(() => tokenize('a'.repeat(5000))).toThrow(/too long/);
  });
});

describe('Expression language features', () => {
  it('supports double-quoted strings and escapes', () => {
    expect(run('s == "it\'s"', { s: "it's" })).toBe(true);
    expect(run("s == 'it\\'s'", { s: "it's" })).toBe(true);
  });

  it('supports unary minus, null literal and strict equality', () => {
    expect(run('n > -1', { n: 0 })).toBe(true);
    expect(run('-n == -5', { n: 5 })).toBe(true);
    expect(run('v == null', { v: null })).toBe(true);
    expect(run("n === '5'", { n: 5 })).toBe(false);
    expect(run("n == '5'", { n: 5 })).toBe(true);
    expect(run("n !== '5'", { n: 5 })).toBe(true);
  });

  it('keeps operator precedence', () => {
    expect(run('1 + 2 * 3 == 7')).toBe(true);
    expect(run('!false && 1 < 2 || false')).toBe(true);
  });

  it('ignores string tokens that look like operators', () => {
    expect(run("s == '||'", { s: '||' })).toBe(true);
  });

  it('extracts dependencies', () => {
    expect(getDependencies(parse(tokenize("#a == 1 && in(@row.b, [c])")))).toEqual({ global: ['a', 'c'], row: ['b'] });
  });
});

describe('Sandbox', () => {
  it('does not expose Object.prototype functions', () => {
    expect(() => run("constructor('x')")).toThrow(/Unknown function/);
    expect(() => run('toString()')).toThrow(/Unknown function/);
    expect(() => run('hasOwnProperty(a)')).toThrow(/Unknown function/);
    expect(() => run('__defineGetter__(a, b)')).toThrow(/Unknown function/);
  });

  it('does not leak prototype properties through identifiers', () => {
    expect(run('__proto__')).toBe(null);
    expect(run('constructor')).toBe(null);
    expect(run('@row.__proto__', {}, {})).toBe(null);
  });
});

describe('Built-in functions', () => {
  it('in()', () => {
    expect(run("in(t, ['a', 'b'])", { t: 'a' })).toBe(true);
    expect(run("in(t, ['a', 'b'])", { t: 'c' })).toBe(false);
  });

  it('contains() works with strings and arrays', () => {
    expect(run("contains(s, 'ell')", { s: 'hello' })).toBe(true);
    expect(run("contains(tags, 'red')", { tags: ['red', 'blue'] })).toBe(true);
    expect(run("contains(tags, 'green')", { tags: ['red', 'blue'] })).toBe(false);
    expect(run("contains(n, 'x')", { n: null })).toBe(false);
  });

  it('empty() and len()', () => {
    expect(run('empty(v)', { v: '' })).toBe(true);
    expect(run('empty(v)', { v: '   ' })).toBe(true);
    expect(run('empty(v)', { v: null })).toBe(true);
    expect(run('empty(v)', { v: [] })).toBe(true);
    expect(run('empty(v)', { v: 'a' })).toBe(false);
    expect(run('empty(v)', { v: 0 })).toBe(false);
    expect(run('len(v) >= 3', { v: 'abc' })).toBe(true);
    expect(run('len(v)', { v: ['a', 'b'] })).toBe(2);
    expect(run('len(v)', { v: null })).toBe(0);
  });

  it('startsWith() / endsWith()', () => {
    expect(run("startsWith(s, '03')", { s: '03-1234' })).toBe(true);
    expect(run("endsWith(s, '.jp')", { s: 'example.jp' })).toBe(true);
    expect(run("endsWith(s, '.jp')", { s: null })).toBe(false);
  });

  it('allows custom functions and rejects invalid names', () => {
    const functions = createFunctionTable({ isAdult: (age) => Number(age) >= 18, 'bad name': () => true });
    const ctx = { global: Object.assign(Object.create(null), { age: '20' }), functions };
    expect(evaluate(parse(tokenize('isAdult(age)')), ctx)).toBe(true);
    expect(functions['bad name']).toBeUndefined();
  });
});
