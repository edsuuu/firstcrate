# Arquitetura: firstcrate

## Desenho

O repositório tem quatro partes. Os passos são a única fonte da verdade; o resto é gerado ou conferido a partir deles.

```text
firstcrate/
├── README.md            porta de entrada: para quem é, os 7 passos, limites conhecidos
├── passos/              o tutorial (7 arquivos Markdown)
├── gabarito/            o projeto `mapa` pronto, GERADO pelo percurso; ninguém edita à mão
├── scripts/
│   ├── percorrer.py     executa os passos em uma pasta vazia e compara com o gabarito
│   ├── digitar.py      digita os passos 2 a 7 em um zsh de verdade, para a gravação
│   ├── conferir.sh      roda todas as verificações do repositório (é o que o CI chama)
│   ├── pagina.spec.mjs  testa as páginas de `site/` em três navegadores (Playwright)
│   ├── filmar.mjs       refaz os prints e o vídeo da página (Chrome sem janela e ffmpeg)
│   └── gravar.sh        captura a janela do terminal ou um print avulso (só macOS)
├── site/                página estática com o mapa interativo, prints e vídeo
├── docs/                objetivo, arquitetura, plano, decisões, validação, primeiras tarefas
└── .github/             CI, gravação do terminal, Pages, modelos de issue e PR
```

## Fluxo de dados

```text
passos/*.md ──percorrer.py──▶ pasta temporária/mapa ──compara──▶ gabarito/
     │                              │
     │                              └─ saída dos comandos ──confere──▶ blocos `text saida`
     └──conferir.sh──▶ tamanho, formato, links
gabarito/ + passos/ ──conferir.sh──▶ site/index.html (todo arquivo e todo comando está no mapa?)
```

Quem aprende só lê `passos/` e digita. `percorrer.py` faz o mesmo que ela, sem errar e sem cansar.

## Módulos

### 1. Os passos (`passos/NN-nome.md`)

| Arquivo | Assunto | Estado do projeto `mapa` ao final |
|---|---|---|
| `01-instalar.md` | ligador C (no Mac, as ferramentas de linha de comando da Apple); rustup; `~/.rustup`, `~/.cargo/bin` | nada ainda |
| `02-criar.md` | `cargo new`, `cargo run`; `Cargo.toml`, `src/main.rs`, `.gitignore`, `.git/`; depois `Cargo.lock` e `target/` | `main.rs` gerado pelo Cargo (`Hello, world!`) |
| `03-cargo.md` | `check`, `build`, `run`, `build --release`, `fmt`, `clippy`; campos do `Cargo.toml`; `target/debug` e `target/release` | `main.rs` lê a pasta do primeiro argumento (padrão `.`) e escreve `Mapa de <pasta>` |
| `04-modulos.md` | `mod`, `pub`, `use`; um arquivo por módulo; `lib.rs` (biblioteca) e `main.rs` (programa) | `lib.rs`, `explanation.rs`, `tree.rs`; `main.rs` lista a pasta com explicação, sem cor |
| `05-crates.md` | `cargo add`, crates.io, docs.rs; `[dependencies]`, `Cargo.lock`, `~/.cargo/registry` | `colored = "3"` no `Cargo.toml`; pastas em azul e negrito |
| `06-testes.md` | teste unitário no próprio arquivo, teste de integração em `tests/`, `cargo test` | 2 testes em `explanation.rs`, 1 em `tests/mapa.rs` |
| `07-mapa-completo.md` | `cargo install --path .`; árvore final anotada; o que existe além disto, uma linha cada; para onde ir depois | sem mudança no código; `mapa` em `~/.cargo/bin` |

Formato fixo de cada passo: título `# N. Nome`, uma frase com o que se consegue, `## Faça`, `## O que mudou` (árvore com `+` para o que apareceu e `~` para o que mudou), `## Confira`, e um rodapé com anterior, próximo e link para o mapa.

O passo 1 começa pelo ligador C, que o rustup não instala e sem o qual o primeiro `cargo run` falha. Vem antes do rustup, em bloco `sh manual`:

- macOS: `xcode-select -p` confere; se der erro, `xcode-select --install`.
- Linux: uma linha, `sudo apt install build-essential` ou o equivalente da distribuição.
- Windows: uma linha, Build Tools do Visual Studio com C++, que o `rustup-init.exe` oferece. Não testado.

