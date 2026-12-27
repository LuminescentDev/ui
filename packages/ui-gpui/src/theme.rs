use color::{AlphaColor, Oklab, Srgb};
use gpui::{Rgba, rgb};

/// The default tokens mirror packages/ui/src/index.css. Colors accept alpha,
/// and the corner radius is expressed in logical pixels at a 16px root size.
#[derive(Clone, Copy, Debug)]
pub struct Theme {
    pub text: Rgba,
    pub secondary: Rgba,
    pub card: Rgba,
    pub input: Rgba,
    pub hover: Rgba,
    pub accent: Rgba,
    pub border: Rgba,
    pub gradient: Rgba,
    pub radius: f32,
}

impl Default for Theme {
    fn default() -> Self {
        Self {
            text: rgb(0xf9fafb),
            secondary: rgb(0x99a1af),
            card: rgb(0x101828),
            input: rgb(0x1e2939),
            hover: rgb(0x364153),
            accent: rgb(0x2b7fff),
            border: rgb(0xd1d5dc),
            gradient: rgb(0x030712),
            radius: 8.,
        }
    }
}

impl Theme {
    /// The shared lum-bg border uses 20% of the border token in Oklab.
    pub fn edge(self, surface: Rgba) -> Rgba {
        mix(surface, self.border, 0.2)
    }

    pub(crate) fn inner_radius(self) -> f32 {
        (self.radius - 4.).max(0.)
    }
}

// CSS color-mix interpolates premultiplied colors, including translucent ones.
pub(crate) fn mix(base: Rgba, tint: Rgba, amount: f32) -> Rgba {
    let lab = |c: Rgba| {
        AlphaColor::<Srgb>::new([c.r, c.g, c.b, c.a])
            .convert::<Oklab>()
            .premultiply()
    };
    let [r, g, b, a] = lab(base)
        .lerp_rect(lab(tint), amount)
        .un_premultiply()
        .convert::<Srgb>()
        .components;
    Rgba {
        r: r.clamp(0., 1.),
        g: g.clamp(0., 1.),
        b: b.clamp(0., 1.),
        a,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn border_matches_css_color_mix_including_alpha() {
        let theme = Theme {
            border: rgb(0xffffff),
            ..Theme::default()
        };
        let edge = theme.edge(rgb(0));
        // A 20% white mix on black has L = 0.2 in Oklab, not sRGB.
        assert!((edge.r - 0.0861).abs() < 0.001);
        let clear = theme.edge(rgb(0).opacity(0.));
        assert!((clear.a - 0.2).abs() < 0.001);
        assert!((clear.r - 1.).abs() < 0.001);
    }

    #[test]
    fn inside_radius_never_becomes_negative() {
        assert_eq!(Theme::default().inner_radius(), 4.);
        assert_eq!(
            Theme {
                radius: 2.,
                ..Theme::default()
            }
            .inner_radius(),
            0.
        );
    }
}
