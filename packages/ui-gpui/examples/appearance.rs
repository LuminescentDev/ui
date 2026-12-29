//! Run with cargo run --example appearance.
mod support;

use gpui::{Context, Entity, FontWeight, Window, div, prelude::*, px, rgb, size};
use luminescent_ui_gpui::{ColorPickerState, Theme};

struct Appearance {
    radius: u8,
    accent: Entity<ColorPickerState>,
}

impl Render for Appearance {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme {
            accent: self
                .accent
                .read(cx)
                .displayed_color()
                .unwrap_or_else(|| Theme::default().accent.into())
                .into(),
            radius: self.radius.into(),
            ..Theme::default()
        };
        div()
            .size_full()
            .flex()
            .items_center()
            .justify_center()
            .bg(rgb(0x030712))
            .child(
                ui.card()
                    .w(px(404.))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .gap_2()
                            .child(div().size_4().rounded_full().bg(ui.accent))
                            .text_2xl()
                            .font_weight(FontWeight::BOLD)
                            .child("Appearance"),
                    )
                    .child(
                        ui.label("Corners").child(
                            ui.select_menu("corners", "Corners", self.radius)
                                .options([(0, "Square"), (8, "Default"), (16, "Round")])
                                .on_change(cx.listener(|view, radius, _, cx| {
                                    view.radius = *radius;
                                    cx.notify();
                                })),
                        ),
                    )
                    .child(
                        ui.label("Accent color")
                            .child(ui.color_picker(&self.accent).horizontal(true).opacity(true)),
                    )
                    .child(
                        ui.dropdown("more", "Actions")
                            .child(ui.menu_item("reset").child("Reset to defaults").on_click(
                                cx.listener(|view, _, window, cx| {
                                    view.radius = 8;
                                    view.accent.update(cx, |s, cx| {
                                        s.set_value(Theme::default().accent, window, cx)
                                    });
                                    cx.notify();
                                }),
                            ))
                            .child(
                                ui.menu_item("close")
                                    .child("Close")
                                    .on_click(|_, window, _| window.remove_window()),
                            ),
                    ),
            )
    }
}

fn main() -> std::process::ExitCode {
    support::run(size(px(520.), px(680.)), |window, cx| Appearance {
        radius: 8,
        accent: cx
            .new(|cx| ColorPickerState::new(window, cx).default_value(Theme::default().accent)),
    })
}
