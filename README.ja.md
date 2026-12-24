# FormFx

強力で軽量、かつ宣言的なフォーム制御ライブラリ。

FormFxを使用すると、複雑なJavaScriptを書いたり重いフレームワークに頼ったりすることなく、シンプルなデータ属性やJSONルールを使用して、動的なフォーム動作（表示/非表示、有効/無効、バリデーション）を管理できます。

## なぜ FormFx なのか？

- **メンテナンス性の向上**: jQueryやVanilla JSのスパゲッティコードを回避できます。
- **軽量**: フル機能のフォームエンジンに比べてオーバーヘッドが最小限です。
- **宣言的**: `data-fx-*` 属性を使用して、ロジックをHTML内に配置できます。
- **安全**: `eval()` や `new Function()` を使用しません。式は安全に評価されます。
- **フレームワークに依存しない**: あらゆる環境で動作します。

## インストール

[v1.1.0 リリース](https://github.com/monou-jp/formfx/releases/tag/v1.1.0)からパッケージまたはブラウザ用バンドルを取得できます。

ブラウザでは script タグで読み込むと `window.FormFx` を利用できます。
```html
<script src="https://monou-jp.github.io/formfx/assets/formfx-1.1.0.js"></script>
<script>
  const fx = new FormFx(document.getElementById('my-form'));
  fx.mount();
</script>
```

## クイックスタート (属性ベース)

HTMLのデータ属性を使用してルールを定義するだけです。

```html
<form id="my-form">
  <input type="checkbox" id="toggle" name="toggle">
  
  <div data-fx-show="toggle == true">
    <p>このセクションはチェックボックスがオンのときだけ表示されます。</p>
    <input type="text" name="optional_field" data-fx-required="toggle == true">
  </div>
</form>

<script src="https://monou-jp.github.io/formfx/assets/formfx-1.1.0.js"></script>
<script>
  const fx = new FormFx(document.getElementById('my-form'));
  fx.mount();
</script>
```

### 利用できる属性

| 属性 | 式が `true` のときの効果 |
| --- | --- |
| `data-fx-show` | 要素を表示（`false` なら非表示） |
| `data-fx-hide` | 要素を非表示（`false` なら表示） |
| `data-fx-required` | 要素（またはその中の入力）を `required` に |
| `data-fx-disabled` | `disabled` に |
| `data-fx-enable` | `disabled` を解除（`false` なら `disabled`） |
| `data-fx-clear` | 式が `true` に変わった瞬間に値をクリア |
| `data-fx-clear-on-hide` | 要素が非表示になったとき中の入力値をクリア |

要素が非表示になると、中の入力は送信されないよう `disabled` になります（`disableOnHide`）。HTML で元から `disabled` だった入力は、再表示しても `disabled` のままです。非表示中の要素には `data-fx-hidden` 属性が付くので、スタイリングに利用できます。

## 式 (Expressions)

| 構文 | 例 |
| --- | --- |
| フィールド参照（id → name → `data-fx-id` の順に検索） | `#age`, `age`, `#user-type` |
| 行参照（リピーター行内） | `@row.price` |
| リテラル | `'text'`, `"text"`, `10`, `1.5`, `true`, `false`, `null`, `['a', 'b']` |
| 比較 | `==`, `!=`, `===`, `!==`, `>`, `>=`, `<`, `<=` |
| 論理 | `&&`, `\|\|`, `!` |
| 算術 | `+`, `-`, `*`, `/`, `%`, 単項 `-` |

フィールドの値: テキスト入力 → 文字列、`number`/`range` → 数値（空なら `null`）、単一チェックボックス → 真偽値、チェックボックスグループ（同じ `name` が複数）→ チェックされた値の配列、ラジオグループ → 選択された値、`select[multiple]` → 選択された値の配列。

### 組み込み関数

| 関数 | 説明 |
| --- | --- |
| `in(value, list)` | `list` に `value` が含まれれば `true` |
| `contains(target, value)` | 文字列なら部分一致、配列なら要素の一致 |
| `empty(value)` | `null`、空文字/空白のみ、空配列なら `true` |
| `len(value)` | 文字列・配列の長さ（それ以外は `0`） |
| `startsWith(str, prefix)` / `endsWith(str, suffix)` | 前方一致 / 後方一致 |

### カスタム関数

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

## JSON ルール (高度な使い方)

より複雑なロジックや、HTMLをクリーンに保ちたい場合に使用します。JSONルールは属性ベースのルールよりも優先されます。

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

## リピーター (Repeater)

動的な行の追加・削除を簡単に処理できます。

```html
<div data-fx-repeater data-fx-name="items" data-fx-min="1" data-fx-max="5">
  <div data-fx-list></div>
  <button type="button" data-fx-add>アイテムを追加</button>

  <template data-fx-template>
    <div data-fx-item>
      <input type="text" data-fx-field="name">
      <button type="button" data-fx-remove>削除</button>
    </div>
  </template>
</div>
```

- 入力の `name` は `items[0].name`, `items[1].name`, ... に自動で振り直されます（`data-fx-field` は入力自身にもラッパー要素にも付けられます。値が空の場合は入力の元の `name` を使います）。
- `data-fx-max`（デフォルト `10`）に達すると追加ボタンを非表示にします。`data-fx-min`（デフォルト `0`）の件数までは初期化時に行を追加し、削除ボタンを無効化します。
- リピーター要素上で `formfx:add` / `formfx:remove` イベントが発火します（`event.detail = { name, item }`）。追加された行のウィジェット初期化などに使えます。

### 行コンテキスト (`@row.field`)

同じリピーター行内のフィールドを参照します。

```html
<div data-fx-item>
  <input type="number" data-fx-field="price">
  <div data-fx-show="@row.price > 100">高額アイテムです！</div>
</div>
```

## 永続化 (Persistence)

フォームルールの状態を自動的に保存・復元します。

```javascript
const fx = new FormFx(form, {
  persist: {
    key: 'my-form-settings',
    storage: 'localStorage'
  }
});
```

## ルールエディタ (オプションのアドオン)

フォームルールのためのビジュアルエディタです。

```javascript
import { FormFx } from 'formfx';
// メインバンドルを小さく保つため、エディタは個別にインポートします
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

`await fx.enableRuleEditor({ mount, mode: 'json' })` でも遅延読み込みして表示できます（RuleEditor を返します。スタイルは別途読み込みが必要です）。保存時に条件式とセレクターが検証されます。

## デバッグパネル

開発用のビジュアルデバッグ情報。

```javascript
const fx = new FormFx(form, { debug: true });
```

## API リファレンス

### `FormFxOptions`
- `disableOnHide`: Boolean (デフォルト `true`)
- `clearOnHide`: Boolean (デフォルト `false`)
- `rules`: `JSONRule[]`
- `persist`: `PersistOptions`
- `debug`: Boolean
- `functions`: `Record<string, (...args) => value>` — 式から呼び出せるカスタム関数 (v1.1)

### `FormFx` メソッド
- `mount()`: リスナーとオブザーバーを初期化します。
- `destroy()`: すべてをクリーンアップします（リスナーとオブザーバーを削除）。
- `pause()` / `resume()`: ルールの評価を一時停止または再開します。
- `reEvaluate()`: 手動で評価をトリガーします。
- `exportRules()`: 現在のJSONルールのコピーを取得します。
- `importRules(rules)`: 新しいJSONルールを読み込みます（不正な形式の場合は `TypeError`）。
- `setDebug(enabled)`: デバッグパネルの表示/非表示を切り替えます。
- `enableRuleEditor(options)`: ルールエディタを遅延読み込みして表示します。`Promise<RuleEditor>` を返します。
- `enableRule(ruleId)` / `disableRule(ruleId)`: IDでJSONルールを制御します。

## 互換性

- モダンブラウザ (Chrome, Firefox, Safari, Edge)。出力は ES2019 相当です。
- ESM (`import`)、CommonJS (`require`)、ブラウザグローバル版 (`dist/index.global.js`) を提供します。
- `eval()` を使用していません。厳格な CSP 環境でも安全です。

## セキュリティ

- 独自のトークナイザーとパーサーにより、式は特定の安全な操作のみ実行可能です。
- 式の中から `window` や `document` などのグローバルオブジェクトにはアクセスできません。呼び出せるのは組み込み関数と `functions` で登録した関数のみです。
- 式の長さ（2000文字）とネストの深さに上限があります。
- デバッグパネルとルールエディタは、表示する内容をすべてエスケープします。
- JSONルールはフィールドの表示や有効/無効を変更できる「設定」です。信頼できる提供元からのみ読み込んでください。また、クライアント側のルールはUXの補助であり、サーバー側での検証は必ず行ってください。

## ロードマップ

- 式内での非同期関数のサポート。
- **v2.0**: カスタムエフェクト用のプラグインシステム。

## ライセンス

BSD 3-Clause License

### 貢献に関する同意
本リポジトリへの貢献（プルリクエスト等）を行う場合、寄与者ライセンス同意書（CLA）に同意したものとみなされます。これには著作者人格権の不行使や、オーナーによる将来のライセンス変更・商用製品への組み込みの許可が含まれます。詳細は [CONTRIBUTING.ja.md](CONTRIBUTING.ja.md) をご確認ください。