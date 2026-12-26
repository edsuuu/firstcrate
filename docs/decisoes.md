# Decisões

Registro curto. O motivo e a alternativa de cada decisão técnica estão na tabela "Decisões" de `arquitetura.md`.

## 22/12/2026, planejamento

- **Skills procuradas com `find-skills`** (`npx skills find`): "rust tutorial", "technical writing tutorial", "mdbook". Nenhuma skill de tutorial de Rust tem uso relevante (a maior tem 58 instalações). De documentação apareceram `wondelai/skills@technical-documentation` (3,3 mil), `mcollina/skills@documentation` (2,3 mil) e `sammcj/agentic-coding@writing-documentation-with-diataxis` (698). Nenhuma foi instalada: instalar pede confirmação do dono e as que já estão na máquina (`rust-best-practices`, `front-end-design-system`, `clean-code`, `style-edsu`, `ponytail`) cobrem o projeto. Para instalar depois: `npx skills add <fonte>`.
- **Protótipo descartável do projeto `mapa`** (fora do repositório): `cargo new`, 4 arquivos em `src/`, `tests/mapa.rs`, `cargo add colored`. Resultado: 90 linhas, 3 testes passando, `clippy` e `fmt` limpos, `mapa .` lista 7 itens, `mapa /nao/existe` sai com código 1. Rust 1.97.1.
- **Protótipo descartável do percurso**: 2 passos de exemplo executados em 3,1 s; linha esperada errada acusada com o nome do passo. A primeira versão da expressão regular engolia o arquivo inteiro e não executava nada sem avisar. Por isso T1 tem prova negativa obrigatória.
- **`cargo new` dentro de repositório Git** não cria `.git` nem `.gitignore` (conferido). O percurso roda em pasta temporária.
- **Versões conferidas**: Rust estável 1.100.1 (25/11/2026); `colored` 3.1.1 (MPL-2.0, pede Rust 1.80); `actions/checkout` v7.0.1, `configure-pages` v6.0.0, `upload-pages-artifact` v5.0.1, `deploy-pages` v5.0.1; Contributor Covenant 2.1.
- **Não testado**: `<details name>` com `:has()` no navegador; percurso no Windows; instalação do zero; `vhs` (saiu do plano na correção abaixo).
- **Seis tarefas, não nove** (viraram sete na correção abaixo): página, licença, comunidade e CI ficam em uma tarefa só (T4), como pedido.

## 22/12/2026, correção do plano reprovado

A revisão apontou 10 problemas. Todos foram conferidos e procedem: nenhum foi rejeitado. Três entraram com ajuste, explicado no fim.

Conferido por execução, em pasta de `mktemp -d /private/tmp/firstcrate-XXXXXX`, apagada depois:

- **Ponto 1.** `DEVELOPER_DIR=/nao/existe cargo run` em projeto novo parou em ``error: linking with `cc` failed``, com `xcrun: error: missing DEVELOPER_DIR path: /nao/existe` e ``error: could not compile``. `xcode-select -p` aqui devolve `/Library/Developer/CommandLineTools`: este Mac já tem as ferramentas, e a prova do zero não pega a falta delas.
- **Ponto 2.** Cópia do `rustup` local como `rustup-init`, com `-y --default-toolchain none`, em `env -i HOME=<pasta de teste>`: criou `.zshenv` e `.profile` (e `.tcshrc`) com `. "$HOME/.cargo/env"` dentro da pasta de teste. A soma (`shasum`) dos `~/.zshenv` e `~/.profile` reais ficou igual, e no shell limpo `command -v cargo` devolveu `<pasta>/home/.cargo/bin/cargo`.
- **Ponto 3.** `vhs` e `ttyd` não existem aqui; `ffmpeg` existe, com `libx264`. Achado novo: `CGPreflightScreenCaptureAccess()` devolve `false`, ou seja, o aplicativo que roda os agentes não tem permissão de Gravação de Tela. Virou bloqueio do dono no plano.
- **Ponto 6.** `git status` na pasta do projeto: não é repositório Git.

