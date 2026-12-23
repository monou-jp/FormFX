import { FormFxOptions } from '../../types';
import { clearValue, getControls, HIDDEN_ATTR, HIDE_DISABLED_ATTR, setDisabled } from './value';

/**
 * 表示/非表示を適用する。
 * @returns 値がクリアされた場合 true
 */
export function applyShow(el: HTMLElement, show: boolean, options: FormFxOptions): boolean {
  const isCurrentlyVisible = el.style.display !== 'none';
  let cleared = false;

  if (show) {
    if (!isCurrentlyVisible) {
      el.style.display = el.dataset.fxOriginalDisplay || '';
    }
    delete el.dataset.fxOriginalDisplay;
    el.removeAttribute(HIDDEN_ATTR);

    if (options.disableOnHide) {
      // 非表示時に FormFx が無効化した要素のみ有効化する（元々 disabled だった要素はそのまま）
      // さらに別の非表示セクションに含まれている要素は無効のまま維持する
      getControls(el).forEach(control => {
        if (control.hasAttribute(HIDE_DISABLED_ATTR) && !control.closest(`[${HIDDEN_ATTR}]`)) {
          control.disabled = false;
          control.removeAttribute(HIDE_DISABLED_ATTR);
        }
      });
    }
  } else {
    if (isCurrentlyVisible) {
      el.dataset.fxOriginalDisplay = el.style.display;
      el.style.display = 'none';

      // 非表示になったときの追加処理
      const clearOnHide = el.dataset.fxClearOnHide;
      if ((clearOnHide !== undefined && clearOnHide !== 'false') || options.clearOnHide) {
        cleared = clearValue(el);
      }
    }
    el.setAttribute(HIDDEN_ATTR, '');

    if (options.disableOnHide) {
      // 毎回実行することで、非表示中に追加された要素（リピーター行など）も無効化する
      getControls(el).forEach(control => {
        if (!control.disabled) {
          control.disabled = true;
          control.setAttribute(HIDE_DISABLED_ATTR, '');
        }
      });
    }
  }

  return cleared;
}

export function applyRequired(el: HTMLElement, required: boolean): void {
  // コンテナの場合、配下の全ての入力要素に適用
  getControls(el).forEach(control => {
    control.required = required;
  });
}

export function applyDisabled(el: HTMLElement, disabled: boolean, options: FormFxOptions): void {
  setDisabled(el, disabled, !!options.disableOnHide);
}

export function applyClear(el: HTMLElement): boolean {
  return clearValue(el);
}
