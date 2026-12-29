use gpui::{
    Context, Entity, Hsla, Modifiers, MouseButton, TestAppContext, VisualTestContext, Window, div,
    hsla, point, prelude::*, px, rgb,
};
use luminescent_ui_gpui::{ColorPickerState, Theme, init};

struct Picker(Entity<ColorPickerState>);

impl Render for Picker {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div().w(px(346.)).child(
            Theme::default()
                .color_picker(&self.0)
                .horizontal(true)
                .opacity(true),
        )
    }
}

fn draw(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn open(cx: &mut TestAppContext) -> (Entity<ColorPickerState>, &mut VisualTestContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|window, cx| {
        Picker(cx.new(|cx| ColorPickerState::new(window, cx).default_value(rgb(0xff0000))))
    });
    draw(cx);
    (view.read_with(cx, |v, _| v.0.clone()), cx)
}

fn click(cx: &mut VisualTestContext, x: f32, y: f32) {
    cx.simulate_click(point(px(x), px(y)), Modifiers::default());
    draw(cx);
}

#[gpui::test]
fn hue_survives_grayscale_and_alpha_is_independent(cx: &mut TestAppContext) {
    let (state, cx) = open(cx);
    let value = |cx: &VisualTestContext| state.read_with(cx, |s, _| s.value().unwrap());
    click(cx, 162., 117.);
    let hue = value(cx).h;
    assert!((hue - 1. / 3.).abs() < 0.001);
    click(cx, 17., 92.);
    assert_eq!(value(cx), hsla(hue, 0., 0.5, 1.));
    click(cx, 117., 92.);
    let green = value(cx).to_rgb();
    assert!(green.g > 0.49 && green.r < 0.11 && green.b < 0.11);
    click(cx, 92., 183.);
    assert_eq!(value(cx).a, 0.5);
    cx.simulate_keystrokes("right right");
    assert!((value(cx).a - 0.48).abs() < 0.001);
    assert_eq!(value(cx).h, hue);
}

#[gpui::test]
fn drag_outside_clamps_to_the_active_channel(cx: &mut TestAppContext) {
    let (state, cx) = open(cx);
    let left = MouseButton::Left;
    let mods = Modifiers::default();
    cx.simulate_mouse_down(point(px(60.), px(60.)), left, mods);
    cx.simulate_mouse_move(point(px(98.), px(60.)), left, mods);
    cx.simulate_mouse_move(point(px(200.), px(1.)), left, mods);
    cx.simulate_mouse_up(point(px(200.), px(1.)), left, mods);
    assert_eq!(state.read_with(cx, |s, _| s.value()), Some(Hsla::red()));
    cx.simulate_mouse_move(point(px(60.), px(60.)), None, mods);
    assert_eq!(state.read_with(cx, |s, _| s.value()), Some(Hsla::red()));
}

#[gpui::test]
fn swatches_and_hex_edits_share_the_same_model(cx: &mut TestAppContext) {
    let (state, cx) = open(cx);
    click(cx, 190., 82.);
    let input = state.read_with(cx, |s, _| s.hex_input().clone());
    assert_eq!(input.read_with(cx, |i, _| i.value()), "#FAEDCB");
    cx.update(|window, cx| {
        input.update(cx, |input, cx| {
            input.focus(window, cx);
            input.select_all(window, cx);
        });
    });
    cx.simulate_input("#08F8");
    let expected: Hsla = gpui::rgba(0x0088ff88).into();
    assert_eq!(
        state.read_with(cx, |s, _| s.displayed_color()),
        Some(expected)
    );
    assert_ne!(state.read_with(cx, |s, _| s.value()), Some(expected));
    cx.simulate_keystrokes("enter");
    assert_eq!(state.read_with(cx, |s, _| s.value()), Some(expected));
    assert_eq!(input.read_with(cx, |i, _| i.value()), "#0088FF88");
}
