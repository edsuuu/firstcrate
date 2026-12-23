# Plano: mapa-do-rust

**Objetivo:** tutorial de 7 passos em que um iniciante cria o projeto `mapa` e aprende onde fica cada pasta, arquivo e comando de um projeto Rust.

**Arquitetura:** os passos em Markdown são a fonte da verdade. `scripts/percorrer.py` executa os passos em uma pasta vazia, confere a saída e compara o resultado com `gabarito/`. A página em `site/` traz o mapa interativo sem JavaScript.

**Stack:** Markdown; Rust estável (edition 2024, mínimo 1.85; conferido com 1.97.1 local, estável do dia 1.100.1); crate `colored` 3.x; Python 3 só com biblioteca padrão para o percurso; `sh` para a conferência; HTML e CSS sem build; GitHub Actions (`actions/checkout@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`); mídia só com o que já está na máquina: `screencapture`, Chrome sem janela e `ffmpeg`.

**Especificação:** `docs/objetivo.md` (critérios 1 a 14) e `docs/arquitetura.md` (contrato dos blocos, links, interfaces, tokens, captura). Quem executa uma tarefa lê os dois.

## Regras que valem para todas as tarefas

- Tutorial SIMPLES. Cada passo no máximo 150 linhas; os 7 somam no máximo 800. Se não couber, corta-se assunto, não se aumenta o limite.
- Todo arquivo de código aparece inteiro no passo, com o caminho depois da linguagem (` ```rust src/main.rs `). Bloco `text saida` só com linha estável. Bloco `sh` sem comando que falha de propósito.
- Código do `mapa` com nomes em inglês e textos em português. Interfaces exatamente como em `docs/arquitetura.md`.
- `gabarito/` nunca é editado à mão: `python3 scripts/percorrer.py --gabarito`.
- Peso. Percurso, `conferir.sh` e todo comando Cargo rodam na fila do Mac: `TMPDIR=/private/tmp CARGO_BUILD_JOBS=2 python3 ../programa/bin/vez pesado 3 <comando>`. O `vez` não entra em script do repositório nem no CI.
- Tela. Tudo que abre janela ou captura roda como `python3 ../programa/bin/vez tela 1 <comando>`. Só a janela do produto, nunca a tela.
- Servidor local: `python3 -m http.server 4110 --bind 127.0.0.1 -d site`, fora do `vez`. Portas só de 4110 a 4119. Cada tarefa encerra só o processo que iniciou.
- Temporários só em pasta nova de `mktemp -d /private/tmp/mapa-do-rust-XXXXXX`. Não usar nem apagar pasta que não criou.
- Git local. Se a pasta ainda não for repositório, `git init -b main`. Cada tarefa termina com commit pequeno só dos próprios arquivos: `git add <arquivos> && git commit -m "..." -- <arquivos>`. Sem push, sem reescrever histórico.
- Sem `sudo`, sem instalar programa no sistema, sem mudar ajuste do macOS, sem contornar permissão. O que depender disso vai para "Bloqueios" e a tarefa segue com o resto.
- Página sem `<script>`, sem recurso carregado de outro domínio, só com os tokens de `docs/arquitetura.md`. `<a href>` para o GitHub pode.
- Sem segredo, dado pessoal ou e-mail em arquivo.
- Só se afirma o que foi executado. O resto vai escrito como não testado.

## O que a revisão deve olhar

1. Quem aprende roda `cargo new` dentro de um repositório Git: não aparecem `.git` nem `.gitignore`. O passo 2 avisa?
2. Terminal aberto antes da instalação não acha `cargo`. O passo 1 resolve em uma linha?
3. Mac sem as ferramentas de linha de comando da Apple: o passo 1 confere antes do rustup, e o passo 2 reconhece a mensagem do `cc`?
4. `mapa` em pasta inexistente ou vazia: erro claro e código 1; pasta vazia não imprime nada e sai com 0.
5. Um passo mostra um arquivo e o seguinte muda só uma parte: o arquivo reaparece inteiro?
6. Links: da página para um passo vão ao GitHub; de um passo para o mapa vão ao Pages.
7. Navegação só por teclado no mapa, a 375 px, com `prefers-reduced-motion`.

## Tarefas

### T0. Sonda de captura: 5 segundos de janela e um print da página

- **Papel / modelo / effort:** qa / sonnet / medium. Pequena, mas decide se o critério 12 tem como ser cumprido.
- **Depende de:** nada. Roda junto com T1, para o risco da mídia aparecer no começo.
- **Arquivos:** `scripts/gravar.sh`, `docs/decisoes.md` (acrescenta o resultado).
- **Resultado:** `gravar.sh` com os dois caminhos da arquitetura. Sob `vez tela 1`, abre uma janela de Terminal própria, captura só ela pelo id (`screencapture -x -o -l <id>`) por 5 segundos e monta um clipe com o `ffmpeg`. Com o Chrome sem janela, tira um print a 1440 px e outro a 375 px de um HTML de teste com um `<details>`, aberto por `#id`. Os arquivos de teste ficam em pasta temporária, fora do repositório. Se a captura de janela for negada, não tenta outro caminho: registra o comando e a mensagem.
- **Prova:** `ffprobe -v error -show_entries format=duration -of csv=p=0 <clipe>` devolve um número maior que 0, ou `docs/decisoes.md` traz o comando e a recusa. `sips -g pixelWidth` nos dois PNG devolve 1440 e 375, e o registro diz se o `<details>` abriu pelo `#id`.

### T1. Fio de ponta a ponta: passos 1 e 2, percurso automático e gabarito

- **Papel / modelo / effort:** dev-back / opus / medium. Define o tom e o formato que todos os outros passos copiam.
- **Depende de:** nada.
- **Arquivos:** `README.md`, `passos/01-instalar.md`, `passos/02-criar.md`, `scripts/percorrer.py`, `scripts/conferir.sh`, `gabarito/` (gerado), `.gitignore`.
- **Resultado:** começa por `git init -b main`, se ainda não houver repositório. Quem abre o README chega ao passo 2 e vê `Hello, world!`. O README já lista os 7 passos pelos nomes de `docs/arquitetura.md`. O passo 1 confere o ligador C antes do rustup (`xcode-select -p` e `xcode-select --install` no Mac, uma linha para Linux, uma para Windows, tudo em `sh manual`); o passo 2 cita em uma linha a mensagem de quem pulou isso. `percorrer.py` cumpre os 6 itens da arquitetura (contrato dos blocos, `sh -ex` com `CARGO_INSTALL_ROOT` temporário e `NO_COLOR=1`, comparação com o gabarito, `--gabarito`, as três contagens). `conferir.sh` roda o percurso, `fmt`, `clippy`, `test` no gabarito e os limites de tamanho.
- **Prova:** `sh scripts/conferir.sh` termina com código 0 e a última linha `ok`. Trocar `Hello, world!` por outra coisa no bloco `text saida` do passo 2 faz falhar com `02-criar.md: não vi a saída esperada`. `grep -c 'xcode-select' passos/01-instalar.md` dá 2 ou mais. `git log --oneline` mostra o commit da tarefa.

### T2. Passos 3 e 4: Cargo no dia a dia e módulos

- **Papel / modelo / effort:** dev-back / sonnet / high. O passo 4 é onde iniciante mais se perde.
- **Depende de:** T1.
- **Arquivos:** `passos/03-cargo.md`, `passos/04-modulos.md`, `gabarito/` (gerado).
- **Resultado:** ao fim do passo 3, `main.rs` lê a pasta do argumento e a pessoa sabe o que cada um dos 6 comandos escreve em `target/`. Ao fim do passo 4 existem `src/lib.rs`, `src/explanation.rs` e `src/tree.rs` com as interfaces da arquitetura, e `cargo run -- .` lista a pasta com explicação. O passo 4 mostra, em uma árvore, que `mod tree;` procura `src/tree.rs`. Se algum passo mostrar `mapa /nao/existe`, é em `sh manual`.
- **Prova:** `sh scripts/conferir.sh` com código 0; `cargo run -q --manifest-path gabarito/Cargo.toml -- gabarito` imprime a linha `Cargo.toml` seguida de `manifesto`.

### T3. Passos 5, 6 e 7: crates, testes e mapa completo

- **Papel / modelo / effort:** dev-back / sonnet / medium.
- **Depende de:** T2.
- **Arquivos:** `passos/05-crates.md`, `passos/06-testes.md`, `passos/07-mapa-completo.md`, `gabarito/` (gerado).
- **Resultado:** passo 5 usa `cargo add colored@3` e mostra o que mudou em `Cargo.toml`, `Cargo.lock` e `~/.cargo/registry`. Passo 6 deixa 2 testes unitários em `explanation.rs` (nome conhecido tem explicação; desconhecido devolve `None`) e 1 de integração em `tests/mapa.rs` (lista a própria pasta e acha `Cargo.toml` e `src`). Passo 7 instala com `cargo install --path .`, roda `mapa .` dentro do projeto com as 7 linhas do critério 5 no `text saida`, roda `mapa` de outra pasta, mostra a árvore final anotada, o que existe além disto em uma linha cada e três links para continuar.
- **Prova:** `sh scripts/conferir.sh` com código 0; `cargo test --manifest-path gabarito/Cargo.toml` mostra `2 passed` e `1 passed`; o percurso imprime no máximo 30 comandos, 6 arquivos distintos e 10 colagens.

### T4. Página em `site/`, licença, arquivos de comunidade e CI

- **Papel / modelo / effort:** dev-front / sonnet / high.
- **Depende de:** T1. Roda em paralelo com T2 e T3: não toca em `passos/`, `gabarito/` nem `scripts/`.
- **Arquivos:** `site/design-system.html`, `site/index.html`, `site/estilo.css`, `site/curvas.svg`, `docs/design/referencias.md`, `LICENSE` (MIT), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1 em português), `SECURITY.md`, `README.en.md`, `docs/primeiras-tarefas.md`, `.github/ISSUE_TEMPLATE/erro-no-passo.yml`, `.github/ISSUE_TEMPLATE/sugestao.yml`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`.
- **Resultado:** página com as seções, o mapa interativo e os tokens da arquitetura, usando a skill `front-end-design-system`. No mapa: 17 lugares com `data-path` e `data-cmd`; 10 comandos com `data-cmd-id` nos ids fixos sem espaço (`new check build run build-release fmt clippy add test install`); `<details name>`; destaque por `:has()`; `id` no painel de cada item. O botão "Começar pelo passo 1" e os 7 passos apontam para `https://github.com/edsuuu/mapa-do-rust/blob/main/passos/NN-nome.md`. O HTML aponta para os 6 arquivos de `site/midia/` pelos nomes fixos. `ci.yml` roda `rustup update stable && rustup default stable`, `rustup component add rustfmt clippy` e `rustc --version` antes de `sh scripts/conferir.sh`, em `ubuntu-latest` e `macos-latest`, e tenta `python scripts/percorrer.py` em `windows-latest` com `continue-on-error`, com `permissions: contents: read`. `pages.yml` publica `site/` só a partir da `main`. `primeiras-tarefas.md` tem 5 tarefas ou mais.
- **Prova:** com `python3 -m http.server 4110 --bind 127.0.0.1 -d site` no ar, abrir os 27 itens só com teclado a 1440 px e 375 px no painel de navegador do agente, sem rolagem horizontal e com o console limpo. `grep -c '<script' site/index.html` dá 0; `grep -o 'data-path=' site/index.html | wc -l` dá 17; `grep -o 'data-cmd-id="[a-z-]*"' site/index.html | sort -u | wc -l` dá 10; `grep -c 'blob/main/passos/' site/index.html` dá 8 ou mais; `grep -c 'rustup update stable' .github/workflows/ci.yml` dá 1 ou mais; `ruby -ryaml -e 'ARGV.each { |file| YAML.load_file(file) }' .github/workflows/*.yml .github/ISSUE_TEMPLATE/*.yml` sai com código 0.

