import type { FormFx } from '../core/FormFx';
import { RuleEditorOptions, JSONRule, JSONEffect } from '../types';
import { escapeHtml } from '../internal/dom/html';
import { compile } from '../internal/engine';

const EFFECT_TYPES: { value: keyof JSONEffect; label: string }[] = [
  { value: 'show', label: 'show' },
  { value: 'hide', label: 'hide' },
  { value: 'required', label: 'require' },
  { value: 'disabled', label: 'disabled' },
  { value: 'enable', label: 'enable' },
  { value: 'clear', label: 'clear' }
];

type EffectList = 'then' | 'else';

export class RuleEditor {
  private container: HTMLElement;
  private activeRuleIndex: number | null = null;
  /** 編集中のルール（Save するまで FormFx には反映しない） */
  private rules: JSONRule[] = [];
  private error: string | null = null;

  constructor(
    private fx: FormFx,
    private options: RuleEditorOptions
  ) {
    if (!options || !options.mount) {
      throw new TypeError('[FormFx] RuleEditor requires a "mount" element');
    }
    this.container = document.createElement('div');
    this.container.className = 'formfx-editor';
    this.container.addEventListener('click', this.handleClick);
  }

  mount(): void {
    this.rules = this.fx.exportRules();
    this.options.mount.appendChild(this.container);
    this.render();
  }

  destroy(): void {
    this.container.removeEventListener('click', this.handleClick);
    this.container.remove();
  }

  /** イベント委譲で全ボタンを処理する */
  private handleClick = (e: Event) => {
    const target = (e.target as Element | null)?.closest<HTMLElement>('[data-action]');
    if (!target || !this.container.contains(target)) return;
    const action = target.dataset.action;

    switch (action) {
      case 'add-rule':
        this.addRule();
        break;
      case 'select-rule':
        this.syncForm();
        this.activeRuleIndex = Number(target.dataset.index);
        this.error = null;
        this.render();
        break;
      case 'save-rule':
        this.saveRule();
        break;
      case 'delete-rule':
        this.deleteRule();
        break;
      case 'add-effect':
        this.addEffect(target.dataset.list as EffectList);
        break;
      case 'remove-effect':
        this.removeEffect(target.dataset.list as EffectList, Number(target.dataset.index));
        break;
    }
  };

  private get activeRule(): JSONRule | null {
    return this.activeRuleIndex !== null ? this.rules[this.activeRuleIndex] ?? null : null;
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="formfx-editor-header">
        <div class="formfx-editor-title">FormFx Rule Editor</div>
        <div class="formfx-editor-actions">
          <button type="button" class="formfx-btn formfx-btn-primary" data-action="add-rule">+ Add Rule</button>
        </div>
      </div>
      <div class="formfx-editor-body">
        <div class="formfx-rule-list">${this.renderRuleList()}</div>
        <div class="formfx-rule-form">${this.renderRuleForm()}</div>
      </div>
    `;
  }

  private renderRuleList(): string {
    return this.rules.map((rule, index) => `
      <div class="formfx-rule-item ${this.activeRuleIndex === index ? 'active' : ''}" data-action="select-rule" data-index="${index}">
        <div class="formfx-rule-item-id">${escapeHtml(rule.id || '(no id)')}</div>
        <div class="formfx-rule-item-expr">if: ${escapeHtml(rule.if)}</div>
      </div>
    `).join('') || '<div class="formfx-empty-state">No rules defined</div>';
  }

  private renderRuleForm(): string {
    const rule = this.activeRule;
    if (!rule) {
      return '<div class="formfx-empty-state">Select a rule to edit</div>';
    }

    return `
      <div class="formfx-field-group">
        <label class="formfx-label">Rule ID</label>
        <input type="text" class="formfx-input" data-field="id" value="${escapeHtml(rule.id || '')}">
      </div>
      <div class="formfx-field-group">
        <label class="formfx-label">If Condition (DSL)</label>
        <textarea class="formfx-textarea" data-field="if" rows="3">${escapeHtml(rule.if)}</textarea>
      </div>

      <div class="formfx-field-group">
        <label class="formfx-label">Then Effects</label>
        <div>${this.renderEffectList('then', rule.then)}</div>
        <button type="button" class="formfx-btn" data-action="add-effect" data-list="then">+ Add Effect</button>
      </div>

      <div class="formfx-field-group">
        <label class="formfx-label">Else Effects (Optional)</label>
        <div>${this.renderEffectList('else', rule.else || [])}</div>
        <button type="button" class="formfx-btn" data-action="add-effect" data-list="else">+ Add Effect</button>
      </div>

      ${this.error ? `<div class="formfx-error" role="alert">${escapeHtml(this.error)}</div>` : ''}

      <div style="margin-top: 40px; display: flex; justify-content: space-between;">
        <button type="button" class="formfx-btn formfx-btn-primary" data-action="save-rule">Save Changes</button>
        <button type="button" class="formfx-btn formfx-btn-danger" data-action="delete-rule">Delete Rule</button>
      </div>

      <div class="formfx-json-preview">
        <div class="formfx-label">JSON Preview (Readonly)</div>
        <div class="formfx-json-content">${escapeHtml(JSON.stringify(rule, null, 2))}</div>
      </div>
    `;
  }

  private renderEffectList(list: EffectList, effects: JSONEffect[]): string {
    return effects.map((eff, i) => {
      const entry = Object.entries(eff)[0] || ['show', ''];
      const effectType = entry[0] === 'require' ? 'required' : entry[0];
      const selector = String(entry[1] ?? '');

      return `
        <div class="formfx-effect-row" data-list="${list}" data-index="${i}">
          <select class="formfx-select fx-effect-type" style="width: 120px;">
            ${EFFECT_TYPES.map(t => `<option value="${t.value}" ${effectType === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
          <input type="text" class="formfx-input fx-effect-selector" placeholder="#id" value="${escapeHtml(selector)}">
          <button type="button" class="formfx-btn formfx-btn-danger" data-action="remove-effect" data-list="${list}" data-index="${i}" aria-label="Remove effect">×</button>
        </div>
      `;
    }).join('');
  }

