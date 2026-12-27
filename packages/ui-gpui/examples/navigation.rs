//! Resize below 1024px to switch from the sidebar to a menu.
use gpui::{
    App, Bounds, Context, FontWeight, Window, WindowBounds, WindowOptions, div, prelude::*, px,
    rgb, size,
};
use gpui_platform::application;
use luminescent_ui_gpui::{Root, Theme};

const SECTIONS: [(&str, &str, &str); 3] = [
    (
        "Try it",
        "try-it",
        "Run cargo run --example controls in the GPUI package.",
    ),
    (
        "In an application",
        "in-an-application",
        "Initialize the theme once and wrap the main view in Root.",
    ),
    (
        "Verification",
        "verification",
        "Run cargo test to exercise the components.",
    ),
];

#[derive(Default)]
struct Guide {
    page: usize,
    copied: bool,
    floating: bool,
}

impl Guide {
    fn select(&mut self, index: usize, cx: &mut Context<Self>) {
        self.page = index;
        self.copied = false;
        cx.notify();
    }
}

impl Render for Guide {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme::default();
        let (title, fragment, body) = SECTIONS[self.page];
        let narrow = window.viewport_size().width < px(1024.);
        let sections = SECTIONS
            .iter()
            .enumerate()
            .map(|(i, section)| (i, section.0));
        let header = ui.nav("header").start("Luminescent UI").end(
            div()
                .w(px(210.))
                .when(narrow, |d| {
                    d.child(
                        ui.select_menu("pages", "Guide section", self.page)
                            .options(sections.clone())
                            .on_change(cx.listener(|this, index, _, cx| this.select(*index, cx))),
                    )
                })
                .when(!narrow, |d| {
                    d.child(
                        ui.button("float")
                            .w_full()
                            .child(if self.floating {
                                "Dock sidebar"
                            } else {
                                "Float sidebar"
                            })
                            .on_click(cx.listener(|this, _, _, cx| {
                                this.floating = !this.floating;
                                cx.notify();
                            })),
                    )
                }),
        );
        let sidebar = ui
            .sidebar("guide")
            .w(px(248.))
            .pt_6()
            .floating(self.floating)
            .title(div().font_weight(FontWeight::BOLD).child("GPUI guide"))
            .children(sections.map(|(index, name)| {
                ui.menu_item(("section", index))
                    .when(index == self.page, |item| item.bg(ui.input))
                    .child(name)
                    .on_click(cx.listener(move |this, _, _, cx| this.select(index, cx)))
            }));
        let article = div().flex_1().p_8().flex().flex_col().gap_4()
            .child(ui.anchor("section-link")
                .text_2xl().font_weight(FontWeight::BOLD).child(title)
                .href(format!("https://github.com/LuminescentDev/ui/tree/qwik-v2/packages/ui-gpui#{fragment}"))
                .on_click(cx.listener(|this, _, _, cx| {
                    this.copied = true;
                    cx.notify();
                })))
            .child(body)
            .when(self.copied, |d| d.child(div().text_color(ui.secondary).child("Copied link")));
        div()
            .size_full()
            .flex()
            .flex_col()
            .bg(rgb(0x030712))
            .text_color(ui.text)
            .child(header)
            .child(
                div()
                    .flex()
                    .flex_1()
                    .min_h_0()
                    .child(sidebar)
                    .child(article),
            )
    }
}

fn main() {
    application().run(|cx: &mut App| {
        luminescent_ui_gpui::init(cx);
        let bounds = Bounds::centered(None, size(px(1060.), px(520.)), cx);
        cx.open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(bounds)),
                ..Default::default()
            },
            |window, cx| {
                window.set_window_title("Luminescent UI");
                let view = cx.new(|_| Guide::default());
                cx.new(|cx| Root::new(view, window, cx))
            },
        )
        .detach_and_log_err(cx);
        cx.on_window_closed(|cx, _| cx.quit()).detach();
        cx.activate(true);
    });
}
