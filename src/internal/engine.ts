import { ASTNode, DebugInfo, EffectType, EvaluationContext, FormFxOptions, FXValue, JSONEffect, JSONRule, Rule, RuleDependencies } from '../types';
import { applyClear, applyDisabled, applyRequired, applyShow } from './dom/effects';
import { attrEscape } from './dom/select';
import { getFieldInput, getInputValue, resolveValue } from './dom/value';
import { evaluate } from './expr/evaluator';
import { parse } from './expr/parser';
import { tokenize } from './expr/tokenizer';

/** data-fx-* 属性として利用できるエフェクト */
export const ATTRIBUTE_EFFECTS: EffectType[] = ['show', 'hide', 'required', 'disabled', 'enable', 'clear'];
export const RULE_ATTRIBUTES = ATTRIBUTE_EFFECTS.map(type => `data-fx-${type}`);

const VALID_JSON_EFFECT_KEYS = new Set(['show', 'hide', 'require', 'required', 'disabled', 'enable', 'clear']);

/** 式文字列を AST に変換する（構文エラー時は例外） */
export function compile(expression: string): ASTNode {
  return parse(tokenize(expression));
}

function negate(ast: ASTNode): ASTNode {
  return { type: 'UnaryExpression', operator: '!', argument: ast };
}

export function createRules(formElement: HTMLElement, options: FormFxOptions = {}): Rule[] {
  const rules: Rule[] = [];

  // 1. attributes ルール
  ATTRIBUTE_EFFECTS.forEach(attrType => {
    const attrName = `data-fx-${attrType}`;
    const elements = formElement.querySelectorAll<HTMLElement>(`[${attrName}]`);

    elements.forEach(el => {
      const expression = el.getAttribute(attrName) || '';
      try {
        let ast = compile(expression);
        let type = attrType;
        // data-fx-hide は show の否定として扱う
        if (type === 'hide') {
          type = 'show';
          ast = negate(ast);
        }
        rules.push({
          element: el,
          type,
          expression: attrType === 'hide' ? `!(${expression})` : expression,
          ast,
          deps: getDependencies(ast),
          source: 'attribute'
        });
      } catch (e) {
        console.warn(`[FormFx] Failed to parse expression "${expression}" for ${attrName}:`, e);
      }
    });
  });

  // 2. JSON rules
  if (Array.isArray(options.rules)) {
    options.rules.forEach(jsonRule => {
      try {
        if (!jsonRule || typeof jsonRule.if !== 'string') {
          throw new Error('"if" must be a string');
        }
        const ast = compile(jsonRule.if);

        const addEffectRules = (effects: JSONEffect[] | undefined, isElse: boolean) => {
          if (!Array.isArray(effects)) return;
          effects.forEach(effect => {
            if (!effect || typeof effect !== 'object') return;
            Object.entries(effect).forEach(([key, selector]) => {
              if (typeof selector !== 'string' || !selector) return;
              if (!VALID_JSON_EFFECT_KEYS.has(key)) {
                console.warn(`[FormFx] Unknown effect "${key}" in JSON rule`, jsonRule);
                return;
              }
              let type = (key === 'require' ? 'required' : key) as EffectType;
              let expression = jsonRule.if;
              let finalAst = ast;

              if (type === 'hide') {
                type = 'show';
                finalAst = negate(ast);
                expression = `!(${jsonRule.if})`;
              }

              if (isElse) {
                finalAst = negate(finalAst);
                expression = `!(${expression})`;
              }

              let elements: NodeListOf<HTMLElement>;
              try {
                elements = formElement.querySelectorAll<HTMLElement>(selector);
              } catch (e) {
                console.warn(`[FormFx] Invalid selector "${selector}" in JSON rule`, jsonRule);
                return;
              }
              const deps = getDependencies(finalAst);
              elements.forEach(el => {
                rules.push({
                  id: jsonRule.id,
                  element: el,
                  type,
                  expression,
                  ast: finalAst,
                  deps,
                  source: 'json',
                  rawRule: jsonRule,
                  disabled: jsonRule.disabled // v0.4
                });
              });
            });
          });
        };

        addEffectRules(jsonRule.then, false);
        addEffectRules(jsonRule.else, true);
      } catch (e) {
        console.warn(`[FormFx] Failed to parse JSON rule:`, jsonRule, e);
      }
    });
  }

  return rules;
}

