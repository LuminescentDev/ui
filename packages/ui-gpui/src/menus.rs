use crate::{Button, Theme};
use gpui::{
    Anchor, AnyElement, App, Div, ElementId, FocusHandle, KeyDownEvent, PathBuilder, Role,
    ScrollHandle, SharedString, Stateful, Window, canvas, div, point, prelude::*, px,
};
use gpui_base::Popover;
use std::rc::Rc;

impl Theme {
    /// A standalone trigger, for applications that manage their own popup.
    pub fn dropdown_button(
        self,
        id: impl Into<ElementId>,
        caption: impl IntoElement,
        opened: bool,
    ) -> Button {
        let arrow = canvas(
            |_, _, _| (),
            move |bounds, _, window, _| {
                let center = bounds.center();
                let dy = px(if opened { -2.5 } else { 2.5 });
                let mut path = PathBuilder::stroke(px(1.7));
                path.move_to(center + point(px(-5.), -dy));
                path.line_to(center + point(px(0.), dy));
                path.line_to(center + point(px(5.), -dy));
                if let Ok(path) = path.build() {
                    window.paint_path(path, self.text);
                }
            },
        )
        .size_4()
        .flex_none();
        self.button(id)
            .justify_between()
            .aria_expanded(opened)
            .child(div().min_w_0().truncate().child(caption))
            .child(arrow)
    }

    /// A transparent menu row with left-aligned content.
    pub fn menu_item(self, id: impl Into<ElementId>) -> Button {
        self.button_item(id).flex_none().px_4().justify_start()
    }

    /// A dropdown that takes arbitrary children. By default a click inside
    /// the panel closes it, as in the Qwik component.
    pub fn dropdown(self, id: impl Into<ElementId>, caption: impl IntoElement) -> Dropdown {
        Dropdown {
            theme: self,
            id: id.into(),
            caption: caption.into_any_element(),
            anchor: Anchor::TopLeft,
            disabled: false,
            close_on_click: true,
            children: Vec::new(),
        }
    }

    /// A controlled select. Options can use any comparable application value.
    pub fn select_menu<T: PartialEq + 'static>(
        self,
        id: impl Into<ElementId>,
        label: impl Into<SharedString>,
        selected: T,
    ) -> SelectMenu<T> {
        SelectMenu {
            theme: self,
            id: id.into(),
            label: label.into(),
            selected,
            options: vec![],
            anchor: Anchor::TopLeft,
            disabled: false,
            on_change: None,
        }
    }

    fn menu_panel(self) -> Stateful<Div> {
        self.card()
            .id("panel")
            .p_1()
            .gap_1()
            .max_h(px(288.))
            .bg(self.input)
            .border_color(self.edge(self.input))
            .overflow_y_scroll()
    }
}

/// A popover with the Qwik trigger, panel spacing and dismissal behavior.
#[derive(IntoElement)]
pub struct Dropdown {
    theme: Theme,
    id: ElementId,
    caption: AnyElement,
    anchor: Anchor,
    disabled: bool,
    close_on_click: bool,
    children: Vec<AnyElement>,
}

impl Dropdown {
    /// Set the panel corner attached to the trigger. Defaults to below left.
    pub fn anchor(mut self, anchor: Anchor) -> Self {
        self.anchor = anchor;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    /// Set to false for forms and other interactive panel content.
    pub fn close_on_click(mut self, close: bool) -> Self {
        self.close_on_click = close;
        self
    }

    fn popover(self, trigger: impl FnOnce(Button) -> Button + 'static) -> Popover {
        Popover::new(self.id)
            .anchor(self.anchor)
            .offset(px(8.))
            .when(self.disabled, |popup| popup.open(false))
            .trigger_with(move |open, _, _| {
                let button = self
                    .theme
                    .dropdown_button("trigger", self.caption, open)
                    .w_full()
                    .disabled(self.disabled);
                trigger(button).into_any_element()
            })
    }
}

impl ParentElement for Dropdown {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Dropdown {
    fn render(mut self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let panel = self
            .theme
            .menu_panel()
            .children(std::mem::take(&mut self.children));
        let close = self.close_on_click;
        self.popover(|button| button).content(move |_, _, cx| {
            let popup = cx.entity();
            panel.when(close, |panel| {
                panel.on_click(move |_, window, cx| {
                    popup.update(cx, |state, cx| state.dismiss(window, cx));
                })
            })
        })
    }
}

type ChangeHandler<T> = Rc<dyn Fn(&T, &mut Window, &mut App)>;

/// A single-choice list. Arrow keys and Home/End move focus without committing.
#[derive(IntoElement)]
pub struct SelectMenu<T: PartialEq + 'static> {
    theme: Theme,
    id: ElementId,
    label: SharedString,
    selected: T,
    options: Vec<(T, SharedString)>,
    anchor: Anchor,
    disabled: bool,
    on_change: Option<ChangeHandler<T>>,
}

impl<T: PartialEq + 'static> SelectMenu<T> {
    pub fn options(
        mut self,
        options: impl IntoIterator<Item = (T, impl Into<SharedString>)>,
    ) -> Self {
        self.options.extend(
            options
                .into_iter()
                .map(|(value, name)| (value, name.into())),
        );
        self
    }

