import { Token } from '../../types';

/** 式の最大長。異常に長い入力による負荷を防ぐ */
export const MAX_EXPRESSION_LENGTH = 2000;

const ID_CHAR = /[a-zA-Z0-9_-]/;
const WORD = /^[a-zA-Z_][a-zA-Z0-9_]*/;
const THREE_CHAR_OPS = ['===', '!=='];
const TWO_CHAR_OPS = ['==', '!=', '>=', '<=', '&&', '||'];
const ONE_CHAR_OPS = ['!', '<', '>', '+', '-', '*', '/', '%'];

export function tokenize(input: string): Token[] {
  if (typeof input !== 'string') {
    throw new Error('Expression must be a string');
  }
  if (input.length > MAX_EXPRESSION_LENGTH) {
    throw new Error(`Expression is too long (max ${MAX_EXPRESSION_LENGTH} characters)`);
  }

  const tokens: Token[] = [];
  let current = 0;

  const readIdChars = (): string => {
    let value = '';
    while (current < input.length && ID_CHAR.test(input[current])) {
      value += input[current];
      current++;
    }
    return value;
  };

  while (current < input.length) {
    const char = input[current];

    if (/\s/.test(char)) {
      current++;
      continue;
    }

    if (char === '(' || char === ')') {
      tokens.push({ type: 'PAREN', value: char });
      current++;
      continue;
    }

    if (char === '[' || char === ']') {
      tokens.push({ type: 'BRACKET', value: char });
      current++;
      continue;
    }

    if (char === ',') {
      tokens.push({ type: 'COMMA', value: char });
      current++;
      continue;
    }

    // #id（ハイフンを含むIDも可）
    if (char === '#') {
      const start = current;
      current++;
      const value = readIdChars();
      if (!value) {
        throw new Error(`Expected identifier after "#" at position ${start}`);
      }
      tokens.push({ type: 'IDENTIFIER', value });
      continue;
    }

    // @row.fieldName
    if (char === '@') {
      const start = current;
      current++;
      const scope = readIdChars();
      if (scope !== 'row' || input[current] !== '.') {
        throw new Error(`Unsupported reference at position ${start} (only "@row.<field>" is supported)`);
      }
      current++; // skip .
      const field = readIdChars();
      if (!field) {
        throw new Error(`Expected field name after "@row." at position ${start}`);
      }
      tokens.push({ type: 'IDENTIFIER', value: `@row.${field}` });
      continue;
    }

    if (/[0-9]/.test(char)) {
      const match = input.slice(current).match(/^[0-9]+(\.[0-9]+)?/)!;
      tokens.push({ type: 'NUMBER', value: match[0] });
      current += match[0].length;
      continue;
    }

    // 文字列リテラル（シングル/ダブルクォート、バックスラッシュエスケープ対応）
    if (char === "'" || char === '"') {
      const quote = char;
      const start = current;
      let value = '';
      let closed = false;
      current++; // skip opening quote
      while (current < input.length) {
        const c = input[current];
        if (c === '\\' && current + 1 < input.length) {
          value += input[current + 1];
          current += 2;
          continue;
        }
        if (c === quote) {
          closed = true;
          current++;
          break;
        }
        value += c;
        current++;
      }
      if (!closed) {
        throw new Error(`Unterminated string starting at position ${start}`);
      }
      tokens.push({ type: 'STRING', value });
      continue;
    }

    // Operators（長いものから順に判定）
    const three = input.slice(current, current + 3);
    if (THREE_CHAR_OPS.includes(three)) {
      tokens.push({ type: 'OPERATOR', value: three });
      current += 3;
      continue;
    }
    const two = input.slice(current, current + 2);
    if (TWO_CHAR_OPS.includes(two)) {
      tokens.push({ type: 'OPERATOR', value: two });
      current += 2;
      continue;
    }
    if (ONE_CHAR_OPS.includes(char)) {
      tokens.push({ type: 'OPERATOR', value: char });
      current++;
      continue;
    }

    // Identifiers（関数名、または name/id 参照）
    const idMatch = input.slice(current).match(WORD);
    if (idMatch) {
      const word = idMatch[0];
      if (word === 'true' || word === 'false') {
        tokens.push({ type: 'BOOLEAN', value: word });
      } else if (word === 'null') {
        tokens.push({ type: 'NULL', value: word });
      } else {
        tokens.push({ type: 'IDENTIFIER', value: word });
      }
      current += word.length;
      continue;
    }

    throw new Error(`Unexpected character: ${char} at position ${current}`);
  }

  return tokens;
}