/**
 * 依存しているフィールド（#id または @row.field）をASTから抽出する
 */
export function getDependencies(ast: ASTNode): RuleDependencies {
  const global = new Set<string>();
  const row = new Set<string>();

  function traverse(node: ASTNode) {
    if (node.type === 'Identifier') {
      if (node.name.startsWith('@row.')) {
        row.add(node.name.substring(5));
      } else {
        global.add(node.name);
      }
    } else if (node.type === 'BinaryExpression' || node.type === 'LogicalExpression') {
      traverse(node.left);
      traverse(node.right);
    } else if (node.type === 'UnaryExpression') {
      traverse(node.argument);
    } else if (node.type === 'CallExpression') {
      node.arguments.forEach(traverse);
    } else if (node.type === 'ArrayExpression') {
      node.elements.forEach(traverse);
    }
  }

  traverse(ast);
  return {
    global: Array.from(global),
    row: Array.from(row)
  };
}

const isEmpty = (val: FXValue): boolean =>
  val === null || val === undefined || (typeof val === 'string' && val.trim() === '') || (Array.isArray(val) && val.length === 0);

export const BUILTIN_FUNCTIONS: Record<string, (...args: any[]) => FXValue> = {
  /** val が list に含まれるか: in(#type, ['a', 'b']) */
  in: (val, list) => {
    if (!Array.isArray(list)) return false;
    return list.includes(val);
  },
  /** 文字列の部分一致、または配列（チェックボックスグループ等）の要素判定 */
  contains: (val, sub) => {
    if (typeof val === 'string') return sub !== null && sub !== undefined && val.includes(String(sub));
    if (Array.isArray(val)) return val.includes(sub);
    return false;
  },
  /** null / 空文字 / 空白のみ / 空配列 なら true */
  empty: (val) => isEmpty(val),
  /** 文字列または配列の長さ */
  len: (val) => {
    if (typeof val === 'string' || Array.isArray(val)) return val.length;
    return 0;
  },
  startsWith: (val, prefix) => typeof val === 'string' && prefix !== null && prefix !== undefined && val.startsWith(String(prefix)),
  endsWith: (val, suffix) => typeof val === 'string' && suffix !== null && suffix !== undefined && val.endsWith(String(suffix))
};

/** 組み込み関数とユーザー定義関数をマージした関数テーブル（プロトタイプなし） */
export function createFunctionTable(custom?: FormFxOptions['functions']): Record<string, (...args: any[]) => FXValue> {
  const table: Record<string, (...args: any[]) => FXValue> = Object.create(null);
  Object.keys(BUILTIN_FUNCTIONS).forEach(name => { table[name] = BUILTIN_FUNCTIONS[name]; });
  if (custom) {
    Object.keys(custom).forEach(name => {
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name) || typeof custom[name] !== 'function') {
        console.warn(`[FormFx] Ignored invalid custom function "${name}"`);
        return;
      }
      table[name] = custom[name];
    });
  }
  return table;
}

/** ルールを適用する順序。show を先に処理し、非表示状態を確定させてから disabled 等を適用する */
const EFFECT_ORDER: Record<EffectType, number> = { show: 0, hide: 0, required: 1, disabled: 2, enable: 2, clear: 3 };

export function sortRules(rules: Rule[]): Rule[] {
  return rules
    .map((rule, index) => ({ rule, index }))
    .sort((a, b) => (EFFECT_ORDER[a.rule.type] - EFFECT_ORDER[b.rule.type]) || (a.index - b.index))
    .map(x => x.rule);
}

