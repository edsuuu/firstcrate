# 5. Usar uma crate de fora

No fim deste passo o `mapa` mostra as pastas em azul, usando código que outra pessoa escreveu, e você sabe onde esse código foi parar.

## Faça

Uma **crate** ("caixa", em inglês) é um pacote de código Rust. O seu projeto já é uma. As publicadas pela comunidade ficam em [crates.io](https://crates.io), e a documentação de cada uma em [docs.rs](https://docs.rs).

Vamos usar a [`colored`](https://docs.rs/colored), que pinta texto no terminal. Dentro da pasta `mapa`, com internet:

```sh
cargo add colored@3
```

O `@3` pede uma versão 3.qualquer. Uma futura versão 4, que pode mudar o jeito de usar, não entra sozinha.

Veja o que o comando escreveu:

```sh
cat Cargo.toml
```

No Windows, no Prompt de Comando, use `type Cargo.toml`.

Agora troque o `src/main.rs` por este. Mudaram a linha `use colored::Colorize;` e a impressão, que pinta o nome quando é pasta:

```rust src/main.rs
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
```

`Colorize` é o que dá ao texto os métodos `.blue()` e `.bold()`. Sem o `use`, eles não existem.

## O que mudou

```text
  mapa/
~ ├── Cargo.toml       ganhou colored = "3" em [dependencies]   (cargo add)
~ ├── Cargo.lock       anotou a versão exata da colored         (Cargo)
  ├── src/
~ │   └── main.rs      pinta as pastas                          (você)
~ └── target/          agora também tem a colored compilada     (cargo run)

  ~/.cargo/
+ └── registry/        o código baixado de crates.io            (Cargo)
      └── src/
          └── index.crates.io-.../colored-3.x.y/
```

A crate não é copiada para dentro do seu projeto. Ela fica em `~/.cargo/registry`, e todos os seus projetos aproveitam o mesmo download. No projeto ficam só o pedido (`Cargo.toml`) e a versão exata (`Cargo.lock`).

Se você já tinha usado o Cargo antes, a pasta `registry/` já existia.

## Confira

```sh
cargo run -- .
```

No terminal, `.git/`, `src/` e `target/` aparecem em azul e negrito. Somando com o `cat` de antes, você tem que ter visto estas três linhas:

```text saida
colored = "3"
Cargo.toml    manifesto: nome, versão e dependências
src/          o seu código
```

---

[← Passo 4: dividir o código em módulos](04-modulos.md) · [Passo 6: escrever testes →](06-testes.md) · [Mapa interativo](https://edsuuu.github.io/firstcrate/)
