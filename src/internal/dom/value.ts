import { FXValue } from '../../types';
import { attrEscape, findById } from './select';

const CONTROL_SELECTOR = 'input, select, textarea';

/** フィールドが非表示（FormFx によって）であることを示す属性 */
export const HIDDEN_ATTR = 'data-fx-hidden';
/** disableOnHide によって無効化されたことを示す属性（再表示時に復元する対象） */
export const HIDE_DISABLED_ATTR = 'data-fx-hide-disabled';

export function isFormControl(el: Element): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement;
}

/** 要素自身がフォームコントロールならそれを、コンテナなら配下のコントロールを返す */
export function getControls(el: HTMLElement): (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[] {
  if (isFormControl(el)) return [el];
  return Array.from(el.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(CONTROL_SELECTOR));
}

function getScope(el: HTMLElement): ParentNode {
  return (el as HTMLInputElement).form || el.getRootNode() as ParentNode || document;
}

function getSameNameInputs(el: HTMLInputElement, type: string, root?: ParentNode): HTMLInputElement[] {
  const scope = root || getScope(el);
  return Array.from(scope.querySelectorAll<HTMLInputElement>(`input[type="${type}"][name="${attrEscape(el.name)}"]`));
}

export function getInputValue(el: HTMLElement, root?: ParentNode): FXValue {
  if (el instanceof HTMLInputElement) {
    if (el.type === 'checkbox') {
      // 同じ name のチェックボックスが複数ある場合はチェックされた値の配列を返す (v1.1)
      if (el.name) {
        const group = getSameNameInputs(el, 'checkbox', root);
        if (group.length > 1) {
          return group.filter(cb => cb.checked).map(cb => cb.value);
        }
      }
      return el.checked;
    }
    if (el.type === 'radio') {
      // ラジオボタンの場合は、同じnameを持つチェックされている要素を探す
      if (el.name) {
        const checked = getSameNameInputs(el, 'radio', root).find(r => r.checked);
        return checked ? checked.value : null;
      }
      return el.checked ? el.value : null;
    }
    if (el.type === 'number' || el.type === 'range') {
      return el.value === '' || Number.isNaN(Number(el.value)) ? null : Number(el.value);
    }
    return el.value;
  }

  if (el instanceof HTMLSelectElement) {
    if (el.multiple) {
      return Array.from(el.selectedOptions).map(o => o.value);
    }
    return el.value;
  }

  if (el instanceof HTMLTextAreaElement) {
    return el.value;
  }

  return null;
}

/** 式の識別子（id / name / data-fx-id）から値を解決する */
export function resolveValue(root: HTMLElement, id: string): FXValue {
  const el = findById(root, id);
  return el ? getInputValue(el, root) : null;
}

/** data-fx-field 要素から実際の入力要素を取得する（要素自身が入力の場合も考慮） */
export function getFieldInput(field: Element): HTMLElement | null {
  if (isFormControl(field)) return field;
  return field.querySelector<HTMLElement>(CONTROL_SELECTOR);
}

/** 値をクリアする。値が変化した場合 true を返す */
export function clearValue(el: HTMLElement): boolean {
  let changed = false;
  getControls(el).forEach(control => {
    if (control instanceof HTMLInputElement) {
      if (control.type === 'checkbox' || control.type === 'radio') {
        if (control.checked) changed = true;
        control.checked = false;
      } else if (control.type !== 'button' && control.type !== 'submit' && control.type !== 'reset' && control.type !== 'hidden') {
        if (control.value !== '') changed = true;
        control.value = '';
      }
    } else if (control instanceof HTMLSelectElement) {
      if (control.selectedIndex !== -1) changed = true;
      Array.from(control.options).forEach(o => { o.selected = false; });
      control.selectedIndex = -1;
    } else {
      if (control.value !== '') changed = true;
      control.value = '';
    }
  });
  return changed;
}

/**
 * disabled 状態を設定する。
 * @param respectHidden true の場合、FormFx により非表示にされたコンテナ配下の要素は有効化しない
 */
export function setDisabled(el: HTMLElement, disabled: boolean, respectHidden = false): void {
  // fieldset / button 等の disabled を持つ要素は直接設定
  const targets: HTMLElement[] = isFormControl(el) || !('disabled' in el) ? getControls(el) : [el];

  targets.forEach(target => {
    const t = target as HTMLInputElement;
    if (disabled) {
      t.disabled = true;
      // ルールで明示的に無効化された場合、再表示時に自動で有効化しない
      t.removeAttribute(HIDE_DISABLED_ATTR);
    } else if (respectHidden && t.closest(`[${HIDDEN_ATTR}]`)) {
      // 非表示中のセクション内にある場合は無効のまま、再表示時に有効化する
      t.disabled = true;
      t.setAttribute(HIDE_DISABLED_ATTR, '');
    } else {
      t.disabled = false;
      t.removeAttribute(HIDE_DISABLED_ATTR);
    }
  });
}