export interface RunResult {
  debugInfos: DebugInfo[];
  /** クリア処理などで値が変化したか（再評価が必要か） */
  valuesChanged: boolean;
}

export function runRules(
  formElement: HTMLElement,
  rules: Rule[],
  options: FormFxOptions,
  functions: Record<string, (...args: any[]) => FXValue> = createFunctionTable(options.functions)
): RunResult {
  const debugInfos: DebugInfo[] = [];
  let valuesChanged = false;

  // コンテキスト（値の辞書）を作成。プロトタイプ汚染を避けるため null プロトタイプを使用
  const globalContext: Record<string, FXValue> = Object.create(null);
  rules.forEach(rule => {
    rule.deps.global.forEach(id => {
      if (!(id in globalContext)) {
        globalContext[id] = resolveValue(formElement, id);
      }
    });
  });

  const baseEvalContext: EvaluationContext = {
    global: globalContext,
    functions
  };

  // 同じ要素・同じエフェクトに JSON ルールがある場合、属性ルールは無視する
  const jsonOverrides = new Map<HTMLElement, Set<EffectType>>();
  rules.forEach(rule => {
    if (rule.source !== 'json') return;
    if (!jsonOverrides.has(rule.element)) jsonOverrides.set(rule.element, new Set());
    jsonOverrides.get(rule.element)!.add(rule.type);
  });

  rules.forEach(rule => {
    if (rule.disabled) {
      if (options.debug) {
        debugInfos.push({ rule, result: false, elements: [rule.element] });
      }
      return;
    }

    if (rule.source === 'attribute' && jsonOverrides.get(rule.element)?.has(rule.type)) return;

    try {
      // row context の構築
      let rowContext: Record<string, FXValue> | undefined = undefined;
      const rowItem = rule.element.closest('[data-fx-item]');
      if (rowItem) {
        rowContext = Object.create(null) as Record<string, FXValue>;
        rule.deps.row.forEach(fieldName => {
          const fieldEl = rowItem.querySelector(`[data-fx-field="${attrEscape(fieldName)}"]`);
          const input = fieldEl ? getFieldInput(fieldEl) : null;
          rowContext![fieldName] = input ? getInputValue(input, rowItem) : null;
        });
      }

      const evalContext: EvaluationContext = {
        ...baseEvalContext,
        row: rowContext
      };

      const boolResult = !!evaluate(rule.ast, evalContext);

      if (options.debug) {
        debugInfos.push({
          rule,
          result: boolResult,
          elements: [rule.element]
        });
        console.debug(`[FormFx Debug] Rule: ${rule.type}="${rule.expression}" (source: ${rule.source}, result: ${boolResult})`, {
          element: rule.element,
          result: boolResult,
          context: evalContext
        });
      }

      switch (rule.type) {
        case 'show':
          if (applyShow(rule.element, boolResult, options)) valuesChanged = true;
          break;
        case 'required':
          applyRequired(rule.element, boolResult);
          break;
        case 'disabled':
          applyDisabled(rule.element, boolResult, options);
          break;
        case 'enable':
          applyDisabled(rule.element, !boolResult, options);
          break;
        case 'clear':
          // 変化した瞬間（false -> true）のみクリア
          if (boolResult && rule.lastResult === false) {
            if (applyClear(rule.element)) valuesChanged = true;
          }
          break;
      }

      rule.lastResult = boolResult;

    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      if (options.debug) {
        debugInfos.push({
          rule,
          result: 'error',
          error: errorMsg,
          elements: [rule.element]
        });
        console.warn(`[FormFx Debug] Evaluation failed: "${rule.expression}"`, e);
      } else {
        console.warn(`[FormFx] Failed to evaluate expression "${rule.expression}":`, e);
      }
    }
  });

  return { debugInfos, valuesChanged };
}
