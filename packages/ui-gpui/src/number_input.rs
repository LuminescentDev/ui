use crate::{InputState, Theme};
use gpui::{App, Context, Entity, SharedString, TextAlign, Window, prelude::*, px};

/// A centered numeric editor with Qwik's default value and step. Chain
/// InputState's min, max, step and default_value to configure it.
pub fn number_state(window: &mut Window, cx: &mut Context<InputState>) -> InputState {
    let mut state = InputState::new(window, cx).step(1.).default_value("0");
    state.set_text_align(TextAlign::Center, cx);
    state
}

impl Theme {
    /// Use a retained number_state for editing and listen for InputEvent::Change.
    pub fn number_input(
        self,
        label: impl Into<SharedString>,
        state: &Entity<InputState>,
    ) -> NumberInput {
        NumberInput {
            theme: self,
            state: state.clone(),
            label: label.into(),
        }
    }
}

/// A numeric field between two buttons. Keyboard steps, button bounds, and
/// typed edits all share one native input state.
#[derive(IntoElement)]
pub struct NumberInput {
    theme: Theme,
    state: Entity<InputState>,
    label: SharedString,
}

impl RenderOnce for NumberInput {
    fn render(self, _: &mut Window, cx: &mut App) -> impl IntoElement {
        let theme = self.theme;
        let field = Theme {
            radius: 4.,
            ..theme
        };
        gpui_base::NumberInput::new(&self.state)
            .accessibility_label(self.label.clone())
            .disabled(self.state.read(cx).presentation().is_disabled())
            .w_full()
            .h(px(42.))
            .decrement_button(move |button| {
                theme
                    .style_button(button)
                    .accessibility_label("Decrement")
                    .p_2()
                    .w(px(42.))
                    .mr_1()
                    .rounded_r_sm()
                    .text_xl()
                    .child("−")
            })
            .input(field.input(self.label, &self.state))
            .increment_button(move |button| {
                theme
                    .style_button(button)
                    .accessibility_label("Increment")
                    .p_2()
                    .w(px(42.))
                    .ml_1()
                    .rounded_l_sm()
                    .text_xl()
                    .child("+")
            })
    }
}
