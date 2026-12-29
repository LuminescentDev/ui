use gpui::{
    Context, KeyUpEvent, Keystroke, Modifiers, TestAppContext, VisualTestContext, Window, div,
    point, prelude::*, px, size,
};
use luminescent_ui_gpui::{Theme, init};

const TARGET: &str = "app://guide#sound";

struct Guide {
    copies: usize,
    selections: usize,
}

impl Render for Guide {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme::default();
        div()
            .size_full()
            .flex()
            .flex_col()
            .child(
                ui.anchor("title")
                    .href(TARGET)
                    .child(div().w(px(100.)).h(px(30.)).child("Sound"))
                    .on_click(cx.listener(|this, _, _, _| this.copies += 1)),
            )
            .child(
                ui.sidebar("guide").w(px(220.)).pt_0().child(
                    ui.menu_item("sound")
                        .child("Sound")
                        .on_click(cx.listener(|this, _, _, _| this.selections += 1)),
                ),
            )
    }
}

fn draw(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn only_the_link_copies_the_target_for_mouse_and_keyboard(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Guide {
        copies: 0,
        selections: 0,
    });
    draw(cx);
    cx.simulate_click(point(px(20.), px(15.)), Modifiers::default());
    assert!(cx.read_from_clipboard().is_none());
    cx.simulate_click(point(px(118.), px(15.)), Modifiers::default());
    assert_eq!(
        cx.read_from_clipboard().unwrap().text().as_deref(),
        Some(TARGET)
    );
    draw(cx);
    cx.simulate_keystrokes("enter");
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse("enter").unwrap(),
    });
    assert_eq!(view.read_with(cx, |v, _| v.copies), 2);
}

#[gpui::test]
fn the_hidden_sidebar_no_longer_receives_clicks(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Guide {
        copies: 0,
        selections: 0,
    });
    for (width, expected) in [(1024., 1), (1023., 1), (1200., 2)] {
        cx.simulate_resize(size(px(width), px(450.)));
        draw(cx);
        cx.simulate_click(point(px(56.), px(65.)), Modifiers::default());
        assert_eq!(view.read_with(cx, |v, _| v.selections), expected);
    }
}