Links, com destino fixo:

| De | Para | Endereço |
|---|---|---|
| README e passos | outro passo ou o README | relativo (`passos/02-criar.md`, `../README.md`) |
| README e passos | o mapa | `https://edsuuu.github.io/firstcrate/` |
| página | um passo | `https://github.com/edsuuu/firstcrate/blob/main/passos/NN-nome.md` |
| página | o repositório | `https://github.com/edsuuu/firstcrate` |

`pages.yml` publica só `site/`: da página, um caminho relativo para `passos/` daria 404, e de um passo, um link para `site/index.html` abriria o código HTML no GitHub. Os endereços do GitHub e do Pages só respondem depois do push do dono e do Pages ligado.

Contrato dos blocos de código. É o que liga o texto ao percurso automático:

| Bloco | Quem aprende | `percorrer.py` |
|---|---|---|
| ` ```sh ` | digita | executa, na ordem, em uma sessão só (o `cd` vale para os passos seguintes) |
| ` ```sh manual ` | digita | pula (instalar o Rust, abrir o navegador) |
| ` ```rust src/main.rs ` (linguagem + caminho) | cria ou substitui o arquivo inteiro | escreve o arquivo com esse conteúdo |
| ` ```text saida ` | compara com o que viu | cada linha tem que aparecer na saída dos comandos daquele passo |
| qualquer outro (` ```text `, ` ```toml `) | lê | ignora |

Arquivo sempre aparece inteiro, nunca em pedaço: quem aprende vê o arquivo como ele está agora, e o percurso não precisa de remendo. Bloco `text saida` só traz linha estável: a saída do próprio programa e `test result: ok.`. Nunca `Compiling`, tempo ou caminho.

Bloco `sh` nunca traz comando que falha de propósito: o percurso roda com `sh -e` e pararia ali. Para mostrar um erro (`mapa /nao/existe`), o passo usa `sh manual` e um bloco `text` comum. O passo 1 só tem `sh manual`.

### 2. O projeto `mapa` (dentro dos passos e em `gabarito/`)

Protótipo descartável escrito e rodado em 22/12/2026 com Rust 1.97.1: 90 linhas, `cargo test` com 3 testes, `clippy` e `fmt` limpos.

```text
gabarito/
├── Cargo.toml            pacote `mapa`, edition 2024, dependência `colored = "3"`
├── Cargo.lock
├── .gitignore            /target (gerado pelo cargo new)
├── src/
│   ├── main.rs           BORDA: argumento, cor, impressão, código de saída
│   ├── lib.rs            declara `pub mod explanation;` e `pub mod tree;`
│   ├── explanation.rs    NÚCLEO puro: nome → explicação. Testes unitários aqui
│   └── tree.rs           BORDA de disco: lê uma pasta
└── tests/
    └── mapa.rs           teste de integração: usa a biblioteca como alguém de fora
```

Interfaces (nomes em inglês, textos para a pessoa em português, como manda a `style-edsu`):

- `explanation::explain(name: &str) -> Option<&'static str>`. Conhece exatamente 7 nomes: `Cargo.toml`, `Cargo.lock`, `src`, `tests`, `target`, `.gitignore`, `.git`. Qualquer outro devolve `None`.
- `tree::Entry { pub name: String, pub is_dir: bool }`.
- `tree::list(dir: &Path) -> io::Result<Vec<Entry>>`. Só o primeiro nível, em ordem alfabética.
- `main() -> ExitCode`. Sem argumento usa `.`. Erro de leitura: mensagem em `stderr` e `ExitCode::FAILURE`. Pasta ganha `/` no fim, azul e negrito. Nome alinhado em 14 colunas, explicação ao lado.

O núcleo (`explanation`) não conhece disco, terminal nem crate de fora. Não há trait nem camada: são duas funções.

### 3. Percurso e conferência (`scripts/`)

`percorrer.py` (Python 3 só com a biblioteca padrão, cerca de 60 linhas):