    pub fn anchor(mut self, anchor: Anchor) -> Self {
        self.anchor = anchor;
        self
    }

    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }

    pub fn on_change(mut self, handler: impl Fn(&T, &mut Window, &mut App) + 'static) -> Self {
        self.on_change = Some(Rc::new(handler));
        self
    }
}

struct ListFocus<T> {
    options: Rc<Vec<(T, SharedString)>>,
    handles: Vec<FocusHandle>,
    scroll: ScrollHandle,
}

impl<T: PartialEq> ListFocus<T> {
    fn sync(
        &mut self,
        options: Rc<Vec<(T, SharedString)>>,
        selected: usize,
        disabled: bool,
        window: &Window,
        cx: &mut App,
    ) {
        let count = options.len();
        // Grow first and truncate last so the focused handle can move in
        // either direction when the list changes length.
        self.handles
            .resize_with(count.max(self.handles.len()), || cx.focus_handle());
        if !disabled
            && count > 0
            && let Some(index) = self.handles.iter().position(|h| h.is_focused(window))
            && let Some((old, _)) = self.options.get(index)
            && options.get(index).is_none_or(|(value, _)| value != old)
        {
            let target = options
                .iter()
                .position(|(v, _)| v == old)
                .unwrap_or(selected);
            self.handles.swap(index, target);
            self.scroll.scroll_to_item(target);
        }
        self.handles.truncate(count);
        self.options = options;
    }

    fn navigate(&self, event: &KeyDownEvent, window: &mut Window, cx: &mut App) {
        if event.keystroke.modifiers != Default::default() {
            return;
        }
        let Some(index) = self.handles.iter().position(|h| h.is_focused(window)) else {
            return;
        };
        let last = self.handles.len() - 1;
        let target = match event.keystroke.key.as_str() {
            "home" => 0,
            "end" => last,
            "up" => index.saturating_sub(1),
            "down" => (index + 1).min(last),
            _ => return,
        };
        self.scroll.scroll_to_item(target);
        self.handles[target].focus(window, cx);
        cx.stop_propagation();
    }
}

impl<T: PartialEq + 'static> RenderOnce for SelectMenu<T> {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let ui = self.theme;
        let selected = self
            .options
            .iter()
            .position(|(value, _)| value == &self.selected)
            .unwrap_or(0);
        let caption = self
            .options
            .get(selected)
            .map(|(_, name)| name.clone())
            .unwrap_or_default();
        // Share one snapshot with the click handlers. Values need only
        // PartialEq, and a live refresh can still identify the focused row.
        let options = Rc::new(self.options);
        let focus = window.use_keyed_state((self.id.clone(), "options"), cx, |_, _| ListFocus {
            options: options.clone(),
            handles: Vec::new(),
            scroll: ScrollHandle::default(),
        });
        focus.update(cx, |list, cx| {
            list.sync(options.clone(), selected, self.disabled, window, cx)
        });
        let label = self.label.clone();
        let list = focus.read(cx);
        let scroll = list.scroll.clone();
        ui.dropdown(self.id, caption.clone())
            .anchor(self.anchor)
            .disabled(self.disabled || options.is_empty())
            .popover(move |button| {
                button
                    .role(Role::ComboBox)
                    .accessibility_label(label)
                    .aria_value(caption)
            })
            .when_some(list.handles.get(selected), |popup, handle| {
                popup.track_focus(handle)
            })
            .on_open_change(move |open, _, _| {
                if *open {
                    scroll.scroll_to_item(selected);
                }
            })
            .content(move |_, _, cx| {
                let popup = cx.entity();
                let list = focus.read(cx);
                ui.menu_panel()
                    .role(Role::ListBox)
                    .aria_label(self.label)
                    .track_scroll(&list.scroll)
                    .on_key_down({
                        let focus = focus.clone();
                        move |event, window, cx| {
                            focus.update(cx, |list, cx| list.navigate(event, window, cx))
                        }
                    })
                    .children(options.iter().enumerate().map(|(index, (_, name))| {
                        let options = options.clone();
                        let popup = popup.clone();
                        let change = self.on_change.clone();
                        let active = index == selected;
                        ui.menu_item(("option", index))
                            .role(Role::ListBoxOption)
                            .aria_selected(active)
                            .track_focus(&list.handles[index])
                            .tab_stop(active)
                            .when(active, |item| {
                                item.bg(ui.accent.opacity(0.8)).hover(|s| s.bg(ui.accent))
                            })
                            .focus_visible(|s| s.border_color(ui.text))
                            .child(name.clone())
                            .on_click(move |_, window, cx| {
                                popup.update(cx, |state, cx| state.dismiss(window, cx));
                                if let Some(change) = &change {
                                    change(&options[index].0, window, cx);
                                }
                            })
                    }))
            })
    }
}
