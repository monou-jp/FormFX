import { FormFxOptions, FXValue, Rule, JSONRule, RuleEditorOptions } from '../types';
import { createRules, runRules, createFunctionTable, sortRules, RULE_ATTRIBUTES } from '../internal/engine';
import { setupEventListener, setupMutationObserver } from '../internal/observe';
import { setupRepeaters } from '../plugins/repeater';
import { DebugPanel } from '../internal/debug/panel';
import type { RuleEditor } from '../editor/RuleEditor';

/** clear / clearOnHide による連鎖的な変化を収束させるための最大評価回数 */
const MAX_EVALUATION_PASSES = 5;

function cloneRules(rules: JSONRule[]): JSONRule[] {
  return JSON.parse(JSON.stringify(rules));
}

/** 永続化データや importRules に渡されたルールの最低限の形式チェック */
function isValidRuleArray(value: unknown): value is JSONRule[] {
  return Array.isArray(value) && value.every(rule =>
    rule !== null &&
    typeof rule === 'object' &&
    typeof rule.if === 'string' &&
    Array.isArray(rule.then) &&
    (rule.else === undefined || Array.isArray(rule.else)) &&
    (rule.id === undefined || typeof rule.id === 'string')
  );
}

export class FormFx {
  private rules: Rule[] = [];
  private options: FormFxOptions;
  private functions: Record<string, (...args: any[]) => FXValue>;
  private cleanupEvents: (() => void) | null = null;
  private cleanupRepeaters: (() => void) | null = null;
  private observer: MutationObserver | null = null;
  private debugPanel: DebugPanel | null = null;
  private isPaused = false;
  private isMounted = false;
  /** ルール再収集時に clear エフェクトの前回結果を引き継ぐためのキャッシュ */
  private lastResults = new WeakMap<HTMLElement, Map<string, boolean>>();

  constructor(private formElement: HTMLElement, options: FormFxOptions = {}) {
    if (!formElement || typeof (formElement as HTMLElement).querySelectorAll !== 'function') {
      throw new TypeError('[FormFx] A form (or container) element is required');
    }

    this.options = {
      disableOnHide: true,
      clearOnHide: false,
      ...options
    };
    if (this.options.rules) {
      this.options.rules = cloneRules(this.options.rules);
    }
    this.functions = createFunctionTable(this.options.functions);

    // 永続化データの読み込み (JSON rulesのみ)
    this.loadPersistedRules();
  }

  mount(): void {
    if (this.isMounted) {
      console.warn('[FormFx] mount() was called on an already mounted instance');
      return;
    }
    this.isMounted = true;

    // 0. Debug Panel の初期化
    if (this.options.debug) {
      this.createDebugPanel();
    }

    // 1. リピーターの初期化（最小件数の行がここで追加される）
    this.setupRepeaters();

    // 2. ルールの初回収集
    this.refreshRules();

    // 3. イベントリスナーの設定
    this.cleanupEvents = setupEventListener(this.formElement, () => this.evaluate());

    // 4. MutationObserverの設定（要素の追加/削除、data-fx-* 属性の動的変更に対応）
    this.observer = setupMutationObserver(this.formElement, () => {
      if (!this.isMounted) return;
      this.setupRepeaters();
      this.refreshRules();
      this.evaluate();
    }, RULE_ATTRIBUTES);

    // 5. 初回評価
    this.evaluate();
  }

  reEvaluate(): void {
    this.evaluate();
  }

  private setupRepeaters(): void {
    if (this.cleanupRepeaters) this.cleanupRepeaters();
    this.cleanupRepeaters = setupRepeaters(this.formElement, () => {
      // DOMが変化した後にルールを再収集して評価
      this.refreshRules();
      this.evaluate();
    });
  }

  private refreshRules(): void {
    // 既存ルールの lastResult を保存
    this.rules.forEach(rule => {
      if (rule.lastResult === undefined) return;
      let map = this.lastResults.get(rule.element);
      if (!map) {
        map = new Map();
        this.lastResults.set(rule.element, map);
      }
      map.set(this.ruleKey(rule), rule.lastResult);
    });

    // attributes ルールと JSON ルールの両方を収集（JSON ルールが優先）
    this.rules = sortRules(createRules(this.formElement, this.options));

    // lastResult を引き継ぐ
    this.rules.forEach(rule => {
      const last = this.lastResults.get(rule.element)?.get(this.ruleKey(rule));
      if (last !== undefined) rule.lastResult = last;
    });
  }

  private ruleKey(rule: Rule): string {
    return `${rule.source}|${rule.id ?? ''}|${rule.type}|${rule.expression}`;
  }

