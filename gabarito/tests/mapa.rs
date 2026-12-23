use std::path::Path;

use mapa::tree;

#[test]
fn lists_the_project_folder() {
    let entries = tree::list(Path::new(".")).unwrap();
    let names: Vec<&str> = entries.iter().map(|entry| entry.name.as_str()).collect();

    assert!(names.contains(&"Cargo.toml"));
    assert!(names.contains(&"src"));
}
