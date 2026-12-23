# 6. Escrever testes

No fim deste passo o projeto confere sozinho se continua funcionando, e você sabe onde cada tipo de teste mora.

## Faça

Um **teste** é uma função que chama o seu código e reclama se o resultado não for o esperado. Em Rust ela leva a marca `#[test]`.

### Teste unitário: no mesmo arquivo

Testa uma peça por dentro. Troque o `src/explanation.rs` por este: a função é a mesma, o que há de novo está no fim.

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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn known_name_has_explanation() {
        assert_eq!(explain("src"), Some("o seu código"));
    }

    #[test]
    fn unknown_name_returns_none() {
        assert_eq!(explain("foto.png"), None);
    }
}
```

- `#[cfg(test)]` faz esse módulo só ser compilado para testar. Ele não vai para o programa.
- `use super::*;` traz para dentro dele o que está no arquivo, como o `explain`.
- `assert_eq!` compara os dois lados e falha se forem diferentes.

### Teste de integração: na pasta `tests/`

Usa a biblioteca **por fora**, como outra pessoa usaria: só enxerga o que é `pub`. Crie a pasta `tests` ao lado de `src` (não dentro) e, nela, o arquivo `mapa.rs`:

```rust tests/mapa.rs
use std::path::Path;

use mapa::tree;

#[test]
fn lists_the_project_folder() {
    let entries = tree::list(Path::new(".")).unwrap();
    let names: Vec<&str> = entries.iter().map(|entry| entry.name.as_str()).collect();

    assert!(names.contains(&"Cargo.toml"));
    assert!(names.contains(&"src"));
}
```

O `cargo test` roda o teste de dentro da pasta do projeto, por isso o `.` é o próprio `mapa`. O `.unwrap()` faz o teste falhar se a pasta não puder ser lida.

## O que mudou

```text
  mapa/
  ├── src/
~ │   └── explanation.rs   ganhou 2 testes unitários        (você)
+ ├── tests/
+ │   └── mapa.rs          1 teste de integração            (você)
~ └── target/              ganhou os programas de teste     (cargo test)
```

O Cargo acha os dois sozinho, sem mudar o `Cargo.toml`.

## Confira

```sh
cargo test
```

A saída tem um bloco para cada lugar onde o Cargo procura testes. Alguns mostram `0 passed`, e tudo bem: o `main.rs` não tem testes, e o último bloco (`Doc-tests`) procura exemplos dentro da documentação, que este projeto não tem. Procure estas linhas:

```text saida
test explanation::tests::known_name_has_explanation ... ok
test explanation::tests::unknown_name_returns_none ... ok
test result: ok. 2 passed
test lists_the_project_folder ... ok
test result: ok. 1 passed
```

Quer ver um teste falhar? Mude `"o seu código"` só dentro do teste, rode de novo e desfaça.

---

[← Passo 5: usar uma crate de fora](05-crates.md) · [Passo 7: o mapa completo →](07-mapa-completo.md) · [Mapa interativo](https://edsuuu.github.io/mapa-do-rust/)