  /** フォームの入力内容を編集中のルールに反映する */
  private syncForm(): void {
    const rule = this.activeRule;
    if (!rule) return;
    const idInput = this.container.querySelector<HTMLInputElement>('[data-field="id"]');
    const ifInput = this.container.querySelector<HTMLTextAreaElement>('[data-field="if"]');
    if (!idInput || !ifInput) return;

    const id = idInput.value.trim();
    if (id) rule.id = id; else delete rule.id;
    rule.if = ifInput.value;

    const readEffects = (list: EffectList): JSONEffect[] => {
      const rows = this.container.querySelectorAll(`.formfx-effect-row[data-list="${list}"]`);
      return Array.from(rows).map(row => {
        const effectType = (row.querySelector('.fx-effect-type') as HTMLSelectElement).value as keyof JSONEffect;
        const selector = (row.querySelector('.fx-effect-selector') as HTMLInputElement).value.trim();
        return { [effectType]: selector } as JSONEffect;
      });
    };

    rule.then = readEffects('then');
    const elseEffects = readEffects('else');
    if (elseEffects.length > 0) rule.else = elseEffects; else delete rule.else;
  }

  /** 保存前の検証。問題があればエラーメッセージを返す */
  private validate(rule: JSONRule): string | null {
    try {
      compile(rule.if);
    } catch (e) {
      return `Invalid condition: ${e instanceof Error ? e.message : String(e)}`;
    }
    const effects = [...rule.then, ...(rule.else || [])];
    for (const effect of effects) {
      const selector = Object.values(effect)[0];
      if (!selector) return 'Effect selector must not be empty';
      try {
        document.createDocumentFragment().querySelector(selector);
      } catch (e) {
        return `Invalid selector: ${selector}`;
      }
    }
    return null;
  }

  private commit(): void {
    this.fx.pause(); // 編集適用中は pause
    try {
      this.fx.importRules(this.rules);
    } finally {
      this.fx.resume();
    }
    this.rules = this.fx.exportRules();
  }

  private addRule(): void {
    this.syncForm();
    this.rules.push({
      id: `rule_${Date.now()}`,
      if: 'true',
      then: [{ show: '' }]
    });
    this.activeRuleIndex = this.rules.length - 1;
    this.error = null;
    // 空のセレクタを含むため保存するまで FormFx には反映しない
    this.render();
  }

  private saveRule(): void {
    const rule = this.activeRule;
    if (!rule) return;
    this.syncForm();
    this.error = null;
    for (let i = 0; i < this.rules.length; i++) {
      const message = this.validate(this.rules[i]);
      if (message) {
        this.activeRuleIndex = i;
        this.error = message;
        break;
      }
    }
    if (!this.error) {
      this.commit();
    }
    this.render();
  }

  private deleteRule(): void {
    if (this.activeRuleIndex === null || !confirm('Are you sure you want to delete this rule?')) return;
    this.rules.splice(this.activeRuleIndex, 1);
    this.activeRuleIndex = null;
    this.error = null;
    this.commit();
    this.render();
  }

  private addEffect(list: EffectList): void {
    const rule = this.activeRule;
    if (!rule) return;
    this.syncForm();
    if (list === 'then') {
      rule.then.push({ show: '' });
    } else {
      rule.else = rule.else || [];
      rule.else.push({ show: '' });
    }
    this.render();
  }

  private removeEffect(list: EffectList, index: number): void {
    const rule = this.activeRule;
    if (!rule) return;
    this.syncForm();
    const effects = list === 'then' ? rule.then : rule.else;
    effects?.splice(index, 1);
    if (rule.else && rule.else.length === 0) delete rule.else;
    this.render();
  }
}