Conferido por leitura dos três documentos: pontos 4, 5, 7, 8, 9 e 10.

| Ponto | Veredito | Onde foi corrigido |
|---|---|---|
| 1. Ligador C fora do tutorial | Aceito | Passo 1 e "Falhas previstas" na arquitetura; critério 1 e "Fora da v1" no objetivo; T1, T5 e T6 no plano |
| 2. Prova do zero isola só `RUSTUP_HOME` e `CARGO_HOME` | Aceito | Critério 1; seção 3 da arquitetura; T5 |
| 3. Os dois caminhos do vídeo são proibidos | Aceito com ajuste | Critério 12; seção 4 da arquitetura; T0 e T6; bloqueios |
| 4. Links entre passos e página sem destino | Aceito | Tabela de links na seção 1 da arquitetura; critérios 8 e 11; T4 e T5 |
| 5. `conferir.sh` cobra mídia que só nasce em T6 | Aceito | Mídia que falta é aviso em T5 e erro em T6 |
| 6. Porta, `vez`, commit e `git init` | Aceito | Regras gerais do plano; T1 e T4 |
| 7. `data-cmd` com espaço no id | Aceito | Ids fixos na seção 4 da arquitetura; critério 10; T4 e T5 |
| 8. "6 arquivos" ambíguo | Aceito com ajuste | Critério 7; item 6 do percurso |
| 9. `sh -e` e critério 5 sem verificação | Aceito com ajuste | Contrato dos blocos e `conferir.sh` na arquitetura; critério 5; T3 e T5 |
| 10. CI não garante a estável do dia | Aceito | Decisão "Versão do Rust"; T4 |

Ajustes em relação ao que a revisão pediu:

- **Ponto 3: a prova de 5 segundos fica em T0, não em T1.** T0 é uma tarefa de QA sem dependência, que roda junto com T1. O risco aparece no começo do mesmo jeito, e T1, que já define o formato de tudo, não ganha captura de janela para cuidar. A página usa um segundo caminho que a revisão não citou: Chrome sem janela, que não usa a tela nem pede permissão.
- **Ponto 8: além de imprimir as colagens, o critério 7 ganhou o limite de 10.** Critério sem limite não se confere com sim ou não. Previsto: 5 arquivos distintos e 8 colagens.
- **Ponto 9: a lista dos 7 itens é conferida no passo 7 do percurso, não no binário do gabarito.** `gabarito/` fica dentro do repositório e não tem `.git/`. Os dois códigos de saída são conferidos no binário do gabarito, como pedido.

Decisões novas que saíram da correção:

- **`NO_COLOR=1` no percurso.** Não foi conferido se a `colored` 3 desliga a cor sozinha quando a saída não é um terminal. Com a variável a comparação de saída não depende disso.
- **`TMPDIR=/private/tmp` ao rodar o percurso neste Mac**, para a pasta temporária dele nascer como `/private/tmp/firstcrate-...`, que é onde os times podem escrever.
- **O `vez` não entra em script do repositório.** É fila deste Mac; o CI e quem contribui rodam `sh scripts/conferir.sh` direto.
- **Sete tarefas.** As seis de antes mais T0.

## 22/12/2026, T0: sonda de captura

macOS 27.2.1, Chrome 159.0.8154.113. HTML de teste, clipe e prints ficaram em `/private/tmp`, fora do repositório.

**Janela do Terminal: captura negada.** Comando, sob a fila de tela:

```sh
sh scripts/gravar.sh janela "$pasta/clipe.mp4" 5 "echo 'sonda de captura do firstcrate'"
```

Saída (código 3):

```text
could not create image from window
gravar.sh: captura negada em: screencapture -x -o -l 11832
```

