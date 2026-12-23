use std::env;
use std::path::Path;
use std::process::ExitCode;

use colored::Colorize;
use mapa::explanation;
use mapa::tree;

fn main() -> ExitCode {
    let folder = env::args().nth(1).unwrap_or_else(|| ".".to_string());
    let entries = match tree::list(Path::new(&folder)) {
        Ok(entries) => entries,
        Err(error) => {
            eprintln!("Não consegui ler {folder}: {error}");
            return ExitCode::FAILURE;
        }
    };

    for entry in entries {
        let text = explanation::explain(&entry.name).unwrap_or("");
        if entry.is_dir {
            let name = format!("{}/", entry.name);
            println!("{:<14}{text}", name.blue().bold());
        } else {
            println!("{:<14}{text}", entry.name);
        }
    }
    ExitCode::SUCCESS
}
