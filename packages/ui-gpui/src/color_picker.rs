use crate::{ColorPickerState, Theme};
use gpui::{
    App, Bounds, Div, DragMoveEvent, Empty, Entity, EntityId, Hsla, MouseButton, Pixels, Point,
    Role, Window, black, checkerboard, div, hsla, linear_color_stop, linear_gradient, prelude::*,
    px, relative, rgb, white,
};
use gpui_base::{ColorSwatch, box_shadow};
use std::{cell::Cell, rc::Rc};

const PALETTE: [u32; 14] = [
    0xfaedcb, 0xc9e4de, 0xc6def1, 0xdbcdf0, 0xf2c6de, 0xfcd05c, 0x5fe2c5, 0x4498db, 0x9863e7,
    0xe43a96, 0x000000, 0x555555, 0xaaaaaa, 0xffffff,
];

/// Position of the current color relative to the hex input.
#[derive(Clone, Copy, PartialEq)]
pub enum ColorPreview {
    Left,
    Right,
    Top,
    Bottom,
    Full,
}

/// Inline color picker. Keep the ColorPickerState on the parent view and
/// subscribe to ColorPickerEvent for committed edits.
#[derive(IntoElement)]
pub struct ColorPicker {
    theme: Theme,
    state: Entity<ColorPickerState>,
    colors: Vec<Hsla>,
    opacity: bool,
    horizontal: bool,
    show_input: bool,
    preview: ColorPreview,
}

impl Theme {
    pub fn color_picker(self, state: &Entity<ColorPickerState>) -> ColorPicker {
        ColorPicker {
            theme: self,
            state: state.clone(),
            colors: PALETTE.into_iter().map(|c| rgb(c).into()).collect(),
            opacity: false,
            horizontal: false,
            show_input: true,
            preview: ColorPreview::Left,
        }
    }
}

impl ColorPicker {
    pub fn colors(mut self, colors: impl IntoIterator<Item = impl Into<Hsla>>) -> Self {
        self.colors = colors.into_iter().map(Into::into).collect();
        self
    }

    /// Show a transparency slider. Opaque is on the left, as in Qwik.
    pub fn opacity(mut self, show: bool) -> Self {
        self.opacity = show;
        self
    }

    pub fn horizontal(mut self, horizontal: bool) -> Self {
        self.horizontal = horizontal;
        self
    }

    pub fn show_input(mut self, show: bool) -> Self {
        self.show_input = show;
        self
    }

    pub fn preview(mut self, position: ColorPreview) -> Self {
        self.preview = position;
        self
    }

    fn editor(&self, color: Hsla, cx: &App) -> Div {
        let mut ui = Theme {
            radius: 4.,
            ..self.theme
        };
        let vertical = matches!(self.preview, ColorPreview::Top | ColorPreview::Bottom);
        if self.preview == ColorPreview::Full {
            let c = color.to_rgb();
            ui.input = c;
            ui.hover = c;
            ui.text = if c.a * (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) > 0.5 {
                black().into()
            } else {
                white().into()
            };
        }
        let input = ui
            .input("Hex color", self.state.read(cx).hex_input())
            .compact(true);
        div()
            .flex()
            .w_full()
            .mb_2()
            .pb_3()
            .border_b_1()
            .border_color(self.theme.hover)
            .when(!vertical, |d| d.gap_1())
            .when(self.preview == ColorPreview::Right, |d| {
                d.flex_row_reverse()
            })
            .when(self.preview == ColorPreview::Top, |d| d.flex_col())
            .when(self.preview == ColorPreview::Bottom, |d| {
                d.flex_col_reverse()
            })
            .when(self.preview != ColorPreview::Full, |d| {
                d.child(
                    div()
                        .flex_none()
                        .rounded_sm()
                        .border_1()
                        .border_color(ui.hover)
                        .bg(color)
                        .when(vertical, |d| d.h_3().w_full())
                        .when(!vertical, |d| d.w_7()),
                )
            })
            .child(div().when(!vertical, |d| d.flex_1()).min_w_0().child(input))
    }