1. Cria uma pasta temporária nova (`tempfile.mkdtemp(prefix="firstcrate-")`, que respeita `TMPDIR`), fora de qualquer repositório Git.
2. Lê `passos/*.md` em ordem e monta um roteiro de shell com os blocos do contrato.
3. Executa com `sh -ex`, mostrando na tela cada comando e a saída real, com `CARGO_INSTALL_ROOT` e `PATH` apontando para dentro da pasta temporária (o `cargo install` do passo 7 não toca no `~/.cargo/bin` de quem roda), `CARGO_BUILD_JOBS=2` se não estiver definido e `NO_COLOR=1`, para a saída comparada não trazer código de cor.
4. Falha se um comando falhar ou se faltar uma linha de `text saida`, dizendo o passo e a linha.
5. Compara a pasta `mapa` gerada com `gabarito/`, ignorando `.git`, `target` e `Cargo.lock`. Com `--gabarito`, em vez de comparar, regrava `gabarito/`.
6. Imprime três contagens do passo 2 ao 7 (critério 7): comandos, arquivos distintos e colagens de arquivo inteiro. Previsto pelo estado de cada passo: 5 arquivos distintos e 8 colagens.

`conferir.sh` roda, na ordem: o percurso; `cargo fmt --check`, `cargo clippy -- -D warnings` e `cargo test` no gabarito; o binário do gabarito; limites de tamanho; formato dos passos; mapa do site contra gabarito e comandos; ausência de `<script>` e de recurso carregado de outro domínio; links.

- Binário (critério 5): depois de `cargo build`, dentro de `gabarito/`, `target/debug/mapa .` sai com 0 e lista `Cargo.toml`; `target/debug/mapa /nao/existe` sai com 1, com texto em `stderr` e nada em `stdout`. A lista dos 7 itens, com `.git/`, é o `text saida` do passo 7: `gabarito/` não tem `.git/`.
- Mapa: todo arquivo e pasta de `gabarito/` está em um `data-path`, todo subcomando `cargo` dos passos está em um `data-cmd-id`, e todo valor de `data-le` e `data-escreve` existe em `data-cmd-id`. O que o painel de cada comando lista é o que acende no mapa, cada comando tem sua regra no CSS e a página nasce com 1 comando aberto.
- Recurso carregado é `src`, `srcset`, `poster`, `<link href>` e `url()` no CSS: tem que ser caminho local e o arquivo tem que existir. Até T6 gravar `site/midia/`, arquivo de mídia que falta é só aviso; T6 troca o aviso por erro.
- `<a href>` externo pode. Link relativo em `README.md`, `passos/` e `site/` tem que existir. Link para `https://github.com/edsuuu/firstcrate/blob/main/<caminho>` tem que ter `<caminho>` como arquivo local. Nada é buscado na rede.

`pagina.spec.mjs` abre `site/index.html` e `site/design-system.html` no Chromium, no Firefox e no WebKit, a 320, 375, 768, 1024, 1440 e 1920 px, nos dois temas, com e sem movimento reduzido. Em cada caso abre os 10 comandos, os 17 lugares e tudo fechado. Reprova rolagem lateral, texto cortado, partido, sobreposto ou fora da caixa, controle coberto ou fora da tela, alvo menor que 24 px, imagem quebrada, erro no console, contraste abaixo de AA e traço que não liga o comando ao lugar. Cada uma dessas reprovações tem um caso que estraga a página de propósito e exige o aviso. Os arquivos saem do disco, sem servidor. `PRINTS=<pasta>` grava imagens e `SITE_URL=<endereço>` testa a página publicada. No CI roda em um trabalho próprio, no Linux.

A instalação do zero (critério 1) não entra em `conferir.sh`, porque baixa o Rust inteiro. É feita uma vez em T5, em `HOME` temporário e ambiente limpo:

```sh
pasta=$(mktemp -d /private/tmp/firstcrate-XXXXXX) && mkdir "$pasta/home"
env -i HOME="$pasta/home" PATH=/usr/bin:/bin:/usr/sbin:/sbin TERM="$TERM" /bin/zsh
```

Dentro desse shell `~/.cargo` e `~/.rustup` caem na pasta de teste, como o passo 1 descreve, e o instalador escreve o `.zshenv` e o `.profile` de lá. Não se define `CARGO_HOME` nem `RUSTUP_HOME`: com eles o instalador grava o caminho temporário nos arquivos de shell reais, e `. "$HOME/.cargo/env"` carregaria o Cargo de quem testa. Conferido em 22/12/2026 com uma cópia do `rustup` local e `--default-toolchain none`: os arquivos reais ficaram com a mesma soma e `command -v cargo` apontou para a pasta de teste.

### 4. Página (`site/`)

