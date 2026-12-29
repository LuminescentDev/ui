use crate::{Checkbox, InputState, RangeState, Theme, Toggle, theme::mix};
use gpui::{
    App, ElementId, Entity, Focusable, MouseButton, SharedString, Window, div, prelude::*, px,
    relative, rgb,
};
use gpui_base::{Input, Slider, SliderIndicator, SliderThumb, SliderTrack};

impl Theme {
    /// A controlled Toggle. Add the visible label with .child(...) or provide
    /// .accessibility_label(...) for a standalone switch.
    pub fn toggle(self, id: impl Into<ElementId>, checked: bool, round: bool) -> Toggle {
        Toggle::new(id)
            .checked(checked)
            .flex()
            .items_center()
            .gap_3()
            .text_color(self.text)
            .border_1()
            .border_color(gpui::transparent_black())
            .rounded(px(if round { 14. } else { self.radius }))
            .focus_visible(|s| s.border_color(self.accent))
            .styles(|s| s.disabled(|s| s.opacity(0.5)))
            .child(self.toggle_track(checked, round, false))
    }

    /// The square checkbox variant of Toggle.
    pub fn checkbox(self, id: impl Into<ElementId>, checked: bool, round: bool) -> Checkbox {
        Checkbox::new(id)
            .checked(checked)
            .flex()
            .items_center()
            .gap_3()
            .text_color(self.text)
            .border_1()
            .border_color(gpui::transparent_black())
            .rounded(px(if round { 14. } else { self.radius }))
            .focus_visible(|s| s.border_color(self.accent))
            .styles(|s| s.disabled(|s| s.opacity(0.5)))
            .child(self.toggle_track(checked, round, true))
    }

    fn toggle_track(self, checked: bool, round: bool, checkbox: bool) -> gpui::Div {
        let color = if checked { self.accent } else { self.input };
        let highlight = mix(color, rgb(0xffffff), 0.25);
        div()
            .flex()
            .items_center()
            .flex_none()
            .h_7()
            .w(px(if checkbox { 28. } else { 48. }))
            .px(px(3.))
            .when(checked, |d| d.justify_end())
            .bg(color)
            .rounded(px(if round { 14. } else { self.radius }))
            .border_1()
            .border_color(self.edge(color))
            .hover(|s| s.bg(highlight))
            .when(!checkbox || checked, |d| {
                d.child(
                    div()
                        .size_5()
                        .bg(highlight)
                        .rounded(px(if round { 10. } else { self.inner_radius() }))
                        .border_1()
                        .border_color(self.edge(highlight)),
                )
            })
    }

    pub fn input(self, label: impl Into<SharedString>, state: &Entity<InputState>) -> TextInput {
        TextInput {
            label: label.into(),
            theme: self,
            state: state.clone(),
            compact: false,
        }
    }

    pub fn range_input(
        self,
        label: impl Into<SharedString>,
        state: &Entity<RangeState>,
    ) -> RangeInput {
        RangeInput {
            theme: self,
            state: state.clone(),
            label: label.into(),
            disabled: false,
        }
    }
}

/// The lum-input field. InputState owns native editing, selection and IME state.
#[derive(IntoElement)]
pub struct TextInput {
    label: SharedString,
    theme: Theme,
    state: Entity<InputState>,
    compact: bool,
}

impl TextInput {
    /// Use the small text and tighter padding of the color picker's hex field.
    pub fn compact(mut self, compact: bool) -> Self {
        self.compact = compact;
        self
    }
}

impl RenderOnce for TextInput {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = self.theme;
        let focus = self.state.focus_handle(cx);
        let focused = focus.is_focused(window);
        let presentation = self.state.read(cx).presentation();
        self.state.update(cx, |state, _| {
            state.set_accessibility(
                gpui_base::input::InputAccessibility::new(Some(gpui::Role::TextInput))
                    .with_label(Some(self.label))
                    .with_value_exposed(!presentation.is_masked()),
            )
        });
        div()
            .id(("lum-input", self.state.entity_id()))
            .w_full()
            .px_3()
            .py_2()
            .rounded(px(theme.radius))
            .text_base()
            .line_height(px(24.))
            .when(self.compact, |d| d.p_1().text_xs().line_height(px(18.)))
            .text_color(theme.text)
            .bg(theme.input)
            .border_1()
            .border_color(theme.edge(theme.input))
            .when(focused, |d| d.border_color(theme.accent))
            .when(presentation.is_disabled(), |d| d.opacity(0.5))
            .when(!presentation.is_disabled(), |d| {
                d.cursor_text()
                    .hover(|s| s.bg(theme.hover))
                    .on_mouse_down(MouseButton::Left, move |_, window, cx| {
                        window.focus(&focus, cx)
                    })
            })
            .child(Input::new(&self.state))
    }
}

