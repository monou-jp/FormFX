import { RepeaterConfig } from '../../types';
import { isFormControl } from '../../internal/dom/value';

const DEFAULT_MAX = 10;

function parseIntAttr(el: HTMLElement, name: string, fallback: number): number {
  const raw = el.getAttribute(name);
  if (raw === null || raw.trim() === '') return fallback;
  const value = parseInt(raw, 10);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

/** container に直接属する要素だけを対象にする（ネストしたリピーターの要素を除外） */
function ownedBy(container: HTMLElement, el: Element): boolean {
  return el.closest('[data-fx-repeater]') === container;
}

function findOwn<T extends Element>(container: HTMLElement, selector: string): T | null {
  return Array.from(container.querySelectorAll<T>(selector)).find(el => ownedBy(container, el)) || null;
}

export function setupRepeaters(
  formElement: HTMLElement,
  onUpdate: () => void
): () => void {
  const repeaterElements = formElement.querySelectorAll<HTMLElement>('[data-fx-repeater]');
  const cleanups: (() => void)[] = [];

  repeaterElements.forEach(container => {
    const listContainer = findOwn<HTMLElement>(container, '[data-fx-list]') || container;
    const config: RepeaterConfig = {
      container,
      // data-fx-name を優先し、なければ data-fx-repeater="name" の値を使う
      name: container.getAttribute('data-fx-name') || container.getAttribute('data-fx-repeater') || '',
      min: parseIntAttr(container, 'data-fx-min', 0),
      max: parseIntAttr(container, 'data-fx-max', DEFAULT_MAX),
      addButton: findOwn<HTMLElement>(container, '[data-fx-add]'),
      listContainer,
      template: (findOwn<HTMLTemplateElement>(container, 'template[data-fx-template]') ||
        findOwn<HTMLTemplateElement>(container, 'template'))!
    };

    if (!config.template) {
      console.warn('[FormFx] Repeater template not found', container);
      return;
    }

    const getItems = () => getOwnItems(config);

    const handleAdd = (e: Event) => {
      // type 未指定の <button> によるフォーム送信を防ぐ
      e.preventDefault();
      if (getItems().length < config.max) {
        const item = addItem(config);
        reindex(config);
        onUpdate();
        if (item) dispatch(config, 'formfx:add', item);
      }
    };

    if (config.addButton) {
      const addButton = config.addButton;
      addButton.addEventListener('click', handleAdd);
      cleanups.push(() => addButton.removeEventListener('click', handleAdd));
    }

    // 削除ボタン（イベント委譲）
    const handleListClick = (e: Event) => {
      const target = e.target as Element | null;
      const removeButton = target?.closest?.('[data-fx-remove]');
      if (!removeButton) return;
      const item = removeButton.closest<HTMLElement>('[data-fx-item]');
      // このリピーター直下のアイテムのみ対象（ネストしたリピーターは除外）
      if (!item || item.parentElement !== config.listContainer) return;
      e.preventDefault();
      if (getItems().length <= config.min) return;
      item.remove();
      reindex(config);
      onUpdate();
      dispatch(config, 'formfx:remove', item);
    };

    config.listContainer.addEventListener('click', handleListClick);
    cleanups.push(() => config.listContainer.removeEventListener('click', handleListClick));

    // 最小件数に満たない場合は追加
    while (getItems().length < Math.min(config.min, config.max)) {
      if (!addItem(config)) break;
    }

    // 初期化時に一度リインデックス
    reindex(config);
  });

  return () => cleanups.forEach(c => c());
}

function dispatch(config: RepeaterConfig, type: string, item: HTMLElement): void {
  config.container.dispatchEvent(new CustomEvent(type, {
    bubbles: true,
    detail: { name: config.name, item }
  }));
}

function getOwnItems(config: RepeaterConfig): HTMLElement[] {
  return Array.from(config.listContainer.children).filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.hasAttribute('data-fx-item')
  );
}

function addItem(config: RepeaterConfig): HTMLElement | null {
  const content = config.template.content.cloneNode(true) as DocumentFragment;
  const item = content.querySelector<HTMLElement>('[data-fx-item]');
  if (!item) {
    console.warn('[FormFx] Repeater template must contain an element with [data-fx-item]', config.container);
    return null;
  }
  config.listContainer.appendChild(item);
  return item;
}

function reindex(config: RepeaterConfig) {
  const items = getOwnItems(config);
  items.forEach((item, index) => {
    // data-fx-index 属性を付与（デバッグや特定用途向け）
    item.setAttribute('data-fx-index', index.toString());

    const fields = item.querySelectorAll<HTMLElement>('[data-fx-field]');
    fields.forEach(field => {
      // ネストしたリピーター内のフィールドは、そのリピーターが処理する
      if (field.closest('[data-fx-item]') !== item) return;

      const inputs = isFormControl(field)
        ? [field]
        : Array.from(field.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));

      // data-fx-field が空の場合は、入力要素の元の name をフィールド名として使う
      let fieldName = field.getAttribute('data-fx-field') || '';
      if (!fieldName) {
        fieldName = inputs[0]?.getAttribute('name') || '';
        if (!fieldName) return;
        field.setAttribute('data-fx-field', fieldName);
      }

      if (!config.name) return;
      inputs.forEach(input => {
        input.name = `${config.name}[${index}].${fieldName}`;
      });
    });

    // 最小件数のとき削除ボタンを無効化
    item.querySelectorAll<HTMLElement>('[data-fx-remove]').forEach(btn => {
      if (btn.closest('[data-fx-item]') !== item) return;
      const atMin = items.length <= config.min;
      if ('disabled' in btn) (btn as HTMLButtonElement).disabled = atMin;
      if (atMin) btn.setAttribute('aria-disabled', 'true');
      else btn.removeAttribute('aria-disabled');
    });
  });

  // 追加ボタンの表示/非表示制御
  if (config.addButton) {
    config.addButton.style.display = items.length >= config.max ? 'none' : '';
  }
}
