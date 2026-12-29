use crate::Theme;
use gpui::{
    AnyElement, App, Div, ElementId, Pixels, Role, StyleRefinement, Window, div, prelude::*, px,
};

/// The Qwik sidebar. Place it before or after the main content in a flex row.
/// By default it disappears below Qwik's 1024px desktop breakpoint.
#[derive(IntoElement)]
pub struct Sidebar {
    id: ElementId,
    card: Div,
    title: Option<AnyElement>,
    children: Vec<AnyElement>,
    right: bool,
    floating: bool,
    min_window_width: Pixels,
    theme: Theme,
}

impl Theme {
    pub fn sidebar(self, id: impl Into<ElementId>) -> Sidebar {
        Sidebar {
            id: id.into(),
            card: self
                .card()
                .h_full()
                .flex_none()
                .gap_0()
                .px_6()
                .pt_20()
                .pb_0(),
            title: None,
            children: vec![],
            right: false,
            floating: false,
            min_window_width: px(1024.),
            theme: self,
        }
    }
}

impl Sidebar {
    pub fn title(mut self, title: impl IntoElement) -> Self {
        self.title = Some(title.into_any_element());
        self
    }

    /// Put the divider on the left for a right-hand sidebar.
    pub fn right(mut self, right: bool) -> Self {
        self.right = right;
        self
    }

    pub fn floating(mut self, floating: bool) -> Self {
        self.floating = floating;
        self
    }

    /// Set to zero to keep the sidebar visible at all window sizes.
    pub fn min_window_width(mut self, width: Pixels) -> Self {
        self.min_window_width = width;
        self
    }
}

impl Styled for Sidebar {
    fn style(&mut self) -> &mut StyleRefinement {
        self.card.style()
    }
}

impl ParentElement for Sidebar {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.children.extend(elements);
    }
}

impl RenderOnce for Sidebar {
    fn render(self, window: &mut Window, _: &mut App) -> impl IntoElement {
        if window.viewport_size().width < self.min_window_width {
            return div().hidden().into_any_element();
        }
        let panel = self
            .card
            .id(self.id)
            .role(Role::Navigation)
            .overflow_y_scroll()
            .when(!self.floating, |panel| {
                panel
                    .rounded_none()
                    .border_0()
                    .when(self.right, |p| p.border_l_1())
                    .when(!self.right, |p| p.border_r_1())
            })
            .when_some(self.title, |panel, title| {
                panel.child(
                    div()
                        .flex()
                        .flex_none()
                        .items_center()
                        .gap_3()
                        .border_b_1()
                        .border_color(self.theme.border.opacity(0.1))
                        .px_2()
                        .pb_3()
                        .child(div().flex_1().child(title)),
                )
            })
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_none()
                    .my_4()
                    .gap_3()
                    .children(self.children),
            );
        if self.floating {
            div()
                .h_full()
                .flex_none()
                .p_2()
                .child(panel)
                .into_any_element()
        } else {
            panel.into_any_element()
        }
    }
}
