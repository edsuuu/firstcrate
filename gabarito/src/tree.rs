use std::fs;
use std::io;
use std::path::Path;

pub struct Entry {
    pub name: String,
    pub is_dir: bool,
}

pub fn list(dir: &Path) -> io::Result<Vec<Entry>> {
    let mut entries = Vec::new();
    for item in fs::read_dir(dir)? {
        let item = item?;
        entries.push(Entry {
            name: item.file_name().to_string_lossy().into_owned(),
            is_dir: item.file_type()?.is_dir(),
        });
    }
    entries.sort_by(|first, second| first.name.cmp(&second.name));
    Ok(entries)
}
