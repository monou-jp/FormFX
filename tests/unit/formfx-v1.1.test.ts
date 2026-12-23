import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { FormFx } from '../../src/core/FormFx';
import { RuleEditor } from '../../src/editor/RuleEditor';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const fire = (el: Element, type = 'change') => el.dispatchEvent(new Event(type, { bubbles: true }));

describe('FormFx v1.1', () => {
  let container: HTMLDivElement;
  let fx: FormFx | null;

  const setup = (html: string, options = {}) => {
    container.innerHTML = html;
    const form = container.querySelector('form') as HTMLFormElement;
    fx = new FormFx(form, options);
    fx.mount();
    return form;
  };
  const $ = <T extends Element = HTMLElement>(sel: string) => container.querySelector(sel) as unknown as T;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    fx = null;
    window.localStorage.clear();
  });

  afterEach(() => {
    fx?.destroy();
    container.remove();
    vi.restoreAllMocks();
  });

  describe('show / hide', () => {
    it('supports data-fx-hide', () => {
      setup(`<form><input type="checkbox" id="t"><div id="box" data-fx-hide="#t">box</div></form>`);
      expect($('#box').style.display).toBe('');
      $<HTMLInputElement>('#t').checked = true;
      fire($('#t'));
      expect($('#box').style.display).toBe('none');
    });

    it('keeps originally disabled inputs disabled after re-show', () => {
      setup(`<form>
        <input type="checkbox" id="t" checked>
        <div id="box" data-fx-show="#t">
          <input id="a"><input id="b" disabled>
        </div>
      </form>`);
      const t = $<HTMLInputElement>('#t');
      t.checked = false; fire(t);
      expect($<HTMLInputElement>('#a').disabled).toBe(true);
      expect($<HTMLInputElement>('#b').disabled).toBe(true);
      t.checked = true; fire(t);
      expect($<HTMLInputElement>('#a').disabled).toBe(false);
      expect($<HTMLInputElement>('#b').disabled).toBe(true);
    });

    it('does not enable inputs inside a hidden section via data-fx-disabled', () => {
      setup(`<form>
        <input type="checkbox" id="show">
        <input type="checkbox" id="lock" checked>
        <div id="box" data-fx-show="#show">
          <input id="a" data-fx-disabled="#lock">
        </div>
      </form>`);
      const a = $<HTMLInputElement>('#a');
      expect(a.disabled).toBe(true);
      const lock = $<HTMLInputElement>('#lock');
      lock.checked = false; fire(lock);
      // セクションが非表示なので、送信されないよう disabled のまま
      expect(a.disabled).toBe(true);
      const show = $<HTMLInputElement>('#show');
      show.checked = true; fire(show);
      expect(a.disabled).toBe(false);
      lock.checked = true; fire(lock);
      expect(a.disabled).toBe(true);
    });

    it('keeps nested hidden sections disabled when the outer one is shown', () => {
      setup(`<form>
        <input type="checkbox" id="outer" checked>
        <input type="checkbox" id="inner">
        <div id="o" data-fx-show="#outer">
          <div id="i" data-fx-show="#inner"><input id="a"></div>
        </div>
      </form>`);
      const outer = $<HTMLInputElement>('#outer');
      outer.checked = false; fire(outer);
      outer.checked = true; fire(outer);
      expect($<HTMLInputElement>('#a').disabled).toBe(true);
    });

    it('supports data-fx-clear-on-hide without a value', () => {
      setup(`<form>
        <input type="checkbox" id="t" checked>
        <div data-fx-show="#t" data-fx-clear-on-hide><input id="a" value="x"><input type="hidden" id="h" value="token"></div>
      </form>`);
      const t = $<HTMLInputElement>('#t');
      t.checked = false; fire(t);
      expect($<HTMLInputElement>('#a').value).toBe('');
      // hidden input（CSRFトークン等）はクリアしない
      expect($<HTMLInputElement>('#h').value).toBe('token');
    });

    it('re-evaluates dependent rules after a value is cleared', () => {
      setup(`<form>
        <input type="checkbox" id="t" checked>
        <div data-fx-show="#t" data-fx-clear-on-hide><input id="a" value="x"></div>
        <div id="dep" data-fx-show="#a == 'x'">dep</div>
      </form>`);
      expect($('#dep').style.display).toBe('');
      const t = $<HTMLInputElement>('#t');
      t.checked = false; fire(t);
      expect($('#dep').style.display).toBe('none');
    });
  });

  describe('values', () => {
    it('returns checked values for checkbox groups', () => {
      setup(`<form>
        <input type="checkbox" name="tags" value="red" id="r">
        <input type="checkbox" name="tags" value="blue" id="b">
        <div id="box" data-fx-show="contains(tags, 'blue')">box</div>
        <div id="cnt" data-fx-show="len(tags) == 2">both</div>
      </form>`);
      expect($('#box').style.display).toBe('none');
      $<HTMLInputElement>('#b').checked = true; fire($('#b'));
      expect($('#box').style.display).toBe('');
      expect($('#cnt').style.display).toBe('none');
      $<HTMLInputElement>('#r').checked = true; fire($('#r'));
      expect($('#cnt').style.display).toBe('');
    });

    it('returns selected values for select[multiple]', () => {
      setup(`<form>
        <select id="s" multiple><option value="a">a</option><option value="b">b</option></select>
        <div id="box" data-fx-show="in('b', s)">box</div>
      </form>`);
      expect($('#box').style.display).toBe('none');
      ($<HTMLSelectElement>('#s').options[1]).selected = true; fire($('#s'));
      expect($('#box').style.display).toBe('');
    });

    it('handles ids starting with a digit and radio names with quotes', () => {
      const warn = vi.spyOn(console, 'warn');
      setup(`<form>
        <input id="1st" value="go">
        <input type="radio" name='q"x' value="y" id="r" checked>
        <div id="box" data-fx-show="#1st == 'go'">box</div>
      </form>`);
      expect($('#box').style.display).toBe('');
      expect(warn).not.toHaveBeenCalled();
    });

    it('supports custom functions', () => {
      setup(`<form>
        <input type="number" id="age" value="20">
        <div id="box" data-fx-show="isAdult(#age)">adult</div>
      </form>`, { functions: { isAdult: (age: any) => Number(age) >= 18 } });
      expect($('#box').style.display).toBe('');
      $<HTMLInputElement>('#age').value = '10'; fire($('#age'), 'input');
      expect($('#box').style.display).toBe('none');
    });

    it('re-evaluates after form reset', async () => {
      setup(`<form>
        <input type="checkbox" id="t">
        <div id="box" data-fx-show="#t">box</div>
      </form>`);
      const t = $<HTMLInputElement>('#t');
      t.checked = true; fire(t);
      expect($('#box').style.display).toBe('');
      $<HTMLFormElement>('form').reset();
      await flush();
      expect($('#box').style.display).toBe('none');
    });
  });

  describe('dynamic DOM', () => {
    it('picks up data-fx-* attributes added after mount', async () => {
      setup(`<form><input type="checkbox" id="t"><div id="box">box</div></form>`);
      $('#box').setAttribute('data-fx-show', '#t');
      await flush();
      expect($('#box').style.display).toBe('none');
    });

    it('ignores a second mount() call', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      setup(`<form><input id="a"></form>`);
      fx!.mount();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('already mounted'));
    });
  });

  describe('repeater', () => {
    const repeaterHtml = (attrs = '') => `<form>
      <div data-fx-repeater data-fx-name="items" ${attrs}>
        <div data-fx-list></div>
        <button data-fx-add>add</button>
        <template data-fx-template>
          <div data-fx-item>
            <input type="number" data-fx-field="price">
            <input data-fx-field name="note">
            <div class="expensive" data-fx-show="@row.price > 100">expensive</div>
            <button data-fx-remove>remove</button>
          </div>
        </template>
      </div>
    </form>`;

    it('supports data-fx-field on the input itself and @row references', () => {
      setup(repeaterHtml());
      const add = $<HTMLButtonElement>('[data-fx-add]');
      const submitted = vi.fn((e: Event) => e.preventDefault());
      $('form').addEventListener('submit', submitted);
      add.click();
      expect(submitted).not.toHaveBeenCalled();

      const price = $<HTMLInputElement>('[data-fx-item] input[type="number"]');
      expect(price.name).toBe('items[0].price');
      // data-fx-field が空の場合は元の name を使う
      expect($<HTMLInputElement>('[data-fx-item] input[data-fx-field="note"]').name).toBe('items[0].note');

      const label = $('[data-fx-item] .expensive');
      expect(label.style.display).toBe('none');
      price.value = '150'; fire(price, 'input');
      expect(label.style.display).toBe('');
    });

    it('respects data-fx-min and data-fx-max, and dispatches events', () => {
      setup(repeaterHtml('data-fx-min="1" data-fx-max="2"'));
      const onAdd = vi.fn();
      const onRemove = vi.fn();
      const repeater = $('[data-fx-repeater]');
      repeater.addEventListener('formfx:add', onAdd);
      repeater.addEventListener('formfx:remove', onRemove);

      expect(container.querySelectorAll('[data-fx-item]').length).toBe(1);
      expect($<HTMLButtonElement>('[data-fx-remove]').disabled).toBe(true);

      $<HTMLButtonElement>('[data-fx-add]').click();
      expect(container.querySelectorAll('[data-fx-item]').length).toBe(2);
      expect($('[data-fx-add]').style.display).toBe('none');
      expect(onAdd).toHaveBeenCalledTimes(1);
      expect(onAdd.mock.calls[0][0].detail.name).toBe('items');

      $<HTMLButtonElement>('[data-fx-remove]').click();
      expect(container.querySelectorAll('[data-fx-item]').length).toBe(1);
      expect(onRemove).toHaveBeenCalledTimes(1);
      expect($<HTMLInputElement>('[data-fx-item] input[type="number"]').name).toBe('items[0].price');
    });
  });

  describe('rules API', () => {
    it('exportRules returns a copy', () => {
      setup(`<form><input id="a"><div id="b"></div></form>`, {
        rules: [{ id: 'r', if: "#a == 'x'", then: [{ show: '#b' }] }]
      });
      const exported = fx!.exportRules();
      exported[0].if = 'true';
      expect(fx!.exportRules()[0].if).toBe("#a == 'x'");
    });

    it('importRules rejects invalid input', () => {
      setup(`<form></form>`);
      expect(() => fx!.importRules({} as any)).toThrow(TypeError);
      expect(() => fx!.importRules([{ then: [] }] as any)).toThrow(TypeError);
    });

    it('ignores invalid persisted rules', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      window.localStorage.setItem('k', JSON.stringify({ not: 'an array' }));
      expect(() => setup(`<form></form>`, { persist: { key: 'k', storage: 'localStorage' } })).not.toThrow();
      expect(fx!.exportRules()).toEqual([]);
    });

    it('ignores invalid selectors in JSON rules', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      expect(() => setup(`<form><div id="b"></div></form>`, {
        rules: [{ if: 'true', then: [{ show: '###' }] }]
      })).not.toThrow();
      expect(warn).toHaveBeenCalled();
    });
  });

  describe('XSS hardening', () => {
    const payload = `<img src=x onerror="window.__xss=1">`;

    it('debug panel escapes expressions and ids', () => {
      setup(`<form><input id="a"><div id="b"></div></form>`, {
        debug: true,
        rules: [{ id: payload, if: `#a == '${payload.replace(/"/g, '')}'`, then: [{ show: '#b' }] }]
      });
      const shadow = document.getElementById('formfx-debug-panel')!.shadowRoot!;
      expect(shadow.querySelector('img')).toBeNull();
      expect(shadow.textContent).toContain('<img');
    });

    it('rule editor escapes rule content', () => {
      setup(`<form><input id="a"><div id="b"></div></form>`, {
        rules: [{ id: payload, if: `'</textarea>${payload}'`, then: [{ show: `"><img src=x>` }] }]
      });
      const mount = document.createElement('div');
      container.appendChild(mount);
      const editor = new RuleEditor(fx!, { mount, mode: 'json' });
      editor.mount();
      (mount.querySelector('[data-action="select-rule"]') as HTMLElement).click();
      expect(mount.querySelector('img')).toBeNull();
      expect((mount.querySelector('[data-field="id"]') as HTMLInputElement).value).toBe(payload);
      expect((mount.querySelector('.fx-effect-selector') as HTMLInputElement).value).toBe(`"><img src=x>`);
      editor.destroy();
    });
  });

  describe('rule editor', () => {
    it('validates the condition before saving', () => {
      setup(`<form><input id="a"><div id="b"></div></form>`, {
        rules: [{ id: 'r', if: "#a == 'x'", then: [{ show: '#b' }] }]
      });
      const mount = document.createElement('div');
      container.appendChild(mount);
      const editor = new RuleEditor(fx!, { mount, mode: 'json' });
      editor.mount();
      (mount.querySelector('[data-action="select-rule"]') as HTMLElement).click();
      (mount.querySelector('[data-field="if"]') as HTMLTextAreaElement).value = '#a ==';
      (mount.querySelector('[data-action="save-rule"]') as HTMLElement).click();
      expect(mount.querySelector('.formfx-error')?.textContent).toContain('Invalid condition');
      expect(fx!.exportRules()[0].if).toBe("#a == 'x'");

      (mount.querySelector('[data-field="if"]') as HTMLTextAreaElement).value = "#a == 'y'";
      (mount.querySelector('[data-action="save-rule"]') as HTMLElement).click();
      expect(mount.querySelector('.formfx-error')).toBeNull();
      expect(fx!.exportRules()[0].if).toBe("#a == 'y'");
      editor.destroy();
    });
  });
});