`index.html` + `estilo.css`, sem build e sem JavaScript. Seções: a tampa com o título, uma frase e o botão "Começar pelo passo 1"; o mapa interativo, ainda na primeira dobra; os 7 passos com link (endereços pela tabela de links da seção 1) e o que cada um traz de novo; vídeo e prints; rodapé com licença, repositório e link para os limites conhecidos do README.

O mapa interativo:

- Árvore de 17 lugares: os 14 do projeto (`Cargo.toml`, `Cargo.lock`, `.gitignore`, `.git/`, `src/`, `src/main.rs`, `src/lib.rs`, `src/explanation.rs`, `src/tree.rs`, `tests/`, `tests/mapa.rs`, `target/`, `target/debug/mapa`, `target/release/mapa`) e 3 fora dele (`~/.cargo/bin/`, `~/.cargo/registry/`, `~/.rustup/toolchains/`).
- Lista de 10 comandos, cada um com um id sem espaço: `cargo new` (`new`), `cargo check` (`check`), `cargo build` (`build`), `cargo run` (`run`), `cargo build --release` (`build-release`), `cargo fmt` (`fmt`), `cargo clippy` (`clippy`), `cargo add` (`add`), `cargo test` (`test`), `cargo install --path .` (`install`).
- Cada item é um `<details name="...">` nativo: abre com clique, Enter ou Espaço, e abrir um fecha o outro do mesmo grupo. Dentro: o que é, quem cria (você, Cargo ou rustup), vai para o Git (sim ou não), passo que explica. O painel de dentro tem `id` (`lugar-...`, `cmd-...`): pela regra do HTML que revela o `<details>` do alvo, abrir a página em `#cmd-build` abre o item sozinho. `cargo build` já nasce aberto.
- Cada lugar tem `data-path="..."`, `data-le="build run"` e `data-escreve="new"`: as listas, separadas por espaço, dos ids dos comandos que leem e que escrevem nele. Cada comando tem `data-cmd-id="build"`. O seletor é `~=`, e por isso id não tem espaço: com `build --release`, abrir `cargo build` destacaria também `target/release/mapa`. Duas regras CSS por comando, com `:has()`, acendem os lugares lidos e os escritos quando o comando está aberto. O painel do comando também lista esses lugares, com link, então o traço é reforço, não a única informação.
- O traço é CSS com `anchor-name`: uma caixa sem conteúdo vai da ponta do comando aberto até a linha do lugar, e o fundo dela é a diagonal. Tracejado lê, cheio escreve, os dois juntos lê e escreve. Como a âncora segue o layout, abrir um painel leva o traço junto. A caixa do traço some se o comando e o lugar ficam na mesma altura, por isso a margem de `.caixa` desencontra as duas colunas (pelo menos 6 px com os lugares fechados; entre 44rem e 72rem a margem muda no toque, porque as linhas passam de 32 para 44 px). Cada comando tem o seu nome de animação, porque é a troca de nome que faz o traço ser desenhado de novo. Abaixo de 44rem não há duas colunas: o caminho é desenhado no painel, logo abaixo dos comandos.
- Mídia com nomes fixos em `site/midia/`: do terminal, `percurso.mp4`, `passo-2.png`, `passo-3.png` (capa do vídeo), `passo-6.png` e `passo-7.png`, que também está no README; da página, `mapa-em-uso.mp4`, `mapa-interativo.png` (capa do vídeo e imagem do README), `mapa-lugar.png` e `mapa-celular.png`.

Captura (`scripts/gravar.sh`), sempre de uma janela do produto, nunca da tela:

- Página: `node scripts/filmar.mjs <endereço>` refaz de uma vez os 3 prints, o vídeo e as imagens de `docs/evidencias/design/`, em um Chrome sem janela. Não usa a tela nem pede permissão. O vídeo é gravado com o relógio das animações parado, quadro a quadro a 30 por segundo, para não engasgar em máquina ocupada. `gravar.sh pagina` serve para um print avulso.
- Terminal: o trabalho `midia.yml`, em um macOS do GitHub Actions, abre uma janela de Terminal só para isso e roda `scripts/digitar.py`. Ele lê os passos 2 a 7, digita cada comando em um `zsh` interativo com pasta de usuário temporária, cola os arquivos linha a linha e confere a saída, como o `percorrer.py`. Comando que falha, saída diferente ou caminho com pasta pessoal derruba a gravação. `screencapture -x -o -l <id>` captura só essa janela, sem parar, e o `ffmpeg` monta `percurso.mp4` no ritmo real. No fim de cada passo a tela fica parada e sai um print.
- Para regravar: mude um passo em um PR, ou rode o trabalho "Mídia do terminal" à mão; baixe o artefato `terminal`, olhe os quadros e copie para `site/midia/`. Em um Mac seu, o comando está no começo de `digitar.py` e precisa da permissão de Gravação de Tela.