/// Create single-value RangeInput state. As in Qwik, non-finite bounds fall
/// back to 0 and 10. A reversed or empty interval is rendered as an inert rail.
pub fn range_state(min: f32, max: f32, step: f32, value: f32) -> RangeState {
    let min = if min.is_finite() { min } else { 0. };
    let max = if max.is_finite() { max } else { 10. }.max(min);
    let step = if step.is_finite() && step > 0. {
        step
    } else {
        1.
    };
    let value = if value.is_finite() {
        value.clamp(min, max)
    } else {
        min
    };
    RangeState::new()
        .min(min)
        .max(max)
        .step(step)
        .default_value(value)
}

#[derive(IntoElement)]
pub struct RangeInput {
    theme: Theme,
    state: Entity<RangeState>,
    label: SharedString,
    disabled: bool,
}

impl RangeInput {
    pub fn disabled(mut self, disabled: bool) -> Self {
        self.disabled = disabled;
        self
    }
}

impl RenderOnce for RangeInput {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = self.theme;
        let state = self.state;
        let focus = window
            .use_keyed_state(("lum-range", state.entity_id()), cx, |_, cx| {
                cx.focus_handle().tab_stop(true)
            })
            .read(cx)
            .clone();
        let model = state.read(cx);
        let span = model.max_value() - model.min_value();
        let disabled = self.disabled || span <= 0.;
        let fill = if span > 0. {
            model.percentage().end.clamp(0., 1.)
        } else {
            0.
        };
        let intervals = span / model.step_value();
        let rail = SliderIndicator::new(&state)
            .relative()
            .w_full()
            .h_2()
            .bg(theme.input)
            .rounded(px(theme.radius))
            .border_1()
            .border_color(if focus.is_focused(window) {
                theme.accent
            } else {
                theme.edge(theme.input)
            })
            .when(intervals > 1. && intervals <= 100., |rail| {
                rail.children((1..intervals.ceil() as usize).map(|i| {
                    div()
                        .absolute()
                        .left(relative(i as f32 / intervals))
                        .top(px(1.))
                        .w(px(1.))
                        .h_1()
                        .bg(theme.border.opacity(0.2))
                }))
            })
            .child(
                div()
                    .h_full()
                    .w(relative(fill))
                    .rounded(px(theme.radius))
                    .bg(theme.accent),
            );
        // Keep the thumb above the track border, including at either endpoint.
        let thumb = SliderThumb::new(&state)
            .disabled(disabled)
            .absolute()
            .top(px(6.))
            .left(relative(fill))
            .ml(px(-8.))
            .size_4()
            .rounded_full()
            .bg(theme.accent)
            .border_1()
            .border_color(theme.edge(theme.accent));
        Slider::new(&state)
            .accessibility_label(self.label)
            .disabled(disabled)
            .when(!disabled, |s| s.track_focus(&focus))
            .when(disabled, |s| s.opacity(0.5))
            .w_full()
            .px_2()
            .child(
                SliderTrack::new(&state)
                    .disabled(disabled)
                    .flex()
                    .items_center()
                    .w_full()
                    .h_7()
                    .when(!disabled, |s| {
                        // The thumb consumes presses while dragging. Focus before bubbling.
                        s.cursor_pointer()
                            .capture_any_mouse_down(move |event, window, cx| {
                                if event.button == MouseButton::Left {
                                    window.focus(&focus, cx);
                                }
                            })
                    })
                    .relative()
                    .child(rail)
                    .child(thumb),
            )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn range_uses_qwik_fallbacks_and_clamps_values() {
        let model = range_state(f32::NAN, f32::INFINITY, 0., 99.);
        assert_eq!(
            (model.min_value(), model.max_value(), model.step_value()),
            (0., 10., 1.)
        );
        assert_eq!(model.value().end(), 10.);
        assert_eq!(range_state(20., 10., 1., 15.).value().end(), 20.);
        assert_eq!(range_state(-10., -2., 1., f32::NAN).value().end(), -10.);
        assert_eq!(range_state(120., 140., 0.5, 125.).percentage().end, 0.25);
    }
}
