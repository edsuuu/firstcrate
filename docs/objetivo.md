# Objetivo: firstcrate

## Para quem

Quem já programa um pouco em outra linguagem (ou está começando) e nunca criou um projeto Rust. Sabe abrir um terminal e editar um arquivo. Não sabe o que é Cargo, `src/`, `target/`, crate ou módulo.

## O que a pessoa consegue no final

Em uma sentada, seguindo 7 passos curtos, ela:

1. Instala o Rust e sabe onde ele ficou no computador.
2. Cria um projeto com `cargo new` e diz o que é cada arquivo e pasta que apareceu.
3. Sabe qual comando do Cargo usar para conferir, compilar, rodar, testar e instalar, e onde cada um escreve.
4. Divide o código em módulos e sabe em que arquivo cada módulo mora.
5. Adiciona uma crate de fora e sabe o que mudou no projeto e no computador.
6. Escreve um teste unitário e um de integração e sabe onde cada um fica.
7. Termina com um programa de verdade instalado: `mapa`, que lista uma pasta de projeto Rust e explica cada item.

O projeto pequeno é o mesmo do começo ao fim: cada passo mexe nele. Não é um curso da linguagem. Ownership, traits, lifetimes e async não entram.

## O que é "interativo" aqui

- Todo passo termina em **Confira**: um comando e a saída que a pessoa tem que ver.
- A página tem o **mapa interativo**: a árvore do projeto pronto e a lista de comandos. Clicar em um item mostra o que é, quem cria, se vai para o Git e em que passo aparece. Clicar em um comando traça o caminho até os lugares que ele lê (tracejado) e escreve (cheio).

## Critérios de aceite

Cada um se confere com sim ou não. A evidência vai em `docs/validacao.md`.

1. **Do zero.** Em um macOS sem Rust, com as ferramentas de linha de comando da Apple já instaladas, seguir o README e os passos 1 a 7 ao pé da letra termina com `mapa` rodando de qualquer pasta. "Sem Rust" é um `HOME` temporário em ambiente limpo, sem `CARGO_HOME` nem `RUSTUP_HOME`: `env -i HOME="$pasta/home" PATH=/usr/bin:/bin:/usr/sbin:/sbin TERM="$TERM" /bin/zsh`. A evidência traz `command -v cargo` e `command -v mapa` apontando para dentro de `$pasta/home` e a soma (`shasum`) dos `~/.zshenv` e `~/.profile` reais, igual antes e depois.
2. **Percurso automático.** `python3 scripts/percorrer.py` executa, em uma pasta vazia, todos os blocos `sh` dos passos na ordem, escreve os arquivos mostrados e termina com código 0, tendo visto cada linha dos blocos `text saida`.
3. **Gabarito igual.** O projeto que o percurso gera é idêntico a `gabarito/` (fora `Cargo.lock`). Trocar uma linha em qualquer um dos dois faz `sh scripts/conferir.sh` falhar.
4. **Código limpo.** Em `gabarito/`: `cargo test` passa com 3 testes (2 unitários, 1 de integração); `cargo clippy -- -D warnings` e `cargo fmt --check` saem com código 0.
5. **O programa funciona.** `mapa .` dentro do projeto lista `.git/`, `.gitignore`, `Cargo.lock`, `Cargo.toml`, `src/`, `target/` e `tests/`, cada um com sua explicação, e sai com código 0. `mapa /nao/existe` escreve o erro em `stderr` e sai com código 1. A lista dos 7 itens é a saída esperada do passo 7 no percurso; os dois códigos de saída são conferidos por `conferir.sh` no binário do gabarito.
6. **Curto.** Cada passo tem no máximo 150 linhas; os 7 somam no máximo 800; o Rust do gabarito tem no máximo 120 linhas (`wc -l`).
7. **Pouco para digitar.** Do passo 2 ao 7 são no máximo 30 comandos, 6 arquivos distintos criados ou editados e 10 colagens de arquivo inteiro (o mesmo arquivo colado em dois passos conta duas vezes). O percurso imprime as três contagens.
8. **Mesmo formato.** Todo passo tem, nesta ordem, as seções `## Faça`, `## O que mudou` e `## Confira`, e os links para o passo anterior, o próximo e o mapa (o endereço do GitHub Pages).
9. **Mapa interativo.** Em `site/index.html`, cada um dos 17 lugares e dos 10 comandos abre só com teclado (Tab, Enter ou Espaço) e mostra: o que é, quem cria, se vai para o Git e o passo. Abrir um comando traça o caminho até os lugares que ele lê e escreve, com leitura e escrita diferentes na forma, não só na cor. Em tela estreita o caminho aparece junto do comando. O mapa está na primeira dobra a 375, 768 e 1440 px, com um comando já aberto. Não há `<script>`.
10. **Mapa confere com o gabarito.** Todo arquivo e pasta de `gabarito/` aparece no mapa, e todo subcomando `cargo` usado nos passos também. Todo valor de `data-le` e `data-escreve` de um lugar é o id de um comando que existe, e o que o painel do comando lista é o que o mapa acende.
11. **Página acessível e sozinha.** Contraste AA nos pares de `docs/arquitetura.md`, nos temas claro e escuro; 375 px e 1440 px sem rolagem horizontal; com `prefers-reduced-motion` nada se move; nenhum recurso carregado de outro domínio (imagem, vídeo, CSS, fonte). Link `<a href>` para o repositório no GitHub pode.
12. **Mídia real.** A página mostra pelo menos 3 prints e 1 vídeo do tutorial sendo seguido e do mapa aberto, sem maquete. Os do terminal são capturas de uma janela de Terminal aberta só para isso, pega pelo id (`screencapture -l`); o vídeo é a sequência dessas capturas montada com `ffmpeg`. Os da página saem do Chrome sem janela. Nunca a tela inteira. A captura de janela depende da permissão de Gravação de Tela do macOS: sem ela o critério fica como não cumprido, e só o dono resolve.
13. **Repositório pronto para a comunidade.** Existem `LICENSE` (MIT), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, modelos de issue e de PR, CI, `README.en.md` e `docs/primeiras-tarefas.md` com 5 tarefas ou mais.
14. **Franqueza.** `docs/validacao.md` tem uma linha por critério com comando e resultado, e o README lista os limites conhecidos (o que não foi testado).

## Fora da v1

- Ensinar a linguagem: ownership, borrowing, traits, genéricos, lifetimes, macros, async, tratamento de erro além de um `match`.
- Workspaces, `build.rs`, `examples/`, `benches/`, features, publicar no crates.io. O passo 7 só diz que existem, em uma linha cada.
- Configurar editor (rust-analyzer, VS Code) e depurador. O depurador é o projeto `stepinto`.
- Verificador no terminal no estilo Rustlings (`conferir` instalado na máquina do aluno).
- Mostrar subpastas no programa `mapa` (ele lista só o primeiro nível).
- Tutorial inteiro em inglês (fica só o `README.en.md` curto), busca, playground no navegador.
- Instalação testada à mão no Windows, no Linux e em um Mac sem as ferramentas de linha de comando da Apple. O passo 1 traz o caminho de cada um. A prova do zero roda em um Mac que já tem as ferramentas; a falta delas só foi simulada.