`CGPreflightScreenCaptureAccess()` segue `false`. Nenhum outro caminho foi tentado e não há clipe. O critério 12 só fecha quando o dono der a permissão de Gravação de Tela ao aplicativo que roda os agentes e rodar o comando acima de novo. Até lá T6 grava só os 2 prints da página.

A janela própria foi aberta e achada pelo id (uma só, na instância nova do Terminal) e a instância foi encerrada no fim; a do dono continuou aberta. Não testado, porque dependem da permissão: o laço de quadros, a montagem do clipe a partir de capturas (o `ffmpeg` com as mesmas opções, alimentado por um PNG, gerou 5 s) e o que aparece na barra de título, que pode trazer o nome do usuário e precisa ser olhado antes de publicar.

**Página no Chrome sem janela: funciona.** `sh scripts/gravar.sh pagina 'http://127.0.0.1:4110/#cmd-build' p.png <largura> 800` deu PNG de 1440 e de 375 px (`sips -g pixelWidth`). O `<details>` **abriu pelo `#id`** nas duas larguras; sem o `#id` ficou fechado.

**Correção do plano:** `--window-size=375` sozinho não serve. O Chrome sem janela desenha a 500 px (`innerWidth=500`) e corta o PNG em 375, então o `sips` passaria com um print errado. Abaixo de 500 px o `gravar.sh` põe a página em um `iframe` da largura pedida e apara o resto. Vale para `mapa-celular.png`.

## 22/12/2026, T1: passos 1 e 2 e percurso

- **`sh -e` com `set -x` só em volta dos comandos do passo**, em vez de `sh -ex` no roteiro inteiro. O efeito é o mesmo e a tela mostra só o que a pessoa digita (`$ cargo run`), sem os comandos internos que gravam arquivo.
- **Bloco com nome errado é erro, não é ignorado.** `text saída`, com acento, ou `sh Manual` param o percurso. Do passo 2 em diante, passo sem bloco `sh` ou sem `text saida` também falha. O protótipo já tinha deixado de executar tudo sem avisar uma vez.
- **Linha esperada vale como trecho da linha vista**, porque `test result: ok.` vem seguido de contagem e tempo. As linhas de comando (`$ ...`) não contam como saída.
- **O percurso falha se passar dos limites do critério 7** (30 comandos, 6 arquivos, 10 colagens). Blocos `sh manual` do passo 2 em diante entram na conta, porque a pessoa também os digita.
- **README e passo 2 já apontam para arquivos que nascem em T2, T3 e T4** (passos 3 a 7, `LICENSE`, `README.en.md`). Até lá esses links estão quebrados.
- **Commits sem linha de coautoria**, como pede a `style-edsu`.

## 22/12/2026, T2: passos 3 e 4

- **O cabeçalho `Mapa de <pasta>` só existe no passo 3.** Do passo 4 em diante o `mapa` imprime só os itens, para pasta vazia não imprimir nada, como pede a revisão do plano, e para o passo 7 esperar as 7 linhas do critério 5.
- **`env::args()` em vez de `args_os()`.** É o que um iniciante lê sem explicação. ponytail: argumento que não é UTF-8 (possível no Linux) para o programa com panic; trocar por `args_os()` e `PathBuf` se isso importar.
- **O passo 3 confere os dois programas com `ls`** e o que cada comando escreve em `target/` foi medido com o Rust 1.97.1: `check` e `clippy` deixam só análise (`.rmeta`), sem programa; `fmt` não cria `target/`.
- **`cargo run -- /nao/existe` fica em `sh manual`**, porque sai com código 1. A mensagem do bloco `text` é a do macOS; no Windows o texto do sistema é outro.

## 22/12/2026, T3: passos 5, 6 e 7

