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
