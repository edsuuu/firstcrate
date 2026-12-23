# 2. Criar o projeto

No fim deste passo você tem um projeto que roda e sabe quem criou cada arquivo dele.

## Faça

Vá para a pasta onde você guarda seus projetos. Ela não pode estar dentro de um repositório Git: ali o Cargo não cria `.git/` nem `.gitignore`.

Crie o projeto e entre nele:

```sh
cargo new mapa
cd mapa
```

Agora rode:

```sh
cargo run
```

O Cargo compilou o programa e o executou. Se ele parou em ``linking with `cc` failed`` ou ``linker `cc` not found``, falta o ligador C: volte ao [passo 1](01-instalar.md).

## O que mudou

```text
+ mapa/
+ ├── .git/          o histórico do Git              (cargo new)
+ ├── .gitignore     o que o Git deve ignorar        (cargo new)
+ ├── Cargo.toml     nome, versão e dependências     (cargo new)
+ ├── src/
+ │   └── main.rs    o seu código começa aqui        (cargo new)
+ ├── Cargo.lock     versões exatas em uso           (cargo run)
+ └── target/        tudo o que foi compilado        (cargo run)
```

Você edita dois deles: `Cargo.toml` e o que estiver em `src/`. O resto é trabalho do Cargo e do Git.

O `src/main.rs` já veio com um programa. A função `main` é a primeira a rodar:

```rust
fn main() {
    println!("Hello, world!");
}
```

E o `Cargo.toml` descreve o projeto:

```toml
[package]
name = "mapa"
version = "0.1.0"
edition = "2024"

[dependencies]
```

A pasta `target/` pode ser apagada sem medo: o Cargo faz outra. Por isso ela já está no `.gitignore`. O `Cargo.lock` vai para o Git, para todo mundo compilar com as mesmas versões.

## Confira

Dentro da pasta `mapa`, rode de novo:

```sh
cargo run
```

No fim da saída tem que aparecer:

```text saida
Hello, world!
```

Desta vez não apareceu a linha `Compiling`: nada mudou no código, então o Cargo usou o que já estava em `target/`.

---

[← Passo 1: instalar o Rust](01-instalar.md) · [Passo 3: usar o Cargo no dia a dia →](03-cargo.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
