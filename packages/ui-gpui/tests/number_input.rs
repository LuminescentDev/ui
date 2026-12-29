use gpui::{
    Context, Entity, Modifiers, TestAppContext, VisualTestContext, Window, div, point, prelude::*,
    px,
};
use luminescent_ui_gpui::{InputState, Theme, init, number_state};

struct Form(Entity<InputState>);

impl Render for Form {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .w(px(270.))
            .child(Theme::default().number_input("Volume", &self.0))
    }
}

fn repaint(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

#[gpui::test]
fn keyboard_and_buttons_share_bounds_and_disabled_state(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|window, cx| {
        Form(cx.new(|cx| number_state(window, cx).min(0.).max(1.).step(0.25)))
    });
    let value = |cx: &VisualTestContext| view.read_with(cx, |view, cx| view.0.read(cx).value());
    repaint(cx);
    cx.simulate_click(point(px(20.), px(20.)), Modifiers::default());
    assert_eq!(value(cx).as_ref(), "0");
    cx.simulate_click(point(px(250.), px(20.)), Modifiers::default());
    assert_eq!(value(cx).as_ref(), "0.25");
    repaint(cx);
    cx.simulate_keystrokes("up up up up");
    assert_eq!(value(cx).as_ref(), "1.00");
    cx.simulate_keystrokes("down");
    assert_eq!(value(cx).as_ref(), "0.75");
    view.update(cx, |view, cx| {
        view.0.update(cx, |state, cx| state.set_disabled(true, cx));
        cx.notify();
    });
    repaint(cx);
    cx.simulate_click(point(px(20.), px(20.)), Modifiers::default());
    assert_eq!(value(cx).as_ref(), "0.75");
    cx.simulate_keystrokes("up");
    assert_eq!(value(cx).as_ref(), "0.75");
}