### T5. Conferência completa e instalação do zero

- **Papel / modelo / effort:** tester / sonnet / medium.
- **Depende de:** T3 e T4.
- **Arquivos:** `scripts/conferir.sh` (estende), `docs/validacao.md` (cria).
- **Resultado:** `conferir.sh` passa a conferir, pelas regras da seção 3 da arquitetura: o binário do gabarito com `.` (código 0) e com `/nao/existe` (código 1 e texto em `stderr`) (critério 5); o formato dos passos (critério 8); mapa contra gabarito e comandos, e todo valor de `data-cmd` presente em `data-cmd-id` (critério 10); ausência de `<script>` e de recurso carregado de fora, com `<a href>` externo permitido (critério 11); links relativos e links `blob/main/<caminho>` contra arquivo local. Arquivo de `site/midia/` que falta é só aviso. Cada verificação nova tem sua mutação: quebra-se o alvo, vê-se falhar, desfaz-se. A instalação do zero (critério 1) é feita uma vez, sob `vez pesado 3`, no shell limpo da arquitetura (`env -i HOME="$pasta/home" ...`, sem `CARGO_HOME` nem `RUSTUP_HOME`): passo 1 ao pé da letra (a pergunta do instalador é respondida com `-y`, e isso fica registrado), o percurso dos passos 2 a 7 e, por fim, `cargo install --path gabarito` e `mapa` rodado de outra pasta.
- **Prova:** `sh scripts/conferir.sh` com código 0. `docs/validacao.md` registra, com comando e saída: `command -v cargo` e `command -v mapa` dentro da pasta de teste; a soma (`shasum`) dos `~/.zshenv` e `~/.profile` reais igual antes e depois; a frase de que este Mac já tinha as ferramentas da Apple e de que a falta delas só foi simulada (`DEVELOPER_DIR=/nao/existe cargo run`, com a mensagem); e 7 mutações que falharam como esperado (linha de `text saida` trocada, arquivo do gabarito alterado, lugar removido do mapa, seção `## Confira` apagada, `data-cmd` com id que não existe, `<img src>` de outro domínio, link `blob/main` para arquivo que não existe).

