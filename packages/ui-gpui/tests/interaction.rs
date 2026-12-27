use gpui::{
    Context, KeyUpEvent, Keystroke, Modifiers, TestAppContext, VisualTestContext, Window, div,
    point, prelude::*, px,
};
use luminescent_ui_gpui::{Theme, init};
use std::{cell::Cell, rc::Rc};

struct Controls {
    toggled: Rc<Cell<bool>>,
    button: Rc<Cell<u32>>,
    tab: Rc<Cell<usize>>,
}

impl Render for Controls {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let theme = Theme::default();
        let toggled = self.toggled.clone();
        let clicks = self.button.clone();
        div()
            .flex()
            .flex_col()
            .w(px(300.))
            .child(
                theme
                    .toggle("enabled", self.toggled.get(), false)
                    .h(px(40.))
                    .child("Enabled")
                    .on_change(move |checked, _, _, _| toggled.set(checked)),
            )
            .child(
                theme
                    .button("disabled")
                    .disabled(true)
                    .h(px(40.))
                    .child("Disabled")
                    .on_click(move |_, _, _| clicks.set(clicks.get() + 1)),
            )
            .child(theme.tabs("pages").h(px(48.)).children((0..3).map(|index| {
                let selected = self.tab.clone();
                theme
                    .tab(("page", index), index == selected.get())
                    .flex_1()
                    .child(index.to_string())
                    .on_click(move |_, _, _| selected.set(index))
            })))
    }
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_keystrokes(key);
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
}

#[gpui::test]
fn switch_and_disabled_button_use_real_click_targets(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Controls {
        toggled: Rc::default(),
        button: Rc::default(),
        tab: Rc::default(),
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_click(point(px(20.), px(20.)), Modifiers::default());
    cx.simulate_click(point(px(20.), px(60.)), Modifiers::default());
    view.read_with(cx, |v, _| {
        assert!(v.toggled.get());
        assert_eq!(v.button.get(), 0);
    });
}

#[gpui::test]
fn tab_navigation_moves_focus_before_activation(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Controls {
        toggled: Rc::default(),
        button: Rc::default(),
        tab: Rc::default(),
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_click(point(px(40.), px(104.)), Modifiers::default());
    press(cx, "end");
    assert_eq!(view.read_with(cx, |v, _| v.tab.get()), 0);
    press(cx, "enter");
    assert_eq!(view.read_with(cx, |v, _| v.tab.get()), 2);
    press(cx, "right");
    press(cx, "space");
    assert_eq!(view.read_with(cx, |v, _| v.tab.get()), 0);
}

struct Form {
    input: gpui::Entity<luminescent_ui_gpui::InputState>,
    range: gpui::Entity<luminescent_ui_gpui::RangeState>,
    disabled: bool,
}

impl Render for Form {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme::default();
        div()
            .flex()
            .flex_col()
            .w(px(300.))
            .child(ui.input("Name", &self.input))
            .child(ui.range_input("Size", &self.range).disabled(self.disabled))
    }
}

#[gpui::test]
fn native_text_and_range_state_survive_redraws(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|window, cx| Form {
        input: cx.new(|cx| luminescent_ui_gpui::InputState::new(window, cx)),
        range: cx.new(|_| luminescent_ui_gpui::range_state(0., 10., 1., 5.)),
        disabled: false,
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_click(point(px(15.), px(20.)), Modifiers::default());
    cx.simulate_input("Büro");
    cx.update(|window, cx| window.draw(cx).clear(cx));
    let value = view.read_with(cx, |v, cx| v.input.read(cx).value());
    assert_eq!(value.as_ref(), "Büro");
    let bounds = view.read_with(cx, |v, cx| v.range.read(cx).bounds());
    cx.simulate_click(bounds.center(), Modifiers::default());
    cx.update(|window, cx| window.draw(cx).clear(cx));
    press(cx, "end");
    assert_eq!(
        view.read_with(cx, |v, cx| v.range.read(cx).value().end()),
        10.
    );
    view.update(cx, |v, cx| {
        v.disabled = true;
        cx.notify();
    });
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_click(point(px(15.), px(56.)), Modifiers::default());
    assert_eq!(
        view.read_with(cx, |v, cx| v.range.read(cx).value().end()),
        10.
    );
}

#[gpui::test]
fn nav_keeps_end_actions_on_the_right_when_center_is_empty(cx: &mut TestAppContext) {
    struct Bar(Rc<Cell<bool>>);
    impl Render for Bar {
        fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
            let ui = Theme::default();
            let clicked = self.0.clone();
            div().w(px(320.)).child(
                ui.nav("nav").start("Home").end(
                    ui.button("settings")
                        .child("Settings")
                        .on_click(move |_, _, _| clicked.set(true)),
                ),
            )
        }
    }

    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Bar(Rc::default()));
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.simulate_click(point(px(290.), px(25.)), Modifiers::default());
    assert!(view.read_with(cx, |v, _| v.0.get()));
}