  private evaluate(): void {
    if (this.isPaused) return;

    let result = runRules(this.formElement, this.rules, this.options, this.functions);
    // clear によって値が変わった場合、依存するルールのため再評価する（無限ループ防止のため回数制限）
    for (let pass = 1; result.valuesChanged && pass < MAX_EVALUATION_PASSES; pass++) {
      result = runRules(this.formElement, this.rules, this.options, this.functions);
    }

    if (this.debugPanel) {
      this.debugPanel.update(result.debugInfos);
    }
  }

  /**
   * ルール評価を一時停止する (v0.4)
   */
  pause(): void {
    this.isPaused = true;
  }

  /**
   * ルール評価を再開する (v0.4)
   */
  resume(): void {
    this.isPaused = false;
    this.evaluate();
  }

  /**
   * JSONルールをエクスポートする (v0.4)
   * 返り値はコピーのため、変更しても内部状態には影響しません。
   */
  exportRules(): JSONRule[] {
    return cloneRules(this.options.rules || []);
  }

  /**
   * JSONルールをインポートする (v0.4)
   */
  importRules(rules: JSONRule[]): void {
    if (!isValidRuleArray(rules)) {
      throw new TypeError('[FormFx] importRules() expects an array of rules ({ if: string, then: [] })');
    }
    this.options.rules = cloneRules(rules);
    this.savePersistedRules();
    this.refreshRules();
    this.evaluate();
  }

  /**
   * デバッグパネルの表示/非表示を切り替える (v0.4.1)
   */
  setDebug(enabled: boolean): void {
    this.options.debug = enabled;
    if (enabled) {
      if (!this.debugPanel) {
        this.createDebugPanel();
        // 初回評価を反映させる
        this.evaluate();
      } else {
        this.debugPanel.show();
        this.evaluate();
      }
    } else if (this.debugPanel) {
      this.debugPanel.hide();
    }
  }

  private createDebugPanel(): void {
    this.debugPanel = new DebugPanel();
    if (this.options.persist) {
      this.debugPanel.setPersistInfo(this.options.persist);
    }
  }

  /**
   * Rule Editor を有効化する (v0.4)
   * スタイルは `formfx/editor.css` を別途読み込んでください。
   */
  async enableRuleEditor(options: RuleEditorOptions): Promise<RuleEditor> {
    const { RuleEditor } = await import('../editor/RuleEditor');
    const editor = new RuleEditor(this, options);
    editor.mount();
    return editor;
  }

  private getStorage(): Storage | null {
    const { persist } = this.options;
    if (!persist) return null;
    try {
      if (persist.storage === 'localStorage') return window.localStorage;
      if (persist.storage === 'sessionStorage') return window.sessionStorage;
      console.warn(`[FormFx] Unknown persist storage "${persist.storage}"`);
    } catch (e) {
      // ストレージが利用できない環境（プライベートモード等）
    }
    return null;
  }

  private loadPersistedRules(): void {
    const storage = this.getStorage();
    if (!storage) return;

    try {
      const data = storage.getItem(this.options.persist!.key);
      if (!data) return;
      const parsed = JSON.parse(data);
      if (isValidRuleArray(parsed)) {
        this.options.rules = parsed;
      } else {
        console.warn('[FormFx] Ignored invalid persisted rules');
      }
    } catch (e) {
      console.error('[FormFx] Failed to load persisted rules:', e);
    }
  }

  private savePersistedRules(): void {
    const storage = this.getStorage();
    const { rules } = this.options;
    if (!storage || !rules) return;

    try {
      storage.setItem(this.options.persist!.key, JSON.stringify(rules));
    } catch (e) {
      console.error('[FormFx] Failed to save rules:', e);
    }
  }

  private setRuleDisabled(ruleId: string, disabled: boolean): void {
    this.rules.forEach(r => {
      if (r.id === ruleId && r.source === 'json') {
        r.disabled = disabled;
      }
    });
    if (this.options.rules) {
      this.options.rules.forEach(r => {
        if (r.id === ruleId) r.disabled = disabled;
      });
      this.savePersistedRules();
    }
    this.evaluate();
  }

  /**
   * JSONルールを有効化する
   * @param ruleId
   */
  enableRule(ruleId: string): void {
    this.setRuleDisabled(ruleId, false);
  }

  /**
   * JSONルールを無効化する
   * @param ruleId
   */
  disableRule(ruleId: string): void {
    this.setRuleDisabled(ruleId, true);
  }

  destroy(): void {
    this.isMounted = false;
    if (this.cleanupEvents) this.cleanupEvents();
    if (this.cleanupRepeaters) this.cleanupRepeaters();
    if (this.observer) this.observer.disconnect();
    if (this.debugPanel) this.debugPanel.destroy();

    // イベントリスナーの再解除を確実にするため
    this.cleanupEvents = null;
    this.cleanupRepeaters = null;
    this.observer = null;
    this.debugPanel = null;

    // 適用されたスタイルや属性はリセットせず、「監視を止める」のが destroy の責務
    this.rules = [];
  }
}
