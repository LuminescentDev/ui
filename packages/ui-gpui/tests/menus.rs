use gpui::{
    Context, KeyUpEvent, Keystroke, Modifiers, TestAppContext, VisualTestContext, Window, div,
    point, prelude::*, px,
};
use luminescent_ui_gpui::{Theme, init};

// Menus accept non-Clone values with no Hash or Default implementation.
#[derive(PartialEq)]
struct Choice(usize);

struct Menu {
    value: usize,
    changes: Vec<usize>,
    disabled: bool,
    values: Vec<usize>,
}

impl Default for Menu {
    fn default() -> Self {
        Self {
            value: 1,
            changes: Vec::new(),
            disabled: false,
            values: vec![0, 1, 2],
        }
    }
}

impl Render for Menu {
    fn render(&mut self, _: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let ui = Theme::default();
        div()
            .flex()
            .flex_col()
            .w(px(300.))
            .child(
                ui.select_menu("size", "Size", Choice(self.value))
                    .options(
                        self.values
                            .iter()
                            .map(|&i| (Choice(i), format!("Size {i}"))),
                    )
                    .disabled(self.disabled)
                    .on_change(cx.listener(|this, value: &Choice, _, cx| {
                        this.value = value.0;
                        this.changes.push(value.0);
                        cx.notify();
                    })),
            )
            .child(
                ui.dropdown("more", "More")
                    .child(ui.button("choose").child("Choose").on_click(cx.listener(
                        |this, _, _, cx| {
                            this.changes.push(10);
                            cx.notify();
                        },
                    ))),
            )
    }
}

fn draw(cx: &mut VisualTestContext) {
    cx.update(|window, cx| window.draw(cx).clear(cx));
}

fn click(cx: &mut VisualTestContext, y: f32) {
    cx.simulate_click(point(px(25.), px(y)), Modifiers::default());
    draw(cx);
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_keystrokes(key);
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
    draw(cx);
}

#[gpui::test]
fn focus_moves_independently_of_selection_and_escape_cancels(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    press(cx, "down");
    view.read_with(cx, |v, _| assert!(v.changes.is_empty()));
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [2]));
    press(cx, "space");
    press(cx, "home");
    press(cx, "escape");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [2]));
    press(cx, "enter");
    press(cx, "home");
    press(cx, "up");
    press(cx, "space");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [2, 0]));
}

#[gpui::test]
fn disabled_and_empty_lists_never_commit(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu {
        disabled: true,
        ..Menu::default()
    });
    draw(cx);
    click(cx, 20.);
    press(cx, "enter");
    view.update(cx, |v, cx| {
        v.disabled = false;
        v.values.clear();
        cx.notify();
    });
    draw(cx);
    click(cx, 20.);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert!(v.changes.is_empty()));
}

#[gpui::test]
fn pointer_picks_once_and_closes_the_panel(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    click(cx, 120.);
    click(cx, 120.);
    view.read_with(cx, |v, _| assert_eq!(v.changes, [1]));
    click(cx, 60.);
    click(cx, 120.);
    click(cx, 120.);
    view.read_with(cx, |v, _| assert_eq!(v.changes, [1, 10]));
}

#[gpui::test]
fn missing_value_falls_back_to_first_and_long_lists_scroll(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu {
        value: 100,
        values: (0..30).collect(),
        ..Menu::default()
    });
    draw(cx);
    click(cx, 20.);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [0]));
    click(cx, 20.);
    press(cx, "end");
    click(cx, 312.);
    view.read_with(cx, |v, _| assert_eq!(v.changes, [0, 29]));
}

#[gpui::test]
fn a_removed_option_never_leaves_focus_on_a_stale_value(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    press(cx, "end");
    view.update(cx, |v, cx| {
        v.values.truncate(1);
        cx.notify();
    });
    draw(cx);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [0]));
}

#[gpui::test]
fn reordering_an_open_menu_keeps_the_highlighted_value(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    press(cx, "end");
    view.update(cx, |v, cx| {
        v.values = vec![2, 0, 1];
        cx.notify();
    });
    draw(cx);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [2]));
}

#[gpui::test]
fn removing_a_middle_row_restores_the_current_selection(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu {
        value: 0,
        ..Menu::default()
    });
    draw(cx);
    click(cx, 20.);
    press(cx, "down");
    view.update(cx, |v, cx| {
        v.values.remove(1);
        cx.notify();
    });
    draw(cx);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [0]));
}

#[gpui::test]
fn a_moved_option_scrolls_into_view_when_rows_are_inserted(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    press(cx, "end");
    view.update(cx, |v, cx| {
        v.values.splice(2..2, 3..32);
        cx.notify();
    });
    draw(cx);
    view.read_with(cx, |v, _| assert!(v.changes.is_empty()));
    click(cx, 312.);
    view.read_with(cx, |v, _| assert_eq!(v.changes, [2]));
}

#[gpui::test]
fn clearing_the_open_menu_prevents_a_stale_commit(cx: &mut TestAppContext) {
    cx.update(init);
    let (view, cx) = cx.add_window_view(|_, _| Menu::default());
    draw(cx);
    click(cx, 20.);
    press(cx, "end");
    view.update(cx, |v, cx| {
        v.values.clear();
        cx.notify();
    });
    draw(cx);
    press(cx, "enter");
    view.read_with(cx, |v, _| assert!(v.changes.is_empty()));
    view.update(cx, |v, cx| {
        v.values = vec![9, 8, 7];
        cx.notify();
    });
    draw(cx);
    click(cx, 20.);
    press(cx, "down");
    press(cx, "enter");
    view.read_with(cx, |v, _| assert_eq!(v.changes, [8]));
}
