# FormFx

Powerful, lightweight, and declarative form control library.

FormFx allows you to manage dynamic form behaviors (show/hide, enable/disable, validation) using simple data attributes or JSON rules, without writing complex JavaScript or relying on heavy frameworks.

## Why FormFx?

- **Better Maintenance**: Avoid jQuery/Vanilla JS spaghetti code.
- **Lightweight**: Minimal overhead compared to full-blown form engines.
- **Declarative**: Logic is co-located with HTML using `data-fx-*` attributes.
- **Safe**: No `eval()` or `new Function()`. Expressions are evaluated safely.
- **Framework Agnostic**: Works everywhere.

## Install

Download the package or browser bundle from the [v1.1.0 release](https://github.com/monou-jp/formfx/releases/tag/v1.1.0).

Load the browser bundle with a script tag (exposes `window.FormFx`):
```html
<script src="https://monou-jp.github.io/formfx/assets/formfx-1.1.0.js"></script>
<script>
  const fx = new FormFx(document.getElementById('my-form'));
  fx.mount();
</script>
```

## Quick Start (Attributes)

Just define rules in your HTML using data attributes.

```html
<form id="my-form">
  <input type="checkbox" id="toggle" name="toggle">
  
  <div data-fx-show="toggle == true">
    <p>This is only visible when the checkbox is checked.</p>
    <input type="text" name="optional_field" data-fx-required="toggle == true">
  </div>
</form>

<script src="https://monou-jp.github.io/formfx/assets/formfx-1.1.0.js"></script>
<script>
  const fx = new FormFx(document.getElementById('my-form'));
  fx.mount();
</script>
```

### Available attributes

| Attribute | Effect when the expression is `true` |
| --- | --- |
| `data-fx-show` | Show the element (hidden otherwise) |
| `data-fx-hide` | Hide the element (shown otherwise) |
| `data-fx-required` | Set `required` on the element / inputs inside it |
| `data-fx-disabled` | Set `disabled` |
| `data-fx-enable` | Remove `disabled` (set it when `false`) |
| `data-fx-clear` | Clear the value when the expression turns `true` |
| `data-fx-clear-on-hide` | Clear inputs inside when the element gets hidden |

When an element is hidden, inputs inside it are disabled (`disableOnHide`) so they are not submitted. Inputs that were already `disabled` in your HTML stay disabled when the element is shown again. Hidden elements get a `data-fx-hidden` attribute that you can use for styling.

## Expressions

| Syntax | Example |
| --- | --- |
| Field reference (id, then name, then `data-fx-id`) | `#age`, `age`, `#user-type` |
| Row reference (inside a repeater row) | `@row.price` |
| Literals | `'text'`, `"text"`, `10`, `1.5`, `true`, `false`, `null`, `['a', 'b']` |
| Comparison | `==`, `!=`, `===`, `!==`, `>`, `>=`, `<`, `<=` |
| Logical | `&&`, `\|\|`, `!` |
| Arithmetic | `+`, `-`, `*`, `/`, `%`, unary `-` |

Field values: text inputs give a string, `number`/`range` a number (or `null` when empty), a single checkbox a boolean, a checkbox group (several checkboxes with the same `name`) an array of checked values, a radio group the checked value, and `select[multiple]` an array of selected values.

### Built-in functions

| Function | Description |
| --- | --- |
| `in(value, list)` | `true` if `list` contains `value` |
| `contains(target, value)` | Substring match for strings, element match for arrays |
| `empty(value)` | `true` for `null`, an empty/whitespace string or an empty array |
| `len(value)` | Length of a string or array (`0` otherwise) |
| `startsWith(str, prefix)` / `endsWith(str, suffix)` | String prefix / suffix match |

### Custom functions

```javascript
const fx = new FormFx(form, {
  functions: {
    isAdult: (age) => Number(age) >= 18,
  }
});
```

```html
<div data-fx-show="isAdult(#age)">...</div>
```

## JSON Rules (Advanced)

For more complex logic or when you want to keep HTML clean. JSON rules take precedence over attributes.

```javascript
const fx = new FormFx(form, {
  rules: [
    {
      if: "total > 1000",
      then: [
        { show: "#discount-section" },
        { required: "#coupon-code" }
      ]
    }
  ]
});
```

## Repeater

Handle dynamic rows with ease.

```html
<div data-fx-repeater data-fx-name="items" data-fx-min="1" data-fx-max="5">
  <div data-fx-list></div>
  <button type="button" data-fx-add>Add Item</button>

  <template data-fx-template>
    <div data-fx-item>
      <input type="text" data-fx-field="name">
      <button type="button" data-fx-remove>Remove</button>
    </div>
  </template>
</div>
```

- Inputs are renamed to `items[0].name`, `items[1].name`, ... (`data-fx-field` can be put on the input itself or on a wrapper; when it is empty, the original `name` of the input is used).
- `data-fx-max` (default `10`) hides the add button when reached; `data-fx-min` (default `0`) adds rows on mount and disables the remove buttons.
- `formfx:add` / `formfx:remove` events are dispatched on the repeater element (`event.detail = { name, item }`), e.g. to initialize widgets in new rows.

### Row Context (`@row.field`)

Refer to fields within the same repeater row.

```html
<div data-fx-item>
  <input type="number" data-fx-field="price">
  <div data-fx-show="@row.price > 100">Expensive item!</div>
</div>
```

## Persistence

Automatically save and restore form rules state.

```javascript
const fx = new FormFx(form, {
  persist: {
    key: 'my-form-settings',
    storage: 'localStorage'
  }
});
```

## Rule Editor (Optional Add-on)

A visual editor for your form rules.

```javascript
import { FormFx } from 'formfx';
// Import editor separately to keep main bundle small
import { RuleEditor } from 'formfx/editor';
import 'formfx/editor.css';

const fx = new FormFx(form);
fx.mount();

const editor = new RuleEditor(fx, {
  mount: document.getElementById('editor-container'),
  mode: 'json'
});
editor.mount();
```

Alternatively, `await fx.enableRuleEditor({ mount, mode: 'json' })` loads the editor lazily and returns it (the stylesheet still has to be loaded). Conditions and selectors are validated before saving.

## Debug Panel

Visual debug information for development.

```javascript
const fx = new FormFx(form, { debug: true });
```

## API Reference

### `FormFxOptions`
- `disableOnHide`: Boolean (default `true`)
- `clearOnHide`: Boolean (default `false`)
- `rules`: `JSONRule[]`
- `persist`: `PersistOptions`
- `debug`: Boolean
- `functions`: `Record<string, (...args) => value>`, custom functions for expressions (v1.1)

### `FormFx` Methods
- `mount()`: Initialize listeners and observers.
- `destroy()`: Cleanup everything (removes listeners and observers).
- `pause()` / `resume()`: Pause or resume rule evaluation.
- `reEvaluate()`: Manually trigger evaluation.
- `exportRules()`: Get a copy of the current JSON rules.
- `importRules(rules)`: Load new JSON rules (throws `TypeError` on invalid input).
- `setDebug(enabled)`: Show / hide the debug panel.
- `enableRuleEditor(options)`: Lazily load and mount the rule editor. Returns `Promise<RuleEditor>`.
- `enableRule(ruleId)` / `disableRule(ruleId)`: Control JSON rules by ID.

## Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge). Output targets ES2019.
- ESM (`import`), CommonJS (`require`) and a browser global build (`dist/index.global.js`).
- No `eval()` used. Safe for strict CSP environments.

## Security

- Custom tokenizer and parser ensure expressions are only allowed to perform specific safe operations.
- No access to global objects like `window` or `document` from within expressions. Only built-in functions and functions you register via `functions` can be called.
- Expressions are limited in length (2000 characters) and nesting depth.
- The debug panel and the rule editor escape all user-provided content.
- JSON rules are configuration that can show/hide and enable/disable fields. Load them only from trusted sources. Client-side rules are a UX aid; always validate on the server.

## Roadmap

- Async function support in expressions.
- **v2.0**: Plugin system for custom effects.

## License

This project is licensed under the BSD 3-Clause License - see the [LICENSE](LICENSE) file for details.

### Note for Contributors
By contributing to this repository, you agree to the terms of our Contributor License Agreement (CLA), which includes the waiver of moral rights and allows for future re-licensing or commercial use by the project owner.