    fn palette(&self, color: Hsla, cx: &App) -> Div {
        let ui = self.theme;
        let state = self.state.clone();
        div()
            .flex()
            .flex_wrap()
            .justify_between()
            .gap_1()
            .w(px(150.))
            .when(self.show_input, |d| d.child(self.editor(color, cx)))
            .children(
                self.colors
                    .iter()
                    .copied()
                    .enumerate()
                    .map(|(index, value)| {
                        let state = self.state.clone();
                        // Different hues can represent the same gray.
                        let selected = value.to_rgb() == color.to_rgb();
                        ColorSwatch::new(("swatch", index), value)
                            .selected(selected)
                            .size(px(25.6))
                            .rounded_sm()
                            .bg(value)
                            .border_1()
                            .border_color(if selected {
                                ui.accent
                            } else {
                                ui.edge(value.into())
                            })
                            .hover(|s| s.border_color(ui.text))
                            .focus_visible(|s| s.border_color(ui.text))
                            .on_click(move |c, _, window, cx| {
                                state.update(cx, |state, cx| state.update_color(c, window, cx));
                            })
                    }),
            )
            .child(
                ui.button("random")
                    .size(px(25.6))
                    .p_0()
                    .rounded_sm()
                    .accessibility_label("Randomize color")
                    .child(
                        gpui::svg()
                            .data(include_bytes!("../icons/Shuffle.svg"))
                            .size_4()
                            .text_color(ui.text),
                    )
                    .on_click(move |_, window, cx| {
                        let value = rgb(fastrand::u32(..=0xffffff));
                        state.update(cx, |state, cx| state.update_color(value.into(), window, cx));
                    }),
            )
    }
}

impl RenderOnce for ColorPicker {
    fn render(self, window: &mut Window, cx: &mut App) -> impl IntoElement {
        self.state
            .update(cx, |s, cx| s.sync_pending_value(window, cx));
        let color = self.state.read(cx).displayed_color().unwrap_or_else(black);
        let track = |channel: Channel| channel.render(&self, color);
        let picker = div()
            .flex()
            .flex_col()
            .gap_3()
            .child(
                div()
                    .flex()
                    .gap_4()
                    .child(track(Channel::Field))
                    .child(track(Channel::Hue)),
            )
            .when(self.opacity, |d| d.child(track(Channel::Opacity)));
        self.theme
            .card()
            .id(("lum-picker", self.state.entity_id()))
            .role(Role::Group)
            .aria_label("Color picker")
            .p_4()
            .items_start()
            .when(self.horizontal, |d| d.flex_row())
            .child(picker)
            .child(self.palette(color, cx))
    }
}

// The Qwik field is HSV. GPUI stores HSL, so keep hue and alpha intact
// while editing the field, including on the grayscale edge.
fn field_position(c: Hsla) -> (f32, f32) {
    let value = c.l + c.s * c.l.min(1. - c.l);
    let saturation = if value == 0. {
        c.s
    } else {
        2. * (1. - c.l / value)
    };
    (saturation.clamp(0., 1.), 1. - value)
}

#[derive(Clone, Copy, PartialEq)]
enum Channel {
    Field,
    Hue,
    Opacity,
}

#[derive(PartialEq)]
struct PickerDrag(EntityId, Channel);

impl Channel {
    fn position(self, c: Hsla) -> (f32, f32) {
        match self {
            Self::Field => field_position(c),
            Self::Hue => (0.5, 1. - c.h),
            Self::Opacity => (1. - c.a, 0.5),
        }
    }

    fn color(self, c: Hsla, x: f32, y: f32) -> Hsla {
        let x = x.clamp(0., 1.);
        let y = y.clamp(0., 1.);
        match self {
            Self::Field => {
                let value = 1. - y;
                let lightness = value * (1. - x * 0.5);
                let range = lightness.min(1. - lightness);
                let saturation = if range == 0. {
                    x
                } else {
                    (value - lightness) / range
                };
                hsla(c.h, saturation, lightness, c.a)
            }
            Self::Hue => Hsla { h: 1. - y, ..c },
            Self::Opacity => Hsla { a: 1. - x, ..c },
        }
    }

    fn background(self, color: Hsla) -> Div {
        let gradient = |angle, start, end| {
            linear_gradient(
                angle,
                linear_color_stop(start, 0.),
                linear_color_stop(end, 1.),
            )
        };
        let hue = |h| hsla(h, 1., 0.5, 1.);
        let base = div().size_full().rounded_md();
        match self {
            Self::Field => base.bg(gradient(90., white(), hue(color.h))).child(
                div()
                    .size_full()
                    .rounded_md()
                    .bg(gradient(180., black().opacity(0.), black())),
            ),
            Self::Hue => base.flex().flex_col().children((0..6).map(|i| {
                let start = 1. - i as f32 / 6.;
                div()
                    .flex_1()
                    .bg(gradient(180., hue(start), hue(start - 1. / 6.)))
                    .when(i == 0, |d| d.rounded_t_md())
                    .when(i == 5, |d| d.rounded_b_md())
            })),
            Self::Opacity => base.bg(white()).child(
                div()
                    .size_full()
                    .rounded_md()
                    .bg(checkerboard(rgb(0xcccccc), 4.))
                    .child(div().size_full().rounded_md().bg(gradient(
                        90.,
                        Hsla { a: 1., ..color },
                        Hsla { a: 0., ..color },
                    ))),
            ),
        }
    }