## Direção visual e tokens

**A primeira caixa.** *Crate* é caixa, e o projeto da pessoa é a caixa que ela monta. Cada arquivo ou pasta do projeto é uma tábua entre dois postes; o que fica em `~` aparece fora da caixa. No `cargo new`, o que ainda não existe é tábua que falta. O título é a tampa, já solta: torta 1,4 grau e com um prego a menos. O símbolo é a mesma caixa, com a tampa aberta e o número 1. Os 7 passos são uma parede de tábuas, cada uma com o que o passo traz de novo.

Creme e ferrugem, com madeira (`site/madeira.svg`, só o veio, em traço translúcido: a cor vem do token e serve aos dois temas). "Quem cria" é marcado por forma, não só por cor: `●` você, `◆` Cargo, `▲` rustup. Sem gradiente decorativo, sem cartão arredondado, sem emoji. Títulos em Stardos Stencil Bold, letra de caixa de carga: OFL 1.1, WOFF2 e licença em `site/fontes/`, do pacote npm `@fontsource/stardos-stencil` 5.3.1. O resto usa fonte do sistema. O nome é sempre `firstcrate`, em minúsculas.

O tema segue o sistema (`prefers-color-scheme`). Contraste claro / escuro:

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--papel` | `#f4efe4` | `#17110d` | fundo |
| `--papel-fundo` | `#e9e1d0` | `#2a2019` | painel aberto; lugar lido fora da caixa |
| `--tinta` | `#1d1b18` | `#f3e9d8` | texto: 14,98 / 15,55 no papel; 13,21 / 13,23 no papel-fundo |
| `--tinta-suave` | `#5a5348` | `#bfb09a` | texto secundário: 6,62 / 8,81; 5,84 / 7,50 no papel-fundo |
| `--ferrugem` | `#a33d12` | `#f08a5d` | link, botão, foco: 5,66 / 7,57; 4,99 / 6,44 no papel-fundo. Título e números dos passos sobre a tábua: 4,07 / 5,42, só em letra grande |
| `--ferrugem-forte` | `#7d2c0b` | `#ffb08c` | hover: 8,19 / 10,55 |
| `--tabua` | `#dccbaa` | `#3b2c20` | tábua que o comando não toca: tinta 10,77 / 11,14 |
| `--tabua-lida` | `#fbf7ee` | `#5d4935` | tábua lida: tinta 16,07 / 7,07 |
| `--destaque` | `#f2d16b` | `#7a4310` | lugar em que o comando escreve: tinta 11,54 / 6,62 |
| `--poste` | `#b8996b` | `#6e5337` | postes e travessas |
| `--vao` / `--vao-texto` | `#33261a` / `#e3d5bd` | `#080504` / `#cbbca5` | vão entre as tábuas e o nome da que falta: 10,13 / 10,91 |
| `--linha` | `#c9bfa9` | `#43362b` | linha decorativa |
| `--borda-forte` | `#8a7f69` | `#8f7d68` | contorno de componente: 3,44 / 4,72 |
| `--terminal-fundo` / `--terminal-texto` / `--terminal-verde` | `#1d1b18` / `#f4efe4` / `#9ad18b` | iguais | bloco de terminal (14,98 e 9,71) |