### T6. QA com prints e vídeo reais

- **Papel / modelo / effort:** qa / sonnet / medium.
- **Depende de:** T5 e T0.
- **Arquivos:** `site/midia/percurso.mp4`, `site/midia/percurso.png`, `site/midia/passo-2.png`, `site/midia/mapa-final.png`, `site/midia/mapa-interativo.png`, `site/midia/mapa-celular.png`, `site/index.html` (só para tirar referência a mídia não gravada), `scripts/conferir.sh` (mídia que falta vira erro), `docs/validacao.md` (completa), `README.md` (seção "Limites conhecidos" e um print).
- **Resultado:** o QA segue o tutorial como pessoa nova, em pasta limpa. Grava com `scripts/gravar.sh` sob `vez tela 1`: a janela de Terminal própria com os comandos reais dos passos 2 a 7 (vídeo e prints do terminal) e a página em `http://127.0.0.1:4110/` no Chrome sem janela (mapa com um comando aberto e mapa a 375 px). Confere teclado, foco visível, contraste e `prefers-reduced-motion` no painel de navegador do agente, e os 14 critérios, um por linha, com comando e resultado. "Limites conhecidos" no README diz: a instalação do zero foi feita em um Mac que já tinha as ferramentas da Apple; Windows não testado; Linux só pelo CI, depois do push; os links para o GitHub e para o Pages só respondem depois do push. Se T0 registrou a captura de janela como negada: ficam só os 2 prints da página, as referências aos 4 arquivos do terminal saem do HTML, e o critério 12 entra como não cumprido em `docs/validacao.md` e no README. O que falhar volta para a tarefa dona antes de fechar.
- **Prova:** `ls site/midia` lista os 6 arquivos e `ffprobe -v error -show_entries format=duration -of csv=p=0 site/midia/percurso.mp4` devolve um número maior que 0; sem a permissão, `ls site/midia` lista os 2 prints da página e a linha 12 de `docs/validacao.md` diz "não cumprido". `grep -c '^| [0-9]' docs/validacao.md` dá 14. `sh scripts/conferir.sh` com código 0, e renomear um arquivo de `site/midia/` faz falhar.