- **A `colored` 3.1.1 desliga a cor sozinha quando a saída não é um terminal** (conferido com `mapa gabarito | cat -v`), e com `CLICOLOR_FORCE=1` o alinhamento em 14 colunas se mantém. O `NO_COLOR=1` do percurso fica como garantia.
- **O passo 5 roda `cat Cargo.toml`** para o percurso conferir a linha `colored = "3"`. No Prompt de Comando do Windows o passo indica `type` (não testado).
- **O teste de integração lista `.`**, porque o `cargo test` roda na pasta do pacote. Os blocos `text saida` do passo 6 trazem `test result: ok. 2 passed` e `1 passed`: a contagem é estável, o tempo fica de fora.
- **`mapa` já instalado de outra cópia do tutorial é substituído sem erro** (conferido com dois pacotes `mapa` em um `CARGO_INSTALL_ROOT` temporário). Um pacote de outro nome com programa `mapa` não foi testado, e o passo 7 não fala dele.
- **O passo 7 roda `mapa mapa` na pasta de cima** para mostrar que o programa funciona fora do projeto, e o `Confira` roda `mapa .` dentro dele.

## 22/12/2026, T4: página, licença, comunidade e CI

- **Mídia comentada no HTML.** A seção com os 6 arquivos de `site/midia/` já está em `index.html`, dentro de um comentário. Solta, ela pediria arquivos que não existem e o console teria erro 404. T6 grava os arquivos, tira as marcas e apaga as figuras que não conseguir gravar.
- **Comandos à esquerda, lugares à direita.** A ordem na tela é a mesma do Tab; em tela estreita os comandos vêm antes e o destaque aparece logo abaixo.
- **`~/.rustup/toolchains/` só acende em quem compila ou formata.** Todo comando roda o `cargo` de lá, mas acender nos 10 não ensinaria nada.
- **`cargo install --path .` não acende o `Cargo.lock`.** Conferido com 1.97.1: com um `Cargo.lock` quebrado a instalação terminou bem. O texto diz que ele só é usado com `--locked`.
- **O que cada comando escreve** foi observado em um projeto descartável: `check` e `clippy` criam `target/` sem executável; `test` cria `target/debug/mapa`; `add` mexe em `Cargo.toml` e `Cargo.lock` sem criar `target/`; `new` e `fmt` não criam `Cargo.lock`.
- **`site/icone.svg`** entrou para o navegador não pedir `/favicon.ico` e receber 404.
- **Contato de conduta e de segurança pelo relato privado do GitHub**, para não haver e-mail em arquivo. O dono precisa ligar o recurso no repositório.
- **Código de conduta escrito em português a partir do Contributor Covenant 2.1**, com a atribuição. Não é cópia conferida palavra por palavra da tradução oficial.
- **`cargo uninstall` não é um 11º comando do mapa.** Aparece só no passo 7, para desfazer a instalação, e é citado no painel do `cargo install`. A conferência do critério 10 (T5) precisa considerar isso.

## 22/12/2026, T5: conferência completa e instalação do zero

- **As verificações de texto ficaram em `scripts/conferir.py`** (biblioteca padrão), chamado pelo `conferir.sh`. O plano previa só estender o `.sh`, mas ler HTML e Markdown em heredoc ficaria ilegível. A página é lida com `html.parser`, então o que está em comentário não conta.
- **O mapa também é conferido pela contagem, 17 lugares e 10 comandos**, porque os 3 lugares de fora do projeto não estão no gabarito e sumiriam sem aviso.
- **Os links dos passos são procurados na última linha.** O passo 2 cita o passo 1 no meio do texto, e isso esconderia um rodapé sem o link.
- **`CARGO_TARGET_DIR` é ignorado.** Com ele definido no shell, o percurso parava no passo 3 (`ls: target/debug/mapa: No such file or directory`).
- **`.DS_Store` é ignorado na comparação com o gabarito.** Um deles em `gabarito/` derrubava o percurso com `UnicodeDecodeError`.
- **Instalação do zero com `zsh -l` e `-y` no rustup.** O `-l` imita o Terminal do macOS; o `-y` é necessário porque o `HOME` de teste difere do diretório do usuário.

## 22/12/2026, T6: QA e mídia

