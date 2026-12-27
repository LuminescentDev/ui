<img src="./branding.png" width="400" alt="Luminescent UI">

## Tailwind CSS

In a project using Tailwind CSS v4, install the shared styles.

```bash
pnpm add @luminescent/ui
```

Import Luminescent UI after Tailwind in your main stylesheet. The package includes
the theme and utilities such as `lum-btn`, `lum-card`, and `lum-bg-*`.

```css
@import 'tailwindcss';
@import '@luminescent/ui';
```

```html
<button type="button" class="lum-btn lum-bg-lum-accent">Save</button>
```

See the [component examples](https://ui.luminescent.dev/docs/) for more utilities
and their variants.

### Optional Markdown formatting

To style headings, lists, tables, and other elements, add this import after the
two above. It applies to the entire stylesheet. See the
[Markdown examples](https://ui.luminescent.dev/docs/markdown/).

```css
@import '@luminescent/ui/formatting';
```

## Qwik and React components

Install the package for your framework alongside `@luminescent/ui`. Add the
matching `@source` directive after the CSS imports so Tailwind scans the
component classes. The paths below assume the stylesheet is `src/global.css`.
Adjust them relative to your stylesheet.

### Qwik

```bash
pnpm add @luminescent/ui-qwik
```

```css
@source "../node_modules/@luminescent/ui-qwik/lib";
```

### React

```bash
pnpm add @luminescent/ui-react
```

```css
@source "../node_modules/@luminescent/ui-react/dist";
```

## GPUI components

The [Rust library and interactive example](packages/ui-gpui/README.md) bring
Luminescent buttons, cards, text inputs, toggles, ranges and tabs to GPUI.

```sh
cargo run --manifest-path packages/ui-gpui/Cargo.toml --example controls
```