## Ordem

```text
T0 ────────────────────────────────┐
T1 ──▶ T2 ──▶ T3 ──┐               ▼
  └──▶ T4 ─────────┴──▶ T5 ──────▶ T6
```

## Riscos

1. Virar livro. Limites numéricos (150 e 800 linhas, 30 comandos, 6 arquivos distintos, 10 colagens) conferidos por script; assunto novo entra em "fora da v1".
2. Tutorial apodrecer com versão nova do Cargo ou da crate. O CI executa os passos; `colored@3`; saída esperada só com linha estável.
3. O passo 1 (instalar) não entra no percurso automático. T5 prova no macOS com `HOME` temporário, em um Mac que já tem as ferramentas da Apple: a falta do ligador C só é simulada. Linux fica com o CI; Windows é limite conhecido.
4. O mapa sem JavaScript depende de `<details name>` e `:has()`, não testados no protótipo. T4 prova no navegador; navegador antigo perde só o destaque.
5. Mídia. A captura de janela precisa da permissão de Gravação de Tela, e em 22/12/2026 `CGPreflightScreenCaptureAccess()` devolveu `false`. Sem ela não há vídeo nem print do terminal, e o critério 12 não é cumprido. T0 confirma no começo; não se contorna.
6. Chrome sem janela a 375 px e `#id` abrindo `<details>` não foram testados. T0 prova; se não der, o print sai com o mapa fechado ou não sai, e fica registrado.
7. O percurso no Windows pelo `sh` do Git não foi provado. Por isso o job não bloqueia.
8. Rust local é 1.97.1 e a estável é 1.100.1. O tutorial não fixa versão; o `ci.yml` atualiza para a estável antes de conferir. Sem prova até o push.
9. Os links da página para os passos e dos passos para o mapa só respondem depois do push e do Pages ligado. Até lá, `conferir.sh` só garante que o arquivo de destino existe.

## Fora da v1

Ensinar a linguagem (ownership, traits, lifetimes, async); workspaces, `build.rs`, `examples/`, `benches/`, features, publicar no crates.io; editor e depurador; verificador no terminal estilo Rustlings; subpastas no programa `mapa`; tutorial inteiro em inglês; tema escuro, busca e playground; instalação testada à mão no Windows, no Linux e em um Mac sem as ferramentas da Apple.

## Bloqueios (só o dono resolve)

- Push para `edsuuu/mapa-do-rust` e ligar o GitHub Pages. Sem isso, o CI (Linux, macOS, Windows), a página publicada e os links entre página e passos não têm prova; este plano não faz push.
- Permissão de Gravação de Tela do macOS para o aplicativo que roda os agentes (Ajustes do Sistema, Privacidade e Segurança). Hoje está negada. Sem ela T6 entrega só os prints da página, sem vídeo, e o critério 12 fica como não cumprido. Depois de liberar, basta rodar `scripts/gravar.sh` de novo.
