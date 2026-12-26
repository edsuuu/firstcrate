# Validação

Evidência dos critérios de aceite de `objetivo.md`. Só entra aqui o que foi executado. Rodado em 22/12/2026, macOS 27.2.1 ARM64.

**Resultado: os 14 critérios passaram.** O 12, mídia real, falhava até 26/12/2026 e passou com a gravação feita no GitHub Actions (seção "Mídia"). O 10 passou com uma ressalva, descrita abaixo da tabela.

## Os 14 critérios

Validação do commit 27ba99d por QA que não escreveu o código, em um clone novo, com um `HOME` vazio e testes próprios. Tudo o que está nesta tabela foi executado de novo nesta rodada.

| # | Critério | Resultado | Comando e o que se viu |
|---|---|---|---|
| 1 | Do zero | passou | os 7 passos em um terminal interativo, com o instalador oficial e a tecla Enter. `command -v cargo` e `command -v mapa` dentro do `HOME` de teste; `mapa` roda de outra pasta; `shasum` de `.zshenv`, `.zshrc`, `.zprofile` e `.profile` reais igual antes e depois |
| 2 | Percurso automático | passou | `sh scripts/conferir.sh`, que roda `percorrer.py`: código 0, com o Rust 1.97.1 e com o 1.100.1 recém-instalado |
| 3 | Gabarito igual | passou | `diff -r` entre o projeto digitado e `gabarito/` sem diferença. Em clones: `sort_unstable_by` em `gabarito/src/tree.rs` sai com 1 (`gabarito/ não é o que os passos geram`); texto trocado no passo 3 sai com 1 (`não vi a saída esperada: Mapa de .`) |
| 4 | Código limpo | passou | em `gabarito/`: `cargo test` com 2 + 1 testes, `cargo clippy -- -D warnings` e `cargo fmt --check`, código 0 |
| 5 | O programa funciona | passou | `mapa .` no projeto digitado lista os 7 itens, código 0; `mapa /nao/existe` no binário do gabarito: código 1, erro em `stderr`, 0 bytes em `stdout` |
| 6 | Curto | passou | `wc -l passos/*.md`: maior 147, total 714; Rust do gabarito: 91 linhas |
| 7 | Pouco para digitar | passou | `percorrer.py`: 24 comandos, 5 arquivos, 8 colagens |
| 8 | Mesmo formato | passou | `conferir.py`, dentro de `conferir.sh`, código 0 |
| 9 | Mapa interativo | passou | Chrome 159 sem janela, a 375, 768 e 1440 px: os 10 comandos e os 17 lugares abrem com Tab e Enter ou Espaço, com foco visível e com o que é, quem cria, Git e passo; primeiro comando em y=282, 234 e 197, com `cargo build` já aberto; 0 `<script>`. Traço tracejado e cheio conferido olhando as imagens |
| 10 | Mapa confere com o gabarito | passou, com ressalva | `conferir.py`, código 0. No navegador, tudo o que o painel lista acende no mapa, nos 10 comandos. O mapa acende itens a mais: ver a ressalva |
| 11 | Página acessível e sozinha | passou | Chrome sem janela, com tudo aberto: menor contraste 4,99:1 em 463 textos (375 px) e 473 (1440 px); sem rolagem horizontal em 13 larguras de 320 a 1440 px; ao trocar de comando, até 57 animações sem a preferência e 0 com `reduce`; 430 pedidos, todos a `127.0.0.1:4110`; console vazio |
| 12 | Mídia real | passou, em 26/12/2026 | A página mostra 2 vídeos e 5 prints: o vídeo dos passos 2 a 7 e 3 prints em uma janela de Terminal, gravados pelo trabalho `midia.yml` ([execução 51971360015](https://github.com/edsuuu/firstcrate/actions/runs/51971360015)), e o vídeo e 2 prints do mapa. Seção "Mídia" |
| 13 | Repositório para a comunidade | passou | `ls` dos arquivos pedidos; 6 primeiras tarefas; `YAML.load_file` nos 4 `.yml` sem erro. CI verde no Linux, no macOS e no Windows no commit `9452390` |
| 14 | Franqueza | passou | esta tabela e "Limites conhecidos" no README |

**Ressalva do critério 10.** O texto diz que o painel lista o que o mapa acende. As duas listas não são idênticas em 9 dos 10 comandos (só `cargo add` bate item a item). Meu primeiro teste, que exigia igualdade, falhou por isso. O que acende a mais é sempre a pasta-mãe ou o conteúdo de algo listado: o painel do `cargo build` diz `src/` e o mapa acende também os 4 arquivos dela; o do `cargo new` diz `src/main.rs` e o mapa acende também `src/`. `conferir.py` aceita isso de propósito, em um comentário, mas `objetivo.md` não diz. Não há informação contraditória para quem lê. Sugestão ao dev: escrever a regra no critério.

## Conferência de 23/12/2026, com o nome e a identidade novos

Feita por quem escreveu a mudança; falta a revisão de outra pessoa. As linhas 9 e 11 da tabela acima medem a página anterior; valem estes números.

| O quê | Resultado |
|---|---|
| `sh scripts/conferir.sh` | código 0, `ok` |
| Nome antigo | `git grep -il` e `git ls-files` sem ocorrência; imagens e vídeo olhados |
| Olhada na página | 375, 768 e 1440 px, claro e escuro, em `docs/evidencias/design/` |
| Contraste | com cada comando aberto e com tudo aberto, menor 4,99:1 no claro e 6,44:1 no escuro em texto comum; nenhum texto grande abaixo de 3:1. O veio da madeira atrás do texto não entra na conta |
| Rolagem lateral | nenhuma de 320 a 1600 px, de 40 em 40, na página e no design system |
| Teclado | os 10 comandos e os 17 lugares abrem com Tab e Enter, com foco visível, a 375 e 1440 px. Os controles do vídeo usam o foco do navegador |
| Contraste do foco | Tab de verdade por toda a página, com cada um dos 10 comandos aberto, a 375, 768 e 1440 px, claro e escuro: 3.948 focos, comparando os pixels do contorno com o que havia ali antes. Menor lado 3,80:1 no claro e 3,22:1 no escuro. Na tábua que falta, 10,13:1 e 10,91:1 pela fórmula. No design system, 232 focos, menor 4,07:1 e 3,22:1 |
| Traço no toque | 704, 768, 820, 1024 e 1151 px com toque emulado: o menor desencontro entre um comando e uma tábua é 13,4 px; a 1152 e 1280 px, 6,4 px. Com mouse, 8,6 e 6,4 px. Print a 820 e 1024 px olhado: a linha dupla até o `Cargo.lock` aparece |
| Movimento | ao trocar de comando, 52 animações sem a preferência e 0 com `reduce`; quadros intermediários do traço vistos no vídeo |
| Rede e console | só `127.0.0.1:4600`; console vazio |

Não repetido agora: a instalação do zero, as mutações e os comandos com Espaço.

A revisão independente achou dois defeitos nesta versão, os dois confirmados por medida e corrigidos em `site/estilo.css`:

- **Foco abaixo de 3:1.** O contorno ficava 2 px para fora e caía no vão (2,26:1 no claro), no poste (2,41 no claro, 2,88 no escuro) e na tábua vizinha. Não era só na tábua que falta: a 1440 px no claro, 210 de 658 focos tinham algum lado abaixo de 3:1.
- **Traço que sumia no toque.** De 704 a 1151 px, o `cargo build` ficava a 0,6 px do centro do `Cargo.lock`.

## Página no Playwright, em 24/12/2026

`npx playwright test --workers=2 --project=<motor>`, em `scripts/`, com o Playwright 1.66.1 no macOS ARM64. Feita por quem escreveu a mudança; falta a revisão de outra pessoa.

| Motor | Casos | Passaram | Tempo |
|---|---|---|---|
| Chromium | 75 | 75 | 37 s |
| Firefox | 75 | 75 | 55 s |
| WebKit | 75 | 75 | 50 s |

Em cada motor são 24 casos da página e 24 do design system (6 larguras, 2 temas, com e sem movimento reduzido), 4 de toque, 2 de teclado, 3 de comportamento e 18 estragos de propósito, um para cada aviso que a conferência promete dar. No caso da página, o mapa é conferido em 19 estados: ao abrir, com cada um dos 17 lugares aberto, junto de um comando diferente a cada vez, e com tudo fechado. Não há menu, diálogo nem formulário.

| O quê | Resultado |
|---|---|
| Estrago em uma cópia da pasta | `.passos` subida em 60 px e `.chamada p` com altura fixa: 6 de 6 casos reprovados nos três motores, com `texto sobreposto`, `coberto` e `texto cortado` |
| Outra fonte de sistema | cópia com Verdana, larga como a fonte comum do Linux, no Chromium: 18 casos. Dois reprovaram com `traço some`, a 704 e 1152 px; depois da correção da legenda, 18 de 18 |
| Prints olhados | 320, 375, 768 e 1440 px, claro e escuro, no Chromium: as duas páginas inteiras e o mapa com `cargo new`, com `cargo test` e com tudo fechado |
| `sh scripts/conferir.sh` | código 0, `ok` |

O que os prints mostraram e o teste não pega foi corrigido: comando partido no meio da linha, capturas miúdas a 768 px, aviso de como ler o mapa com três linhas quebradas e, no design system, o título menor que as seções. Os motivos estão em `decisoes.md`.

## Seguindo o tutorial do zero

Repetido nesta rodada, com o mesmo resultado. `HOME` vazio, `PATH=/usr/bin:/bin:/usr/sbin:/sbin`, sem `CARGO_HOME` nem `RUSTUP_HOME`, em um `zsh` de login ligado a um pseudoterminal. Um script digitou os comandos dos passos na ordem, inclusive os `sh manual` que servem a um Mac com as ferramentas da Apple, e colou os arquivos dos blocos sem mudança. `CARGO_BUILD_JOBS=2` e `LANG` foram as únicas variáveis a mais.

```text
$ command -v cargo                                                     [1]
$ xcode-select -p
/Library/Developer/CommandLineTools
$ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
1) Proceed with standard installation (default - just press enter)
(Enter)
  stable-aarch64-apple-darwin installed - rustc 1.100.1 (20ddd0171 2026-11-25)
Rust is installed now. Great!

(terminal novo)
$ command -v cargo               .../home/.cargo/bin/cargo
$ cargo --version                cargo 1.100.1 (3acc79c0c 2026-11-05)
$ cargo run                      Hello, world!
$ cargo run -- src               Mapa de src
$ cargo run -- /nao/existe       Não consegui ler /nao/existe: ... (os error 2)   [1]
$ cargo run -- .                 pastas em azul e negrito
$ cargo test                     2 passed, 1 passed
$ cargo install --path .
$ command -v mapa                .../home/.cargo/bin/mapa
$ mapa .                         7 itens
(teste quebrado de propósito, como o passo 6 sugere: FAILED   [101])
$ diff -r -x target -x .git . gabarito/       sem diferença
$ cargo uninstall mapa           Removing .../bin/mapa
```

O instalador terminou com código 1 mesmo tendo instalado. Vem do teste: o `HOME` é diferente do diretório do usuário, e ele avisa `if this is what you want, restart the installation with -y`. Com `-y`, na mesma situação, o código é 0 (visto na T5, não repetido agora). Com o `HOME` verdadeiro **não foi testado**, porque mexeria no Rust de quem usa o Mac.

## Mídia

| Arquivo | O que é | Onde aparece |
|---|---|---|
| `site/midia/percurso.mp4` | 128 s, 738 x 530, passos 2 a 7 em uma janela de Terminal | página e README |
| `site/midia/passo-2.png` | 737 x 529, `cargo new` e `cargo run` | página |
| `site/midia/passo-3.png` | 737 x 529, `check`, `build`, `fmt` e `clippy` | capa do vídeo do Terminal |
| `site/midia/passo-6.png` | 737 x 529, `cargo test` | página |
| `site/midia/passo-7.png` | 737 x 529, `cargo install` e `mapa` | página e README |
| `site/midia/mapa-em-uso.mp4` | 22,8 s, 1440 x 900, cliques em 8 comandos e 1 lugar | página |
| `site/midia/mapa-interativo.png` | 1440 x 900, `cargo build` aberto | capa do vídeo e README |
| `site/midia/mapa-lugar.png` | 768 x 1024, `cargo new` aberto, com as tábuas que faltam | página |
| `site/midia/mapa-celular.png` | 375 x 812, `cargo build` aberto, tema escuro | página |

Regravados em 24/12/2026, depois da mudança da legenda, com `node scripts/filmar.mjs http://127.0.0.1:4690/ 4691`, no Chrome sem janela. O vídeo é a página real, com o relógio das animações parado e um print a cada 1/30 s. As 4 mídias foram abertas e olhadas, o vídeo em folhas com um quadro por segundo e, em duas trocas de comando, a cada 2 quadros.

Em 23/12/2026, regravados depois da correção do foco e da margem no toque: os 3 prints, o vídeo e as 6 primeiras dobras saíram idênticos byte a byte, porque nenhum deles mostra foco de teclado nem toque. Nas 6 páginas inteiras só mudou o círculo de carregamento do vídeo, e ficaram as anteriores.

As do Terminal foram gravadas em 26/12/2026, em um macOS 26 do GitHub Actions, por `sh scripts/gravar.sh janela midia/percurso.mp4 600 "python3 '$PWD/scripts/digitar.py'"`. São 452 quadros em 128 s, no ritmo real. Quem digita é um script, tecla por tecla; os arquivos são colados linha a linha. Os comandos rodam de verdade e a saída é conferida com a que os passos prometem.

- **Olhado:** o vídeo em 21 quadros, um a cada 6 s, mais o começo e o fim de perto, e os 4 prints. Não aparece nome de máquina nem de usuário: a pasta é `/private/tmp/firstcrate-.../casa/projetos`. A barra de título mostra `mapa — Python`, porque é um script que digita.
- **Metadados:** os PNG só trazem perfil de cor, tamanho e a palavra "Screenshot"; o vídeo, só o nome do codificador.
- **A conferência derruba a gravação:** a primeira tentativa ([51970816432](https://github.com/edsuuu/firstcrate/actions/runs/51970816432)) saiu com código 4, porque o filtro de cor não conhecia uma sequência do `cargo test`.
- **Fora do vídeo:** o passo 1, que instala o Rust.
- **Na página:** `225 passed` no Playwright do CI, nos três motores ([51973233085](https://github.com/edsuuu/firstcrate/actions/runs/51973233085)). Prints olhados: 1440 px claro no Chromium, 768 px escuro no Firefox e 375 px claro no WebKit. No celular o texto do Terminal fica miúdo; o vídeo pode ir para a tela cheia.

## Defeitos devolvidos ao dev

Nenhum defeito novo de funcionamento nesta rodada; fica a ressalva do critério 10. Os 7 itens abaixo foram corrigidos pelo dev. O QA conferiu cada um de novo e viu corrigido: `#cmd-test` com `scrollY` 0 e print inteiro, diferença entre as colunas de no máximo 45 px a 1440 px e 111 px a 768 px, mapa na primeira dobra, fonte carregada, link dos limites no rodapé e mídia na página. Os números da tabela são da medição do dev. As imagens estão em `docs/evidencias/design/`.

| Item | O que era | O que mudou e o que se mediu |
|---|---|---|
| D1. `gravar.sh` com `#âncora` | boa parte da imagem em branco. Reproduzido com `#cmd-test`: 559 de 900 px | o painel do comando ganhou `scroll-margin-top`, e o endereço com `#cmd-...` para no topo da página, com o comando e o mapa à vista. `scrollY` 0 nas 3 larguras, print inteiro |
| D2. Coluna vazia | cerca de 380 px em branco abaixo de "Comandos" a 1440 px | o painel do comando aberto fica abaixo da lista; sem comando aberto, entra ali o aviso de como ler o mapa. A 1440 px as colunas terminam com no máximo 47 px de diferença, com cada um dos 10 comandos aberto e com tudo fechado. A 768 px, no máximo 112 px, sobrando abaixo da árvore |
| D3. Mapa fora da primeira dobra | primeiro comando em y=789, 745 e 573, sem caminho desenhado | primeiro comando em y=282, 234 e 197 (375, 768 e 1440 px), `cargo build` já aberto. Traço do comando a cada lugar: tracejado lê, cheio escreve. A 375 px o caminho aparece no painel, dentro da mesma tela |
| D4. Fonte de título | só fontes do sistema | IM Fell Double Pica, OFL, WOFF2 e licença em `site/fontes/`; `document.fonts` diz `loaded` |
| D5. Obra na página | seção "O que não foi testado" | seção removida; link "Limites conhecidos" no rodapé, para o README |
| D6. Mídia nova fora da página | só os 2 prints antigos | vídeo e prints na página |
| D7. Limites do README | desatualizados | atualizados |

## Conferência completa

Repetida nesta rodada, código 0. Daqui até "Não testado", as seções "Instalação do zero com `-y`" e "Mutações" são registro de rodadas anteriores; delas, só a M2 e uma variação da M1 foram refeitas agora.

```text
$ sh scripts/conferir.sh
(...)
comandos: 24 (máximo 30)
arquivos distintos: 5 (máximo 6)
colagens de arquivo: 8 (máximo 10)
(... cargo fmt, clippy, 3 testes e build no gabarito ...)
ok
$ echo $?
0
```

Aqui foi rodado com o Rust 1.97.1. Na instalação do zero, abaixo, o percurso rodou com o 1.100.1.

O que ele confere além do percurso, do `fmt`, do `clippy`, dos testes e dos limites de tamanho:

| Critério | Verificação |
|---|---|
| C5 | `mapa .` sai com 0 e lista o `Cargo.toml`; `mapa /nao/existe` sai com 1, com erro em `stderr` e nada em `stdout` |
| C8 | 7 passos, cada um com `## Faça`, `## O que mudou` e `## Confira` nesta ordem; a última linha liga ao anterior, ao próximo e ao mapa |
| C9 e 10 | 17 lugares e 10 comandos; todo item de `gabarito/` e todo subcomando `cargo` dos passos está no mapa; todo valor de `data-cmd` existe em `data-cmd-id` |
| C11 | sem `<script>`; tudo o que a página carrega é arquivo de `site/`; `<a href>` externo pode; mídia que falta é erro (desde a T6) |
| links | links relativos e `blob/main/<caminho>` de `*.md` da raiz, `passos/` e `site/` apontam para arquivo local |

## Instalação do zero com `-y` (execução da T5)

`pasta=$(mktemp -d /private/tmp/firstcrate-XXXXXX)`, com um `HOME` vazio e um clone do commit 544bba3 dentro. Cada "terminal" é um shell novo:

```sh
env -i HOME="$pasta/home" PATH=/usr/bin:/bin:/usr/sbin:/sbin TERM="$TERM" /bin/zsh -l
```

Primeiro terminal, o passo 1:

```text
CARGO_HOME=não definido RUSTUP_HOME=não definido
$ command -v cargo
(nada: sem Rust)
$ xcode-select -p
/Library/Developer/CommandLineTools
$ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
info: downloading installer
error: $HOME differs from euid-obtained home directory: you may be using sudo
(...)
  stable-aarch64-apple-darwin installed - rustc 1.100.1 (20ddd0171 2026-11-25)
```

O `-y` responde a pergunta do instalador. O `error:` acima é efeito do teste, porque o `HOME` é diferente do diretório do usuário. A pergunta interativa foi testada depois, na validação final.

Segundo terminal, depois de "fechar e abrir outro":

```text
$ command -v cargo
/private/tmp/firstcrate-9NZRmw/home/.cargo/bin/cargo
$ cargo --version
cargo 1.100.1 (3acc79c0c 2026-11-05)
$ python3 scripts/percorrer.py          (passos 2 a 7)
[código 0]
$ cargo install --path gabarito
   Installed package `mapa v0.1.0 (...)` (executable `mapa`)
$ cd "$pasta/outra-pasta"
$ command -v mapa
/private/tmp/firstcrate-9NZRmw/home/.cargo/bin/mapa
$ mapa "$pasta/repo/gabarito"
.gitignore    o que o Git deve ignorar
Cargo.lock    versões exatas em uso, gravadas pelo Cargo
Cargo.toml    manifesto: nome, versão e dependências
src/          o seu código
target/       o que o Cargo compilou; pode apagar
tests/        testes de integração
$ mapa .                                (pasta vazia)
[código 0]
$ mapa /nao/existe
[código 1]
stdout: 0 bytes
stderr: Não consegui ler /nao/existe: No such file or directory (os error 2)
```

Arquivos de shell reais de quem testou, antes e depois (`cd ~ && shasum .zshenv .profile`):

```text
antes   1c3941e6b5164dd68b45eb0e4773c200fc4ed868  .zshenv
        9f98a3bc92dae16f2f5dd2550498a6201fcb4b64  .profile
depois  1c3941e6b5164dd68b45eb0e4773c200fc4ed868  .zshenv
        9f98a3bc92dae16f2f5dd2550498a6201fcb4b64  .profile
```

**Este Mac já tinha as ferramentas de linha de comando da Apple. A falta delas só foi simulada:**

```text
$ DEVELOPER_DIR=/nao/existe cargo run    (projeto novo)
error: linking with `cc` failed: exit status: 1
  = note: xcrun: error: missing DEVELOPER_DIR path: /nao/existe
error: could not compile `sem-ligador` (bin "sem-ligador") due to 1 previous error; 1 warning emitted
[código 101]
```

## Mutações (critérios 3, 8, 10 e 11)

Cada uma foi feita em uma cópia do repositório, seguida de `sh scripts/conferir.sh`. Contra o `conferir.sh` anterior, as mutações 3 a 7 terminavam com `ok`.

| # | Mutação | Código | Mensagem |
|---|---|---|---|
| M1 | `Hello, world!` vira `Ola, mundo!` no `text saida` do passo 2 | 1 | `02-criar.md: não vi a saída esperada: Ola, mundo!` |
| M2 | `sort_by` vira `sort_unstable_by` em `gabarito/src/tree.rs` | 1 | `diferente: src/tree.rs` |
| M3 | o lugar `src/tree.rs` sai do mapa | 1 | `site/index.html: está no gabarito e não está no mapa: src/tree.rs` |
| M4 | `## Confira` apagada do passo 3 | 1 | `03-cargo.md: faltam as seções ## Faça, ## O que mudou, ## Confira, nesta ordem` |
| M5 | `data-cmd="new publish"` em um lugar | 1 | `site/index.html: data-cmd de .gitignore cita um comando que não existe: publish` |
| M6 | `<img src="https://example.com/x.png">` na página | 1 | `index.html: recurso de outro domínio: https://example.com/x.png` |
| M7 | `blob/main/LICENSE` vira `blob/main/LICENCA` | 1 | `site/index.html: link para arquivo que não existe: https://github.com/edsuuu/firstcrate/blob/main/LICENCA` |

Mutações da comparação entre o painel do comando e o mapa, com `python3 scripts/conferir.py`:

| # | Mutação | Código | Mensagem |
|---|---|---|---|
| M8 | `target/debug/mapa` sai do painel do `cargo build` | 1 | `build acende target/debug/mapa em escreve, e o painel não lista` |
| M9 | `test` sai do `data-le` de `tests/` | 1 | `test lista tests/ em le, e o mapa não acende` |
| M10 | `data-escreve="new publish"` em `.gitignore` | 1 | `.gitignore cita um comando que não existe: publish` |
| M11 | `cargo build` nasce fechado | 1 | `a página tem que nascer com 1 comando aberto, e tem 0` |
| M12 | a regra do `add` some do CSS | 1 | `falta o traço de add em escreve` |
| M13 | endereço da fonte errado | 1 | `recurso que não existe em site/: fontes/fell-double-pica.woff2` |

A M5 usava o atributo `data-cmd`, que virou `data-le` e `data-escreve`; a M10 a substitui.

Também falharam, cada uma com a mensagem esperada: `ExitCode::SUCCESS` no caminho do erro; `println!` no lugar de `eprintln!`; `<script>` na página; `url(//...)` e `@import` externos no CSS; `srcset` externo; CSS apontando para arquivo local que não existe; rodapé sem o link do próximo passo; `cargo doc` em um passo sem estar no mapa; link relativo quebrado no README; lugar `~/.cargo/bin/` removido (16 de 17). Na T5 a mídia que faltava era só aviso; desde a T6, renomear um arquivo de `site/midia/` faz `conferir.sh` sair com código 1 (`recurso que não existe em site/`).

## Não testado

- Linux e Windows por uma pessoa seguindo os passos. No CI, os dois passaram no commit `9452390`.
- Um Mac sem as ferramentas de linha de comando da Apple (só simulado) e `xcode-select --install`.
- O instalador do Rust com o `HOME` verdadeiro.
- Uma pessoa seguindo os passos: quem digitou foi um script, em um terminal interativo.
- Leitor de tela.
- Celular e tablet de verdade, e o Safari instalado: só os três motores do Playwright, com toque emulado.
- O vídeo do Terminal tocado em um celular de verdade.
