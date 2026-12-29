use crate::Theme;
use gpui::{
    AnyElement, App, ClickEvent, ClipboardItem, Div, ElementId, Role, SharedString,
    StyleRefinement, Window, div, prelude::*, svg, transparent_black,
};

type Activate = Box<dyn Fn(&ClickEvent, &mut Window, &mut App)>;

/// A heading with an optional copyable link. The caller owns routing.
#[derive(IntoElement)]
pub struct Anchor {
    id: ElementId,
    row: Div,
    theme: Theme,
    href: Option<SharedString>,
    activate: Option<Activate>,
}

impl Theme {
    pub fn anchor(self, id: impl Into<ElementId>) -> Anchor {
        Anchor {
            id: id.into(),
            row: div().flex().items_center().gap_2().text_color(self.text),
            theme: self,
            href: None,
            activate: None,
        }
    }
}

impl Anchor {
    /// Supply the full link to copy. Without a link only the children render.
    pub fn href(mut self, href: impl Into<SharedString>) -> Self {
        let href = href.into();
        self.href = (!href.is_empty()).then_some(href);
        self
    }

    /// Called after copying the link. Use this to navigate or show a notice.
    pub fn on_click(
        mut self,
        handler: impl Fn(&ClickEvent, &mut Window, &mut App) + 'static,
    ) -> Self {
        self.activate = Some(Box::new(handler));
        self
    }
}

impl Styled for Anchor {
    fn style(&mut self) -> &mut StyleRefinement {
        self.row.style()
    }
}

impl ParentElement for Anchor {
    fn extend(&mut self, elements: impl IntoIterator<Item = AnyElement>) {
        self.row.extend(elements);
    }
}

impl RenderOnce for Anchor {
    fn render(self, _: &mut Window, _: &mut App) -> impl IntoElement {
        let ui = self.theme;
        self.row
            .id(self.id)
            .group("lum-anchor")
            .when_some(self.href, |row, href| {
                row.child(
                    ui.button("link")
                        .role(Role::Link)
                        .accessibility_label(format!("Link to {href}"))
                        .flex_none()
                        .size_5()
                        .p_0()
                        .border_0()
                        .bg(transparent_black())
                        .opacity(0.1)
                        .group_hover("lum-anchor", |s| s.opacity(1.))
                        .focus_visible(|s| s.opacity(1.).bg(ui.hover))
                        .child(
                            svg()
                                .data(include_bytes!("../icons/Link.svg"))
                                .size_5()
                                .text_color(ui.text),
                        )
                        .on_click(move |event, window, cx| {
                            cx.write_to_clipboard(ClipboardItem::new_string(href.to_string()));
                            if let Some(activate) = &self.activate {
                                activate(event, window, cx);
                            }
                        }),
                )
            })
    }
}
