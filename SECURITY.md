# Política de segurança

## O que interessa relatar

Este repositório é um tutorial. O que pode causar dano:

- um comando nos passos que apague, sobrescreva ou exponha algo de quem segue o tutorial;
- um link para o instalador ou para um download que não seja o oficial;
- um problema nos workflows de `.github/` que permita a um PR escrever no repositório ou publicar a página;
- um problema no programa `mapa` ou em sua dependência.

## Como relatar

Não abra uma issue pública. Use o formulário privado do GitHub: aba **Security**, botão **Report a vulnerability**. Diga o arquivo, o que acontece e como reproduzir.

O projeto é mantido por voluntários e não tem prazo de resposta garantido.

## Versões

Só a versão atual da branch `main` recebe correções.

## Limite conhecido

O `mapa` imprime os nomes dos arquivos como estão no disco. Um nome com sequência de escape de terminal aparece sem filtro.
