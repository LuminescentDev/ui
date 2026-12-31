# @luminescent/ui-gpui

Rust components styled after [Luminescent UI](../ui/src/index.css) and
[the Qwik components](../ui-qwik/src/components/elements). The Cargo package
is `luminescent-ui-gpui`. It uses GPUI 0.3 and the unstyled interaction,
accessibility and editing primitives from GPUI Base.

## Try it

With a stable Rust toolchain and GPUI's native build dependencies installed,
run the interactive [preferences example](examples/controls.rs).

```sh
cargo run --manifest-path packages/ui-gpui/Cargo.toml --example controls
cargo run --manifest-path packages/ui-gpui/Cargo.toml --example appearance
cargo run --manifest-path packages/ui-gpui/Cargo.toml --example navigation
```

The examples share a [window setup helper](examples/support/mod.rs).
It initializes the theme, wraps the view in `Root` and reports startup
errors. Run the examples from a graphical session.

## In an application

Add the library to your application's Cargo dependencies. Pin the Git
revision in your application's lockfile for reproducible builds.

```toml
[dependencies]
gpui = "0.3"
gpui_platform = { version = "0.3", features = ["x11", "wayland", "font-kit"] }
luminescent-ui-gpui = { git = "https://github.com/LuminescentDev/ui.git", branch = "qwik-v2" }
```

Call `luminescent_ui_gpui::init(cx)` once when starting GPUI. Wrap your
view in `cx.new(|cx| Root::new(view, window, cx))` for keyboard traversal.
Build components with a copy of `Theme`. You can override the public palette
and radius fields, then call `theme.init(cx)` in place of the default init.

```rust
use gpui::{div, prelude::*};
use luminescent_ui_gpui::Theme;

let ui = Theme::default();
let actions = ui.button_container()
    .child(ui.button_item("back").child("Back").on_click(|_, window, _| {
        window.remove_window();
    }))
    .child(ui.button_item("apply").child("Apply").disabled(true));
let panel = ui.card().child(div().child("Preferences")).child(actions);
```

| Qwik or CSS reference   | GPUI builder                                                              |
| ----------------------- | ------------------------------------------------------------------------- |
| `lum-card`, `lum-btn`   | `card`, `button`                                                          |
| `Anchor`                | `anchor` with an optional copyable `href`                                 |
| `Nav`                   | `nav` with optional `start`, `center`, `end` slots and a floating variant |
| `Sidebar`               | `sidebar` with a `title` slot and scrollable children                     |
| `ButtonContainer`       | `button_container` with `button_item` children                            |
| `ColorPicker`           | `color_picker` with a retained `Entity<ColorPickerState>`                 |
| `Label` and `lum-input` | `label` and `input` with a retained `Entity<InputState>`                  |
| `NumberInput`           | `number_input` with `cx.new(\|cx\| number_state(window, cx).max(10.))`    |
| `DropdownButton`        | `dropdown_button` for custom triggers                                     |
| `Dropdown`              | `dropdown` with `menu_item` rows or arbitrary children                    |
| `SelectMenu`            | `select_menu` with typed `(value, label)` options and `on_change`         |
| `Toggle`                | `toggle` or `checkbox`, both with optional round corners                  |
| `RangeInput`            | `range_input` with `cx.new(\|_\| range_state(min, max, step, initial))`   |
| `Tabs`                  | `tabs` with `tab` children and manual activation                          |

Use stable, distinct IDs for siblings and supply accessible names for
icon-only controls. Switches, checkboxes and tabs are controlled by their
parent view. Update your model in the callback and call `cx.notify()`.
Keep input and range entities on the view between renders to preserve focus,
selection and drag state. Subscribe to `InputEvent` and `RangeEvent` when
a change should trigger a side effect.

The [appearance example](examples/appearance.rs) shows both kinds of menus.
Select menus display the first option when the current value is missing.
Empty menus are disabled. Use Enter or Space to open the list, arrows or
Home/End to move focus, Enter or Space to choose, and Escape to cancel.
When options change while the list is open, focus follows the highlighted
value. If it disappears, focus returns to the selection. Refreshing the list
does not fire `on_change`. Use `.close_on_click(false)` on a dropdown
containing a form.

The same example creates a color picker with
`cx.new(|cx| ColorPickerState::new(window, cx).default_value(ui.accent))`.
Use `.horizontal(true)` to place the palette beside the field,
`.opacity(true)` for alpha, `.preview(ColorPreview::Top)` to move the
preview, or `.colors(...)` to supply a custom palette. Use the arrow keys
on the field and tracks for fine adjustments. Hex edits update
`displayed_color()` as you type. Enter commits the edit. Subscribe to
`ColorPickerEvent::Change` for committed colors.

The [navigation example](examples/navigation.rs) switches to a select menu
when the sidebar hides below 1024px. Use `.min_window_width(px(0.))` for an
always-visible sidebar. Place it after the content and set `.right(true)` for
a right-hand panel. Headings built with `anchor` copy the supplied link on
activation. Add `.on_click(...)` to handle navigation in your application.

The shuffle and link icons are from [Lucide](icons/LICENSE).

## Verification

The Rust package has dedicated Nx targets so the existing web build can run
without a Rust toolchain.

```sh
pnpm nx run @luminescent/ui-gpui:build.gpui
pnpm nx run @luminescent/ui-gpui:typecheck.gpui
pnpm nx run @luminescent/ui-gpui:lint.gpui
pnpm nx run @luminescent/ui-gpui:test.gpui
```
