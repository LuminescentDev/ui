//! Luminescent UI for GPUI. Use a Theme as a set of component builders.
//! Application state and event handlers stay in the caller's GPUI view.

mod anchor;
mod color_picker;
mod controls;
mod menus;
mod nav;
mod number_input;
mod sidebar;
mod theme;

pub use anchor::Anchor;
pub use color_picker::{ColorPicker, ColorPreview};
pub use controls::{RangeInput, TextInput, range_state};
pub use gpui_base::{
    Button, Checkbox, CheckboxState, ColorPickerEvent, ColorPickerState, Root, Switch as Toggle,
    Tab, Tabs,
    input::{InputEvent, InputState},
    slider::{SliderEvent as RangeEvent, SliderState as RangeState},
};
pub use menus::{Dropdown, SelectMenu};
pub use nav::Nav;
pub use number_input::{NumberInput, number_state};
pub use sidebar::Sidebar;
pub use theme::Theme;

use gpui::{
    App, Div, ElementId, SharedString, div, linear_color_stop, linear_gradient, prelude::*, px,
};

/// Call once in the application startup closure. Use Root around the main
/// view for tab traversal, clipboard commands and platform text input.
pub fn init(cx: &mut App) {
    Theme::default().init(cx);
}

impl Theme {
    /// Initialize GPUI Base with the same token colors used by the components.
    pub fn init(self, cx: &mut App) {
        gpui_base::init(cx);
        let theme = gpui_base::Theme::global_mut(cx);
        theme.appearance = gpui_base::ThemeAppearance::Dark;
        let colors = &mut theme.tokens.colors;
        *colors = gpui_base::ColorTokens::dark();
        colors.foreground = self.text.into();
        colors.muted_foreground = self.secondary.into();
        colors.background = self.card.into();
        colors.input = self.input.into();
        colors.accent = self.accent.into();
        colors.primary = self.accent.into();
        colors.selection = self.accent.opacity(0.35).into();
    }

    /// The vertical lum-card surface. Standard GPUI style refinements apply.
    pub fn card(self) -> Div {
        div()
            .flex()
            .flex_col()
            .gap_3()
            .p_7()
            .rounded(px(self.radius))
            .border_1()
            .bg(self.card)
            .border_color(self.edge(self.card))
            .text_color(self.text)
    }

    /// The label and control form one column, separated by the label gap.
    pub fn label(self, title: impl Into<SharedString>) -> Div {
        div()
            .flex()
            .flex_col()
            .gap_1()
            .text_color(self.text)
            .child(div().flex().items_center().gap_1().child(title.into()))
    }

    /// The lum-btn utility. Add a label, an icon or both with .child(...).
    pub fn button(self, id: impl Into<ElementId>) -> Button {
        self.style_button(Button::new(id))
    }

    fn style_button(self, button: Button) -> Button {
        button
            .px_4()
            .py_2()
            .gap_2()
            .text_base()
            .line_height(px(24.))
            .text_color(self.text)
            .bg(self.input)
            .rounded(px(self.radius))
            .border_1()
            .border_color(self.edge(self.input))
            .hover(|s| s.bg(self.hover).border_color(self.edge(self.hover)))
            .active(|s| s.bg(self.hover).border_color(self.edge(self.hover)))
            .focus_visible(|s| s.border_color(self.accent))
            .styles(|s| s.disabled(|s| s.opacity(0.5)))
    }

    /// ButtonContainer with Qwik's one-unit gutter and spacing.
    pub fn button_container(self) -> Div {
        self.card()
            .flex_row()
            .items_center()
            .justify_evenly()
            .gap_1()
            .p_1()
    }

    /// An equal-width transparent child for a ButtonContainer.
    pub fn button_item(self, id: impl Into<ElementId>) -> Button {
        self.button(id)
            .flex_1()
            .p_2()
            .rounded(px(self.inner_radius()))
            .bg(gpui::transparent_black())
            .border_color(gpui::transparent_black())
    }

    /// A tab list with manual activation and arrow/Home/End focus navigation.
    pub fn tabs(self, id: impl Into<ElementId>) -> Tabs {
        Tabs::new(id)
            .flex()
            .flex_row()
            .items_stretch()
            .gap_1()
            .p_1()
            .bg(self.card)
            .rounded(px(self.radius))
            .border_1()
            .border_color(self.edge(self.card))
    }

    pub fn tab(self, id: impl Into<ElementId>, selected: bool) -> Tab {
        let gradient = linear_gradient(
            180.,
            linear_color_stop(self.accent, 0.),
            linear_color_stop(theme::mix(self.accent, self.gradient, 0.2), 1.),
        );
        Tab::new(id)
            .selected(selected)
            .flex()
            .items_center()
            .justify_center()
            .gap_1()
            .px_2()
            .py_1()
            .text_color(self.text)
            .rounded(px(self.inner_radius()))
            .border_1()
            .border_color(gpui::transparent_black())
            .when(selected, |tab| {
                tab.bg(gradient).border_color(self.edge(self.accent))
            })
            .when(!selected, |tab| tab.hover(|s| s.bg(self.hover)))
            .focus_visible(|s| s.border_color(self.text))
            .styles(|s| s.disabled(|s| s.opacity(0.5)))
    }
}