    fn render(self, picker: &ColorPicker, color: Hsla) -> impl IntoElement {
        let (label, width, height) = match self {
            Self::Field => ("Saturation and brightness", 125., 150.),
            Self::Hue => ("Hue", 8., 150.),
            Self::Opacity => ("Opacity", 150., 8.),
        };
        let (x, y) = self.position(color);
        let ui = picker.theme;
        let thumb = if self == Self::Hue {
            hsla(color.h, 1., 0.5, 1.)
        } else {
            color
        };
        let state = picker.state.clone();
        let owner = state.entity_id();
        let bounds = Rc::new(Cell::new(Bounds::<Pixels>::default()));
        let set =
            move |at: Point<Pixels>, bounds: Bounds<Pixels>, window: &mut Window, cx: &mut App| {
                if bounds.size.width <= px(0.) || bounds.size.height <= px(0.) {
                    return;
                }
                let local = at - bounds.origin;
                let value = self.color(
                    color,
                    local.x / bounds.size.width,
                    local.y / bounds.size.height,
                );
                state.update(cx, |s, cx| s.update_color(value, window, cx));
            };
        let keys = picker.state.clone();
        div()
            .on_children_prepainted({
                let bounds = bounds.clone();
                move |children, _, _| {
                    if let Some(track) = children.first() {
                        bounds.set(*track);
                    }
                }
            })
            .id(label)
            .relative()
            .w(px(width))
            .h(px(height))
            .focusable()
            .tab_stop(true)
            .rounded_md()
            .focus_visible(|s| s.shadow(vec![box_shadow(0., 0., 0., 2., ui.text.into())]))
            .role(if self == Self::Field {
                Role::Group
            } else {
                Role::Slider
            })
            .aria_label(label)
            .when(self == Self::Field, |d| {
                d.aria_value(format!(
                    "{:.0}% saturation, {:.0}% brightness",
                    x * 100.,
                    (1. - y) * 100.
                ))
            })
            .when(self != Self::Field, |d| {
                let (level, max) = if self == Self::Hue {
                    (color.h, 360.)
                } else {
                    (color.a, 100.)
                };
                d.aria_min_numeric_value(0.)
                    .aria_max_numeric_value(max)
                    .aria_numeric_value((level as f64 * max).round())
            })
            .on_mouse_down(MouseButton::Left, {
                let set = set.clone();
                move |event, window, cx| set(event.position, bounds.get(), window, cx)
            })
            .on_drag(PickerDrag(owner, self), |_, _, _, cx| {
                cx.stop_propagation();
                cx.new(|_| Empty)
            })
            .on_drag_move(move |event: &DragMoveEvent<PickerDrag>, window, cx| {
                if event.drag(cx) == &PickerDrag(owner, self) {
                    set(event.event.position, event.bounds, window, cx);
                }
            })
            .on_key_down(move |event, window, cx| {
                let color = keys.read(cx).displayed_color().unwrap_or_else(black);
                let (x, y) = self.position(color);
                let step = if self == Self::Hue { 1. / 360. } else { 0.01 };
                let (x, y) = match event.keystroke.key.as_str() {
                    "left" if self != Self::Hue => (x - step, y),
                    "right" if self != Self::Hue => (x + step, y),
                    "up" if self != Self::Opacity => (x, y - step),
                    "down" if self != Self::Opacity => (x, y + step),
                    _ => return,
                };
                keys.update(cx, |s, cx| {
                    s.update_color(self.color(color, x, y), window, cx)
                });
                cx.stop_propagation();
            })
            .child(self.background(color))
            .child(
                div()
                    .absolute()
                    .top_0()
                    .left_0()
                    .size_full()
                    .rounded_md()
                    .border_1()
                    .border_color(ui.hover),
            )
            .child(
                div()
                    .absolute()
                    .size_4()
                    .rounded_md()
                    .border_1()
                    .border_color(ui.text)
                    .bg(thumb)
                    .left(relative(x))
                    .top(relative(y))
                    .ml(px(-8.))
                    .mt(px(-8.)),
            )
    }
}
