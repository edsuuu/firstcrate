# 7. O mapa completo

No fim deste passo o `mapa` roda de qualquer pasta do seu computador, e você enxerga o projeto inteiro de uma vez.

## Faça

Até aqui o programa ficou em `target/`, e você o rodou com `cargo run`. Instalar é compilar otimizado e copiar o programa para `~/.cargo/bin`, que o seu terminal já conhece.

Dentro da pasta `mapa`:

```sh
cargo install --path .
```

O `--path .` diz: instale o projeto desta pasta, não um de crates.io. Se você já tinha um `mapa` instalado de outra cópia deste tutorial, o Cargo troca pelo novo.

Agora saia do projeto e chame o programa pelo nome, sem `cargo`:

```sh
cd ..
mapa mapa
```

O primeiro `mapa` é o programa; o segundo é a pasta que ele vai listar. Volte para o projeto:

```sh
cd mapa
```

Se você mudar o código, o programa instalado continua o antigo até você rodar `cargo install --path .` de novo. Quando não quiser mais o `mapa` no computador:

```sh manual
cargo uninstall mapa
```

## O que mudou

Nenhum código. Este é o projeto inteiro:

```text
  mapa/
  ├── .git/                  o histórico do Git                      (cargo new)
  ├── .gitignore             manda o Git ignorar target/             (cargo new)
  ├── Cargo.toml             nome, versão e dependências             (você e cargo add)
  ├── Cargo.lock             versões exatas em uso                   (Cargo)
  ├── src/
  │   ├── main.rs            o programa: argumento, cor, impressão   (você)
  │   ├── lib.rs             a biblioteca: lista os módulos          (você)
  │   ├── explanation.rs     do nome para a explicação, com testes   (você)
  │   └── tree.rs            lê uma pasta                            (você)
  ├── tests/
  │   └── mapa.rs            teste de integração                     (você)
~ └── target/                o que foi compilado; pode apagar        (Cargo)

  ~/.cargo/
  ├── bin/
+ │   └── mapa               o programa instalado                    (cargo install)
  └── registry/              o código das crates baixadas            (Cargo)

  ~/.rustup/
  └── toolchains/            o compilador e a biblioteca padrão      (rustup)
```

## Confira

Dentro do projeto, use o programa instalado:

```sh
mapa .
```

Você deve ver os sete itens, cada um com a sua explicação (no Mac pode aparecer também um `.DS_Store`):

```text saida
.git/         o histórico do Git
.gitignore    o que o Git deve ignorar
Cargo.lock    versões exatas em uso, gravadas pelo Cargo
Cargo.toml    manifesto: nome, versão e dependências
src/          o seu código
target/       o que o Cargo compilou; pode apagar
tests/        testes de integração
```

Pronto: você criou, organizou, testou e instalou um projeto Rust.

## O que existe além disto

- **Workspace**: vários pacotes em um só repositório, com um `target/` comum.
- **`build.rs`**: um programa que roda antes da compilação.
- **`examples/`**: programas de exemplo de uma biblioteca.
- **`benches/`**: medições de velocidade.
- **Features**: partes opcionais de uma crate, que você liga no `Cargo.toml`.
- **`cargo publish`**: publica a sua crate em crates.io.

## Para onde ir

- [O livro de Rust, em português](https://rust-br.github.io/rust-book-pt-br/): a linguagem, do começo.
- [Rust by Example](https://doc.rust-lang.org/rust-by-example/): a linguagem por exemplos, em inglês.
- [The Cargo Book](https://doc.rust-lang.org/cargo/): tudo sobre o Cargo, em inglês.

---

[← Passo 6: escrever testes](06-testes.md) · [Início →](../README.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
