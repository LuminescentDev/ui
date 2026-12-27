//! Run with cargo run --example controls.
use gpui::{
    App, Bounds, Context, Entity, FontWeight, Window, WindowBounds, WindowOptions, div, prelude::*,
    px, rgb, size,
};
use gpui_platform::application;
use luminescent_ui_gpui::{
    CheckboxState, InputState, RangeState, Root, Theme, number_state, range_state,
};

struct Preferences {
    name: Entity<InputState>,
    repeats: Entity<InputState>,
    size: Entity<RangeState>,
    enabled: bool,
    compact: bool,
    rounded: bool,
}

impl Render for Preferences {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme::default();
        let view = cx.entity().downgrade();
        let toggle = view.clone();
        let amount = self.size.read(cx).value().end();

        div()
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .bg(rgb(0x030712))
            .child(
                ui.card()
                    .w(px(380.))
                    .child(
                        div()
                            .text_2xl()
                            .font_weight(FontWeight::BOLD)
                            .child("Preferences"),
                    )
                    .child(
                        ui.label("Display name")
                            .child(ui.input("Display name", &self.name)),
                    )
                    .child(
                        ui.label("Repeat count")
                            .child(ui.number_input("Repeat count", &self.repeats)),
                    )
                    .child(
                        ui.label("Corners").child(
                            ui.tabs("corners").children(
                                ["Default", "Round"].into_iter().enumerate().map(
                                    |(index, title)| {
                                        ui.tab(("style", index), self.rounded == (index == 1))
                                            .accessibility_label(title)
                                            .flex_1()
                                            .child(title)
                                            .on_click(cx.listener(move |this, _, _, cx| {
                                                this.rounded = index == 1;
                                                cx.notify();
                                            }))
                                    },
                                ),
                            ),
                        ),
                    )
                    .child(
                        ui.toggle("effects", self.enabled, self.rounded)
                            .child("Enable effects")
                            .on_change(move |checked, _, _, cx| {
                                _ = toggle.update(cx, |this, cx| {
                                    this.enabled = checked;
                                    cx.notify();
                                });
                            }),
                    )
                    .child(
                        ui.label(format!("Intensity  {amount:.0}%")).child(
                            ui.range_input("Intensity", &self.size)
                                .disabled(!self.enabled),
                        ),
                    )
                    .child(
                        ui.checkbox("compact", self.compact, self.rounded)
                            .child("Compact layout")
                            .on_change(move |value, _, _, cx| {
                                _ = view.update(cx, |this, cx| {
                                    this.compact = value == CheckboxState::Checked;
                                    cx.notify();
                                });
                            }),
                    )
                    .child(
                        ui.button_container()
                            .child(ui.button_item("reset").child("Reset").on_click(cx.listener(
                                |this, _, window, cx| {
                                    this.enabled = true;
                                    this.rounded = false;
                                    this.compact = false;
                                    this.name
                                        .update(cx, |s, cx| s.set_value("Studio", window, cx));
                                    this.repeats
                                        .update(cx, |s, cx| s.set_value("3", window, cx));
                                    this.size.update(cx, |s, cx| s.set_value(60., window, cx));
                                    cx.notify();
                                },
                            )))
                            .child(
                                ui.button_item("close")
                                    .child("Done")
                                    .on_click(|_, window, _| window.remove_window()),
                            ),
                    ),
            )
    }
}

fn main() {
    application().run(|cx: &mut App| {
        luminescent_ui_gpui::init(cx);
        let bounds = Bounds::centered(None, size(px(500.), px(680.)), cx);
        cx.open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(bounds)),
                ..Default::default()
            },
            |window, cx| {
                window.set_window_title("Luminescent UI");
                let view = cx.new(|cx| Preferences {
                    name: cx.new(|cx| InputState::new(window, cx).default_value("Studio")),
                    repeats: cx
                        .new(|cx| number_state(window, cx).min(1.).max(10.).default_value("3")),
                    size: cx.new(|_| range_state(0., 100., 5., 60.)),
                    enabled: true,
                    compact: false,
                    rounded: false,
                });
                cx.new(|cx| Root::new(view, window, cx))
            },
        )
        .detach_and_log_err(cx);
        cx.on_window_closed(|cx, _| cx.quit()).detach();
        cx.activate(true);
    });
}
