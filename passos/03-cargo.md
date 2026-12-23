# 3. Usar o Cargo no dia a dia

No fim deste passo você sabe qual comando usar em cada momento e o que cada um escreve no projeto.

## Faça

Troque o conteúdo de `src/main.rs` por este. Agora o programa lê a pasta que você escrever depois do nome dele. Sem nada, usa `.`, a pasta atual:

```rust src/main.rs
use std::env;

fn main() {
    let folder = env::args().nth(1).unwrap_or_else(|| ".".to_string());
    println!("Mapa de {folder}");
}
```

Salve o arquivo. Os comandos abaixo são todos dentro da pasta `mapa`.

**Conferir** se o código compila, sem gerar o programa. É o mais rápido, use enquanto escreve:

```sh
cargo check
```

**Compilar** e gerar o programa em `target/debug/`:

```sh
cargo build
```

**Rodar**: compila, se precisar, e executa. O que vem depois de `--` vai para o seu programa, não para o Cargo:

```sh
cargo run
```

**Compilar para valer**: demora mais e o programa sai otimizado, em `target/release/`:

```sh
cargo build --release
ls target/debug/mapa target/release/mapa
```

A segunda linha mostra os dois programas, um em cada pasta.

**Arrumar** a formatação dos arquivos em `src/`:

```sh
cargo fmt
```

**Pedir dicas** sobre o código. O Clippy aponta o que dá para escrever melhor:

```sh
cargo clippy
```

## O que mudou

```text
  mapa/
  ├── src/
~ │   └── main.rs        lê a pasta do argumento       (você)
  └── target/
~     ├── debug/
~     │   └── mapa       programa de desenvolvimento   (cargo build, cargo run)
+     └── release/
+         └── mapa       programa otimizado            (cargo build --release)
```

No Windows o programa se chama `mapa.exe`.

| Comando | Para que serve | O que escreve |
|---|---|---|
| `cargo check` | achar erro de compilação | só análise em `target/debug/`, sem programa |
| `cargo build` | gerar o programa | `target/debug/mapa` |
| `cargo run` | gerar e executar | `target/debug/mapa` |
| `cargo build --release` | gerar o programa otimizado | `target/release/mapa` |
| `cargo fmt` | formatar o código | os arquivos `.rs` (nada em `target/`) |
| `cargo clippy` | receber dicas | só análise em `target/debug/`, sem programa |

E os campos do `Cargo.toml`, que você viu no passo 2:

| Campo | O que é |
|---|---|
| `name` | o nome do projeto e do programa |
| `version` | a versão do seu projeto |
| `edition` | a edição da linguagem que o código usa |
| `[dependencies]` | as crates (pacotes) de fora, vazia por enquanto |

## Confira

Rode o seu programa passando uma pasta:

```sh
cargo run -- src
```

Somando com o `cargo run` de antes, você tem que ter visto estas duas linhas:

```text saida
Mapa de .
Mapa de src
```

---

[← Passo 2: criar o projeto](02-criar.md) · [Passo 4: dividir o código em módulos →](04-modulos.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
