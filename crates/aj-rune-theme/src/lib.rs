//! AJDS theme data using Rune's inspected Theme::from_json API.
//! Native compilation/rendering is not verified by web token parity tests.
pub use rune_core::Theme;

pub const SOURCE: &str = include_str!("../ajds.theme.json");

pub fn theme(dark: bool) -> Result<Theme, String> {
    Theme::from_json(SOURCE, dark)
}

#[cfg(test)]
mod tests {
    #[test]
    fn both_appearances_load_with_required_roles() {
        for dark in [false, true] {
            let theme = super::theme(dark).expect("generated AJDS theme");
            for role in ["bg", "surface", "text", "signal", "focus", "critical"] {
                assert!(theme.authored(role).is_some(), "missing {role}");
            }
            assert_eq!(theme.dark, dark);
        }
    }
}
