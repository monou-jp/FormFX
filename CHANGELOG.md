# CHANGELOG

## v1.1.0 (2026-12-23)

### Fixed
- **Packaging**: The CommonJS build overwrote the ESM build (`dist/index.js`) and `dist/index.cjs`, `formfx/editor` and `formfx/editor.css` were missing from the package. `require('formfx')`, `import 'formfx/editor'` and `formfx/editor.css` now work.
- **Browser global**: `dist/index.global.js` exposes `window.FormFx` synchronously (no more `setTimeout` hack, no global side effect in the ESM/CJS builds).
- **Expressions**: Trailing tokens (`a == 1 b`) are now a syntax error instead of being silently ignored; empty expressions, unterminated strings and unsupported `@` references report clear errors.
- **Sandbox**: Functions inherited from `Object.prototype` (`constructor`, `toString`, ...) can no longer be called from expressions; prototype properties are not resolved as values.
- **disableOnHide**: Inputs that were `disabled` in the HTML are no longer enabled when their section is shown again. `data-fx-disabled` / `data-fx-enable` no longer enable inputs inside a hidden section. Nested hidden sections stay disabled.
- **Repeater**: `data-fx-field` placed on the input itself now works for `@row.*` references and renaming. An empty `data-fx-field` uses the original `name`. Add/remove buttons without `type="button"` no longer submit the form. Nested repeaters no longer interfere with each other. Invalid `data-fx-max` no longer blocks adding rows.
- **Selectors**: Ids starting with a digit and names containing quotes no longer throw.
- `data-fx-clear-on-hide` works without a value.
- `clearOnHide` no longer clears `type="hidden"` inputs (e.g. CSRF tokens).
- `mount()` called twice no longer registers duplicate listeners.
- Dynamically added/changed `data-fx-*` attributes are now picked up (the MutationObserver previously watched only child nodes).
- Debug panel: fixed leaking `window` listeners, the `PERSIST` badge never appearing, minimizing clearing the rule list, and disabled rules not being displayed.
- Persisted rules with an invalid shape are ignored instead of crashing `mount()`.
- Invalid selectors in JSON rules are skipped with a warning.

### Security
- The debug panel and rule editor now HTML-escape rule ids, expressions, selectors and error messages (previously inserted with `innerHTML`, allowing XSS through `data-fx-*` attributes or persisted rules).
- Expressions are limited to 2000 characters and 100 levels of nesting.
- Removed the unused `@vitest/browser` dev dependency and updated `jsdom` (dev only) to resolve `npm audit` findings.

### Added
- `data-fx-hide` attribute.
- `functions` option for custom expression functions.
- Built-in functions `empty()`, `len()`, `startsWith()`, `endsWith()`; `contains()` now also works with arrays.
- Checkbox groups (same `name`) evaluate to an array of checked values; `select[multiple]` evaluates to an array of selected values.
- Expression syntax: double-quoted strings, backslash escapes, `null`, unary `-`, `===` / `!==`.
- Repeater: `data-fx-min`, `formfx:add` / `formfx:remove` events, `data-fx-repeater="name"` shorthand.
- Values cleared by `clear` / `clearOnHide` trigger re-evaluation of dependent rules.
- Form `reset` triggers re-evaluation.
- Rule editor validates conditions and selectors before saving and keeps unsaved edits as a draft.
- `enableRuleEditor()` returns the `RuleEditor` instance; `RuleEditor#destroy()`.
- Hidden elements get a `data-fx-hidden` attribute.

### Changed
- `exportRules()` returns a copy; `importRules()` validates its input and throws `TypeError` for invalid rules.
- Build target is ES2019.

## v1.0.2
- Added the browser global build `dist/index.global.js`.

## v1.0.1
- Fixed npm packaging.

## v1.0.0 (2026-01-13)

### Breaking Changes
- Internal implementation details (tokenizer, parser, evaluator, dom helpers) are no longer exported.
- Directory structure reorganized: internal logic moved to `src/internal/`.

### Added
- **API Stabilization**: Public API is now strictly defined and frozen for v1.x.
- **Arithmetic Operators**: Added support for `+`, `-`, `*`, `/`, `%` in expressions.
- **Improved Selector Support**: `findById` now falls back to `name` attribute and `data-fx-id` for better developer experience.
- **Memory Management**: Enhanced `destroy()` method to ensure all event listeners and observers are cleared.
- **Rule Priority**: JSON rules now correctly override attribute-based rules on the same element.
- **Build**: Added ESM and CommonJS support with proper `exports` in `package.json`. RuleEditor is now a separate entry point.
- **Tests**: Comprehensive unit and integration test suite using Vitest.
- **Radio Button Support**: Improved handling of radio button groups in expressions.

### Fixed
- Fixed issues with `show/hide` effects not restoring original display styles.
- Fixed dependency tracking for fields referenced only by `name`.

---

## v0.4.0
- Added Rule Editor.
- Added persistence (localStorage).
- Added `pause()` / `resume()` / `reEvaluate()` methods.

## v0.3.0
- Added Repeater support.
- Added `@row` context.

## v0.2.0
- Added JSON rules support.
- Initial attribute-based rules.

## v0.1.0
- Initial internal release.
