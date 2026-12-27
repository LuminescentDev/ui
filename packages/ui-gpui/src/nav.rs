use crate::Theme;
use gpui::{AnyElement, App, ElementId, Role, Window, div, prelude::*, px};

/// Desktop Nav with the same optional start, center and end slots as Qwik.
/// Provide one element per slot, grouping multiple actions with a flex row.
#[derive(IntoElement)]
pub struct Nav {
    theme: Theme,
    id: ElementId,
    slots: [Option<AnyElement>; 3],
    floating: bool,
}

impl Theme {
    pub fn nav(self, id: impl Into<ElementId>) -> Nav {
        Nav {
            theme: self,
            id: id.into(),
            slots: [None, None, None],
            floating: false,
        }
    }
}

impl Nav {
    pub fn start(mut self, child: impl IntoElement) -> Self {
        self.slots[0] = Some(child.into_any_element());
        self
    }

    pub fn center(mut self, child: impl IntoElement) -> Self {
        self.slots[1] = Some(child.into_any_element());
        self
    }

    pub fn end(mut self, child: impl IntoElement) -> Self {
        self.slots[2] = Some(child.into_any_element());
        self
    }

    pub fn floating(mut self, floating: bool) -> Self {
        self.floating = floating;
        self
    }
}

impl RenderOnce for Nav {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let ui = self.theme;
        div()
            .id(self.id)
            .role(Role::Navigation)
            .flex()
            .items_center()
            .w_full()
            .px_2()
            .bg(ui.card)
            .border_color(ui.edge(ui.card))
            .text_color(ui.text)
            .when(self.floating, |nav| {
                nav.mt_2().border_1().rounded(px(ui.radius))
            })
            .when(!self.floating, |nav| nav.border_b_1())
            .children(
                self.slots
                    .into_iter()
                    .enumerate()
                    .filter_map(|(index, slot)| {
                        let content = slot?;
                        Some(
                            div()
                                .flex()
                                .items_center()
                                .flex_1()
                                .min_w_0()
                                .gap_2()
                                .py_2()
                                .when(index == 1, |row| row.justify_center())
                                .when(index == 2, |row| row.justify_end())
                                .child(content),
                        )
                    }),
            )
    }
}
