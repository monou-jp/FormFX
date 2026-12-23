/**
 * CSS セレクタ用のエスケープ。CSS.escape が使えない環境向けの簡易フォールバック付き。
 */
export function cssEscape(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }
  return value
    .replace(/[^a-zA-Z0-9_\u00A0-\uFFFF-]/g, ch => `\\${ch}`)
    .replace(/^(-?)([0-9])/, (_m, dash, digit) => `${dash}\\3${digit} `);
}

/** 属性値セレクタ（"..." の中）用のエスケープ */
export function attrEscape(value: string): string {
  return value.replace(/["\\]/g, ch => `\\${ch}`);
}

/**
 * 式の識別子から参照先の要素を探す。
 * 優先順位: id → name → data-fx-id
 */
export function findById(root: HTMLElement, id: string): HTMLElement | null {
  // 1. Try to find by ID
  const el = root.querySelector(`#${cssEscape(id)}`);
  if (el) return el as HTMLElement;

  // 2. Try to find by name attribute (v1.0 enhancement)
  const byName = root.querySelector(`[name="${attrEscape(id)}"]`);
  if (byName) return byName as HTMLElement;

  // 3. Try to find by data-fx-id
  return root.querySelector(`[data-fx-id="${attrEscape(id)}"]`) as HTMLElement | null;
}

export function findByFxAttr(root: HTMLElement, attr: string): HTMLElement[] {
  return Array.from(root.querySelectorAll(`[${attr}]`));
}