| Token | Valor | Uso |
|---|---|---|
| `--fonte-texto` | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` | corpo |
| `--fonte-mono` | `ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace` | árvore, comandos |
| `--fonte-titulo` | `"Stardos Stencil", Georgia, serif` | títulos |
| `--tamanho-*` | 14, 16, 18, 24, 36 px; título com 20,5% da largura da tampa (141 px a 1440, 70 px a 375) | escala |
| `--altura-linha` | 1,6 no corpo; 1 em título | |
| `--espaco-*` | 4, 8, 12, 16, 24, 32, 48, 72 px | |
| `--raio` | 2 px; 6 px só no terminal | |
| `--largura` | 80rem na página; 62ch no texto | |
| `--duracao` / `--curva` | 120 ms / `cubic-bezier(.2, 0, 0, 1)` | abrir item, destaque |
| `--duracao-traco` | 480 ms | o traço sai do comando e chega ao lugar; depois "lê" ou "escreve" aparece na tábua |
| `--duracao-tampa` | 700 ms | a tampa se solta quando a página abre |
| foco | contorno de 3 px `--ferrugem`, afastado 2 px; em comando e lugar, 3 px para dentro (no comando aberto, `--destaque` a 5 px). Na tábua que falta, `--vao-texto` | todo item focável. Sobre tábua, tábua lida e destaque: 4,07, 6,07 e 4,36 / 5,42, 3,44 e 3,22 |

Contrastes calculados em 23/12/2026 pela fórmula da WCAG. Com `prefers-reduced-motion: reduce`, as durações viram 0. Os tokens nascem em `site/design-system.html` (skill `front-end-design-system`) e a página usa o mesmo `estilo.css`.

## Decisões

| Decisão | Escolha | Alternativa | Motivo |
|---|---|---|---|
| Formato do tutorial | 7 arquivos Markdown lidos no GitHub | mdBook | mdBook pede build, tema e capítulos: é o caminho para virar livro. Markdown no GitHub não pede nada. |
| Fonte da verdade | Os passos; `gabarito/` é gerado e comparado | Escrever o projeto e copiar trechos para o texto | Cópia à mão diverge. Protótipo provou: 2 passos percorridos em 3,1 s, e uma linha esperada errada foi acusada. |
| Projeto do tutorial | `mapa`: lista uma pasta e explica cada item | Contador de palavras, lista de tarefas, sorteio | Reforça o próprio assunto, cabe em 90 linhas e precisa naturalmente de módulo puro, módulo de disco, crate e os dois tipos de teste. |
| Crate de fora | `colored`, pedida com `cargo add colored@3` | `rand`, `clap`, `owo-colors` | API de uma linha, efeito visível, compila em menos de 1 s. `@3` segura o tutorial se sair a 4.0 e ensina versão. `rand` mudou de API em toda versão recente; `clap` é assunto demais. Licença MPL-2.0: é dependência, não código copiado. |
| "Interativo" | Bloco Confira em todo passo + mapa clicável na página | Verificador no terminal (estilo Rustlings) | O verificador é um segundo produto para manter. O `cargo` já diz se deu certo. |
| Mapa sem JavaScript | `<details name>` + `:has()` | JS puro com painel lateral | Teclado e leitor de tela vêm de graça; a regra do programa é HTML e CSS sem build. Navegador antigo perde só o destaque e o fechar automático. |
| Linguagem do percurso | Python 3, biblioteca padrão | `sh` + `awk`; binário Rust | Ler blocos e comparar saída em `awk` fica frágil; em Rust seria um segundo projeto no repositório. Python já vem no macOS e nos runners. |
| Nomes no código | Inglês (`explain`, `list`, `Entry`), textos em português | Tudo em português | Regra da `style-edsu`, e é o que a pessoa vai encontrar em qualquer crate. |
| Versão do Rust | Não fixar; mínimo 1.85 (edition 2024) | `rust-toolchain.toml` | Iniciante instala a estável do dia (hoje 1.100.1). Fixar versão cria um arquivo a mais para explicar. A imagem do GitHub pode trazer um Rust atrás da estável: o `ci.yml` roda `rustup update stable && rustup default stable` e imprime `rustc --version` antes de `conferir.sh`. |
| Links entre página e passos | Página aponta para o GitHub (`blob/main`); passos e README apontam para o Pages | Link relativo; publicar `passos/` no Pages | O Pages publica só `site/` e não mostra Markdown: relativo dá 404. Só `<a href>` sai do domínio; recurso carregado continua local. |
| Prova do zero | `HOME` temporário com `env -i` | `RUSTUP_HOME` e `CARGO_HOME` temporários | Com as duas variáveis o instalador ainda escreve nos arquivos de shell do `HOME` real, e a prova pode passar usando o Cargo de quem testa. |
| Captura de mídia | Janela própria pelo id (`screencapture -l`) + `ffmpeg`, em um macOS do GitHub Actions; Chrome sem janela para a página | `vhs`; `asciinema` + `agg`; `ffmpeg -f avfoundation` na tela | `vhs` e `agg` desenham um terminal imitado, e o critério 12 pede a janela de verdade. Gravar a tela leva a tela do dono para uma página pública. |
| Tema | Claro e escuro, pelo sistema | Só claro; botão de tema | O padrão de design do programa pede os dois. Botão exigiria JavaScript. |
| Windows | Passo 1 aponta o instalador oficial; CI tenta rodar o percurso no Windows sem bloquear | Prometer suporte | Não há Windows nesta máquina. O que não foi testado fica escrito como não testado. |

## Segurança

- O passo 1 manda rodar o instalador oficial, copiado de rustup.rs (`curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`). Nenhum outro script da internet aparece no tutorial.
- O ligador C do passo 1 vem pelo caminho oficial de cada sistema (`xcode-select --install`, gerenciador de pacotes, Build Tools). Quem instala é quem aprende: nenhuma tarefa do plano instala programa no sistema nem usa `sudo`.
- A prova do zero roda com `HOME` temporário: não toca em `~/.cargo`, `~/.rustup` nem nos arquivos de shell de quem testa.
- `percorrer.py` executa shell que vem do Markdown. No CI: gatilho `pull_request` (nunca `pull_request_target`), `permissions: contents: read`, sem segredo. O deploy do Pages roda só na `main` e é o único job com `pages: write` e `id-token: write`.
- A página não tem JavaScript nem recurso de outro domínio. `Content-Security-Policy` por `<meta>`: `default-src 'none'; style-src 'self'; img-src 'self'; media-src 'self'; font-src 'self'`.
- O programa `mapa` só lê nomes do primeiro nível de uma pasta. Não segue link, não escreve, não abre arquivo. Uma dependência (`colored` 3.x), com `Cargo.lock` no gabarito.
- Limite aceito: `mapa` imprime o nome do arquivo como está. Nome com sequência de escape de terminal aparece cru.

## Falhas previstas

| Falha | O que acontece | Resposta |
|---|---|---|
| `cargo new` dentro de um repositório Git | Não cria `.git` nem `.gitignore` (conferido no protótipo) | Aviso de uma linha no passo 2; o percurso roda em pasta temporária fora de repositório |
| Falta o ligador C (Mac sem as ferramentas da Apple, Linux sem `build-essential`) | O primeiro `cargo run` para em ``error: linking with `cc` failed`` e termina com ``error: could not compile `mapa` ``. No Mac vem junto uma linha `xcrun: error: ...`: na simulação com `DEVELOPER_DIR=/nao/existe`, `missing DEVELOPER_DIR path`; em Mac limpo o esperado é `invalid active developer path` (não reproduzido). No Linux o esperado é ``linker `cc` not found`` (não reproduzido) | Passo 1 confere antes do rustup; o passo 2 cita a mensagem em uma linha e manda voltar ao passo 1 |
| `cargo` não encontrado depois de instalar | `~/.cargo/bin` ainda não está no `PATH` | Passo 1: reabrir o terminal ou `. "$HOME/.cargo/env"` |
| Sem rede no `cargo add` | Comando falha | Passo 5 diz que precisa de internet; o percurso para com o nome do passo |
| Sai `colored` 4.0 | Nada: `@3` mantém a 3.x | O CI acusa se algo mudar |
| O Cargo muda o texto das mensagens | Nada: `text saida` só tem saída do programa e `test result: ok.` | Regra do contrato dos blocos |
| Alguém edita `gabarito/` à mão | `conferir.sh` falha na comparação | `python3 scripts/percorrer.py --gabarito` regrava |
| Navegador sem `:has()`, `<details name>` ou posição por âncora | Itens abrem; sem destaque, sem fechar o anterior ou sem o traço | Aceito; o painel do comando já lista o que ele toca. Não testado em navegador antigo |
| `mapa` em pasta que não existe ou sem permissão | Mensagem em `stderr`, código 1 | Critério 5 |
| Já existe um `mapa` em `~/.cargo/bin` | O Cargo substitui ou recusa, conforme a origem (não testado) | Passo 7 mostra `cargo uninstall mapa` |
| Sem permissão de Gravação de Tela | `screencapture -l` não entrega a janela do terminal | Não se contorna no Mac da pessoa: o trabalho `midia.yml` grava em um macOS do GitHub Actions |
