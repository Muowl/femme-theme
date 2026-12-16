use std::collections::HashMap;

#[derive(Debug, Clone)]
pub struct Shot<'a> {
    volume: u32,
    label: &'a str,
}

impl<'a> Shot<'a> {
    pub fn pour(label: &'a str) -> Self {
        Self { volume: 50, label }
    }
}

fn main() {
    let mut bar: HashMap<&str, Vec<Shot>> = HashMap::new();
    bar.entry("femme").or_default().push(Shot::pour("triple"));
    println!("{:?} shots", bar.len());
}