- **Captura de janela negada de novo** (`could not create image from window`, código 3). Ficaram os 2 prints da página, os 4 arquivos do terminal saíram do HTML, e a seção passou a se chamar "O mapa em uso", porque o tutorial rodando não aparece nela.
- **Para refazer a mídia do terminal**, o dono libera a Gravação de Tela e roda `sh scripts/gravar.sh janela`; depois as 3 figuras do terminal voltam ao HTML.
- **`gravar.sh` passou a usar `--force-prefers-reduced-motion` na página.** Sem isso o print a 375 px saía no meio da animação, com o texto do painel apagado.
- **Os prints usam uma janela mais alta que a página e recorte com `ffmpeg`** (1440 x 6000, `crop=1440:1096:0:307`; 375 x 8000, `crop=375:1340:0:437`), por causa do defeito D1 de `validacao.md`.
- **Teclado, foco, contraste e movimento reduzido foram conferidos no Chrome sem janela**, pelo protocolo de depuração, e não no painel de navegador: o painel não emula `prefers-reduced-motion`.
- **Mídia que falta virou erro** tirando a exceção de `site/midia/` do `conferir.py`, onde a checagem mora.

## 22/12/2026, mapa na primeira dobra e traço

- **O mapa subiu e o terminal estático saiu do cabeçalho.** A página nasce com `cargo build` aberto, porque é o comando que mostra leitura e escrita ao mesmo tempo.
- **Traço em CSS, com posição por âncora, sem JavaScript.** SVG fixo quebraria quando um lugar abre e empurra os outros; JavaScript mudaria a regra da página e a CSP. Navegador sem o recurso perde o traço, não a informação.
- **`data-cmd` virou `data-le` e `data-escreve`.** Com uma lista só não dava para desenhar leitura e escrita de forma diferente. `conferir.py` cobra que o painel do comando e o mapa digam a mesma coisa.
- **`src/` e `tests/` contam como escritas no `cargo fmt`**, porque ele regrava os `.rs` de dentro. O `Cargo.lock` conta como escrito em quem compila, com o aviso "só é escrito se faltar".
- **No celular o caminho é desenhado no painel do comando**, logo abaixo das fichas. A árvore completa continua embaixo.
- **IM Fell Double Pica nos títulos**: recriação de tipos do século 17, da época das cartas impressas, e não achei outro projeto do programa que a use. Veio do npm (`@fontsource/im-fell-double-pica` 5.3.1), só o WOFF2 latino. O arquivo de licença do pacote trazia "Google Inc."; a linha de autoria foi trocada pela que está gravada na própria fonte.
- **O repositório público começa em um commit novo**, com a árvore já revisada.

## 22/12/2026, revisão final

- **`~/.cargo/registry/` também é escrito.** Com `CARGO_HOME` vazio, compilar criou `index`, `cache` e `src` ali. Os oito comandos que podem baixar uma crate agora mostram a escrita, e o vídeo e os prints foram refeitos.

## 23/12/2026, nome novo e identidade nova

