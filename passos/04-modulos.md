# 4. Dividir o código em módulos

No fim deste passo o `mapa` lista uma pasta explicando cada item, e você sabe em que arquivo cada parte do código mora.

## Faça

Um **módulo** é um pedaço do código com nome, normalmente um arquivo.

Crie `src/explanation.rs`. Ele só sabe transformar um nome em uma explicação:

```rust src/explanation.rs
pub fn explain(name: &str) -> Option<&'static str> {
    match name {
        "Cargo.toml" => Some("manifesto: nome, versão e dependências"),
        "Cargo.lock" => Some("versões exatas em uso, gravadas pelo Cargo"),
        "src" => Some("o seu código"),
        "tests" => Some("testes de integração"),
        "target" => Some("o que o Cargo compilou; pode apagar"),
        ".gitignore" => Some("o que o Git deve ignorar"),
        ".git" => Some("o histórico do Git"),
        _ => None,
    }
}
```

Crie `src/tree.rs`. Ele só sabe ler uma pasta:

```rust src/tree.rs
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
```

Crie `src/lib.rs`. É a lista dos módulos da **biblioteca** do projeto:

```rust src/lib.rs
pub mod explanation;
pub mod tree;
```

E troque o `src/main.rs`, que é o **programa**: pega o argumento, imprime a lista e avisa se der erro:

```rust src/main.rs
use std::env;
use std::path::Path;
use std::process::ExitCode;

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
        let slash = if entry.is_dir { "/" } else { "" };
        let name = format!("{}{slash}", entry.name);
        let text = explanation::explain(&entry.name).unwrap_or("");
        println!("{name:<14}{text}");
    }
    ExitCode::SUCCESS
}
```

### Como o Rust acha os arquivos

`mod tree;` não copia nada: manda o compilador procurar o arquivo com esse nome.

```text
src/lib.rs
├── pub mod explanation;   procura   src/explanation.rs
└── pub mod tree;          procura   src/tree.rs
```

- **mod** declara que o módulo existe. Sem ele, o arquivo é ignorado.
- **pub** deixa usar de fora do módulo.
- **use** traz um nome para perto. `mapa::tree` é o módulo `tree` da biblioteca `mapa`, o nome do `Cargo.toml`.

## O que mudou

```text
  mapa/
  └── src/
+     ├── explanation.rs   do nome para a explicação        (você)
+     ├── lib.rs           a biblioteca: lista os módulos   (você)
~     ├── main.rs          o programa: usa a biblioteca     (você)
+     └── tree.rs          lê uma pasta                     (você)
```

O Cargo descobre sozinho a biblioteca (`lib.rs`) e o programa (`main.rs`), sem mudar o `Cargo.toml`.

## Confira

Liste o próprio projeto:

```sh
cargo run -- .
```

Você deve ver (no Mac pode aparecer também um `.DS_Store`, sem explicação):

```text saida
.git/         o histórico do Git
.gitignore    o que o Git deve ignorar
Cargo.lock    versões exatas em uso, gravadas pelo Cargo
Cargo.toml    manifesto: nome, versão e dependências
src/          o seu código
target/       o que o Cargo compilou; pode apagar
```

Com uma pasta que não existe, o programa avisa e termina com código 1, o sinal de erro:

```sh manual
cargo run -- /nao/existe
```

```text
Não consegui ler /nao/existe: No such file or directory (os error 2)
```

---

[← Passo 3: usar o Cargo no dia a dia](03-cargo.md) · [Passo 5: usar uma crate de fora →](05-crates.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
