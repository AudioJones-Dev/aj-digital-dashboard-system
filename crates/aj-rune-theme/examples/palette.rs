fn main() {
    for dark in [false, true] {
        let theme = aj_rune_theme::theme(dark).expect("AJDS theme must resolve");
        println!("{} / dark={} / background={:?}", theme.name, theme.dark, theme.authored("bg"));
    }
}
