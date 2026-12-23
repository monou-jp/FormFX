import { ASTNode, Token } from '../../types';

/** ネストの最大深さ。深すぎる式によるスタックオーバーフローを防ぐ */
const MAX_DEPTH = 100;

const COMPARISON_OPS = ['==', '!=', '===', '!==', '>', '>=', '<', '<='];
const ADDITIVE_OPS = ['+', '-'];
const MULTIPLICATIVE_OPS = ['*', '/', '%'];
const UNARY_OPS = ['!', '-'];

/**
 * 簡易的な再帰下降構文解析器
 * 優先順位 (低い順):
 * 1. Logical OR (||)
 * 2. Logical AND (&&)
 * 3. Comparison (==, !=, ===, !==, >, >=, <, <=)
 * 4. Additive (+, -)
 * 5. Multiplicative (*, /, %)
 * 6. Unary (!, -)
 * 7. Primary (Identifier, Literal, Call, Array, Parentheses)
 */
export function parse(tokens: Token[]): ASTNode {
  let current = 0;
  let depth = 0;

  if (tokens.length === 0) {
    throw new Error('Empty expression');
  }

  const peek = (): Token | undefined => tokens[current];
  const peekOperator = (ops: string[]): string | null => {
    const token = peek();
    return token && token.type === 'OPERATOR' && ops.includes(token.value) ? token.value : null;
  };

  function enter(): void {
    if (++depth > MAX_DEPTH) {
      throw new Error('Expression is nested too deeply');
    }
  }

  function walk(): ASTNode {
    enter();
    try {
      return parseLogicalOr();
    } finally {
      depth--;
    }
  }

  function parseLogicalOr(): ASTNode {
    let node = parseLogicalAnd();
    while (peekOperator(['||'])) {
      current++;
      const right = parseLogicalAnd();
      node = { type: 'LogicalExpression', operator: '||', left: node, right };
    }
    return node;
  }

  function parseLogicalAnd(): ASTNode {
    let node = parseComparison();
    while (peekOperator(['&&'])) {
      current++;
      const right = parseComparison();
      node = { type: 'LogicalExpression', operator: '&&', left: node, right };
    }
    return node;
  }

  const parseMultiplicative = (): ASTNode => parseBinary(MULTIPLICATIVE_OPS, parseUnary);
  const parseAdditive = (): ASTNode => parseBinary(ADDITIVE_OPS, parseMultiplicative);
  const parseComparison = (): ASTNode => parseBinary(COMPARISON_OPS, parseAdditive);

  function parseBinary(ops: string[], next: () => ASTNode): ASTNode {
    let node = next();
    let operator: string | null;
    while ((operator = peekOperator(ops))) {
      current++;
      const right = next();
      node = { type: 'BinaryExpression', operator, left: node, right };
    }
    return node;
  }

  function parseUnary(): ASTNode {
    const operator = peekOperator(UNARY_OPS) as '!' | '-' | null;
    if (operator) {
      current++;
      enter();
      try {
        return { type: 'UnaryExpression', operator, argument: parseUnary() };
      } finally {
        depth--;
      }
    }
    return parsePrimary();
  }

  function parseList(closeType: Token['type'], close: string, context: string): ASTNode[] {
    const items: ASTNode[] = [];
    if (peek()?.type === closeType && peek()?.value === close) {
      current++;
      return items;
    }
    while (true) {
      items.push(walk());
      const token = peek();
      if (token?.type === 'COMMA') {
        current++;
        continue;
      }
      if (token?.type === closeType && token.value === close) {
        current++;
        return items;
      }
      throw new Error(`Expected , or ${close} in ${context}`);
    }
  }

  function parsePrimary(): ASTNode {
    const token = peek();
    if (!token) {
      throw new Error('Unexpected end of expression');
    }

    if (token.type === 'PAREN' && token.value === '(') {
      current++;
      const node = walk();
      const close = peek();
      if (!close || close.type !== 'PAREN' || close.value !== ')') {
        throw new Error('Expected )');
      }
      current++;
      return node;
    }

    if (token.type === 'IDENTIFIER') {
      current++;
      // 関数呼び出し: name(arg1, arg2)
      const next = peek();
      if (next?.type === 'PAREN' && next.value === '(') {
        if (token.value.startsWith('@')) {
          throw new Error(`"${token.value}" is not a function`);
        }
        current++; // skip (
        const args = parseList('PAREN', ')', `function call "${token.value}"`);
        return { type: 'CallExpression', callee: token.value, arguments: args };
      }
      return { type: 'Identifier', name: token.value };
    }

    if (token.type === 'BRACKET' && token.value === '[') {
      current++; // skip [
      const elements = parseList('BRACKET', ']', 'array literal');
      return { type: 'ArrayExpression', elements };
    }

    if (token.type === 'NUMBER') {
      current++;
      return { type: 'Literal', value: parseFloat(token.value) };
    }

    if (token.type === 'STRING') {
      current++;
      return { type: 'Literal', value: token.value };
    }

    if (token.type === 'BOOLEAN') {
      current++;
      return { type: 'Literal', value: token.value === 'true' };
    }

    if (token.type === 'NULL') {
      current++;
      return { type: 'Literal', value: null };
    }

    throw new Error(`Unexpected token: ${token.value}`);
  }

  const ast = walk();
  if (current < tokens.length) {
    throw new Error(`Unexpected token: ${tokens[current].value}`);
  }
  return ast;
}
