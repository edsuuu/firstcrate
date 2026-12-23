# 1. Instalar o Rust

No fim deste passo o comando `cargo` funciona no seu terminal e você sabe onde o Rust ficou.

## Faça

### Primeiro, o ligador C

O Rust compila o seu código, mas usa um programa do sistema, o ligador, para juntar as peças no executável. O instalador do Rust não traz esse programa, por isso confira antes.

**No Mac**, ele vem nas ferramentas de linha de comando da Apple:

```sh manual
xcode-select -p
```

Se apareceu um caminho, você já tem. Se apareceu um erro, instale e espere a janela terminar:

```sh manual
xcode-select --install
```

**No Linux** (Debian e Ubuntu; em outra distribuição, instale o pacote equivalente):

```sh manual
sudo apt install build-essential curl
```

**No Windows**, baixe o `rustup-init.exe` em [rustup.rs](https://rustup.rs) e aceite as Build Tools do Visual Studio com C++ quando ele oferecer. Depois, pule para "Confira".

### Depois, o Rust

No Mac e no Linux, use o instalador oficial, o rustup:

```sh manual
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Quando ele perguntar, tecle Enter para a instalação padrão. No fim, **feche o terminal e abra outro**: o que já estava aberto ainda não conhece o `cargo`.

## O que mudou

Nada fora da sua pasta de usuário (`~`):

```text
~/
+ ├── .cargo/
+ │   └── bin/          os comandos: cargo, rustc, rustup
+ └── .rustup/
+     └── toolchains/   o Rust de verdade: compilador e biblioteca padrão
```

O instalador também acrescenta uma linha aos arquivos de início do seu terminal, como `.profile`, para ele achar `~/.cargo/bin`.

Três nomes para guardar:

- **rustup** instala e atualiza o Rust.
- **rustc** é o compilador. Você quase nunca o chama direto.
- **cargo** cria, compila, roda e testa projetos. É ele que você vai usar.

## Confira

```sh manual
cargo --version
```

Você deve ver algo assim, com o número da versão que instalou:

```text
cargo 1.100.1 (...)
```

Qualquer versão a partir da 1.85 serve. Se a sua for mais antiga, rode `rustup update`.

Se aparecer `command not found`, você ainda está no terminal antigo. Abra outro ou rode `. "$HOME/.cargo/env"`.

---

[← Início](../README.md) · [Passo 2: criar o projeto →](02-criar.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
