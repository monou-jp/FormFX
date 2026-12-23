import { ASTNode, FXValue, EvaluationContext } from '../../types';

const hasOwn = (obj: object | undefined, key: string): boolean =>
  !!obj && Object.prototype.hasOwnProperty.call(obj, key);

export function evaluate(node: ASTNode, context: EvaluationContext): FXValue {
  switch (node.type) {
    case 'Literal':
      return node.value;

    case 'Identifier': {
      if (node.name.startsWith('@row.')) {
        const fieldName = node.name.substring(5);
        return hasOwn(context.row, fieldName) ? context.row![fieldName] ?? null : null;
      }
      return hasOwn(context.global, node.name) ? context.global[node.name] ?? null : null;
    }

    case 'UnaryExpression': {
      const value = evaluate(node.argument, context);
      if (node.operator === '!') return !value;
      if (node.operator === '-') return -(value as any);
      throw new Error(`Unknown unary operator: ${(node as any).operator}`);
    }

    case 'BinaryExpression': {
      const left = evaluate(node.left, context) as any;
      const right = evaluate(node.right, context) as any;
      switch (node.operator) {
        case '==': return left == right;
        case '!=': return left != right;
        case '===': return left === right;
        case '!==': return left !== right;
        case '>': return left > right;
        case '>=': return left >= right;
        case '<': return left < right;
        case '<=': return left <= right;
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return left / right;
        case '%': return left % right;
      }
      throw new Error(`Unknown binary operator: ${node.operator}`);
    }

    case 'LogicalExpression': {
      const left = evaluate(node.left, context);
      if (node.operator === '&&') {
        return left && evaluate(node.right, context);
      }
      if (node.operator === '||') {
        return left || evaluate(node.right, context);
      }
      throw new Error(`Unknown logical operator: ${(node as any).operator}`);
    }

    case 'CallExpression': {
      // プロトタイプ経由の関数（constructor, toString 等）を呼べないよう own property のみ許可
      const func = hasOwn(context.functions, node.callee) ? context.functions[node.callee] : undefined;
      if (typeof func !== 'function') {
        throw new Error(`Unknown function: ${node.callee}`);
      }
      const args = node.arguments.map((arg: ASTNode) => evaluate(arg, context));
      const result = func(...args);
      return result === undefined ? null : result;
    }

    case 'ArrayExpression': {
      return node.elements.map((el: ASTNode) => evaluate(el, context));
    }

    default:
      throw new Error(`Unknown AST node type: ${(node as any).type}`);
  }
}