- **O projeto passou a se chamar `firstcrate`**, sempre em minúsculas, a pedido do dono. Endereços, títulos e pastas temporárias citados nas entradas antigas foram atualizados para o nome novo, inclusive em saídas de terminal registradas antes da troca.
- **O programa do tutorial continua `mapa`**, e "mapa interativo" continua sendo o recurso da página. É o que ele faz: mostra onde fica cada coisa.
- **"A crate", no feminino**, como os passos já escreviam. O passo 5 agora diz que *crate* é caixa.
- **Saíram as curvas de nível, a letra das cartas impressas e o losango.** Entraram a caixa de tábuas, a letra de estêncil e a caixa com o número 1.
- **No `cargo new`, os lugares que ainda não existem viram vãos com a palavra "falta".** Antes ficavam iguais aos outros, e a pessoa podia achar que o comando criava tudo.
- **Tema escuro**, que era a tarefa 6 de `primeiras-tarefas.md`.
- **O traço não era desenhado, aparecia pronto.** De `inset()` para `none` o navegador não calcula o meio do caminho, e entre dois comandos de mesma paridade o nome da animação não mudava. Agora o fim está escrito e há um nome por comando.
- **`scripts/filmar.mjs` refaz toda a mídia da página.** O roteiro anterior do vídeo não estava no repositório. Usa só o Node (22 ou mais novo), o Chrome e o `ffmpeg`.
- **`pages.yml` com envio e publicação em trabalhos separados**, como pede o programa.
- **O foco de comando e lugar é desenhado para dentro**, e não só na tábua que falta, como a revisão sugeriu. Para fora, ele caía também no poste e na tábua vizinha. Uma regra em `summary` resolve todos.
- **A margem de `.caixa` no toque é de 40 px entre 44rem e 72rem.** Com linhas de 44 px, os 24 px do mouse punham o `cargo build` na altura do `Cargo.lock`; com 40, o menor desencontro é 13,4 px.

## 24/12/2026, página testada no Playwright

- **O teste mora em `scripts/`**, onde já estão as outras conferências, e não em uma pasta nova. É a primeira dependência do npm do repositório, só de teste e com versão exata (1.66.1). A página continua sem build e sem JavaScript.
- **`conferir.sh` não chama o Playwright.** Quem só muda um passo não precisa do Node nem de três navegadores. No CI ele é um trabalho separado, só no Linux.
- **Duas exceções na conferência.** Link no meio de uma frase pode ter a altura da linha (exceção da WCAG 2.5.8; só existe um, no design system). Nos 7 passos o link cobre a tábua inteira, então o texto de baixo não conta como coberto.
- **O veio da madeira segue fora da conta do contraste.** É um traço de 1 px, translúcido.
- **Os links dos painéis viraram blocos de 24 px de altura.** Tinham de 16 a 20 px, e no celular ficavam em linhas vizinhas.
- **Espaço de largura zero em `~/.cargo/registry/` e `~/.rustup/toolchains/`.** A 320 px o nome não cabe ao lado de "lê escreve" e quebrava no meio de "registry". Agora quebra depois da barra.
- **A legenda virou "Quem cria: você, Cargo, rustup".** Com uma fonte de sistema mais larga, como no Linux e no Windows, a anterior quebrava em duas linhas a 704 e a 1152 px, empurrava as tábuas para a altura dos comandos e o traço sumia. A nova cabe com folga de 15 px ou mais.
- **`code` não quebra no meio.** `cargo new` e `Hello, world!` saíam em duas linhas. O teste acusa se algum não couber.
- **De 44rem a 60rem o vídeo ocupa a linha inteira** e os dois prints ficam embaixo. Lado a lado, o do celular tinha 113 px de largura.
- **A suíte completa rodou no Mac, um motor por vez.** A regra do programa é deixá-la para o CI, mas o envio ao GitHub não faz parte desta etapa.

## 26/12/2026, vídeo do Terminal gravado no GitHub Actions

- **A gravação saiu do Mac do dono e foi para um macOS do GitHub Actions.** Lá a captura de janela é permitida, e qualquer pessoa repete em uma cópia do repositório pelo trabalho "Mídia do terminal".
- **O roteiro são os próprios passos.** `digitar.py` lê `passos/` com o leitor do `percorrer.py`. Mudou um passo, a gravação muda junto, e o PR grava de novo sozinho.
- **O trabalho não faz commit.** Uma pessoa baixa, olha os quadros e copia para `site/midia/`.
- **O passo 1 fica fora**, como já fica do `percorrer.py`: ele instala o Rust na máquina.
- **Os nomes `percurso.png` e `mapa-final.png`, do plano, não existem.** Cada print tem o nome do passo, que é como o script os grava.
- **O trabalho `page` guarda os prints da página**, para quem revisa ver a tela sem abrir três navegadores.
