# Como contribuir

Obrigado por ajudar. O objetivo do projeto é ser curto: quem nunca criou um projeto Rust termina os 7 passos em uma sentada.

## Onde mexer

- `passos/` é a fonte da verdade do tutorial.
- `gabarito/` é gerado a partir dos passos. Não edite à mão.
- `site/` é a página: HTML e CSS, sem build e sem JavaScript.

## Antes de abrir um PR

Você precisa do Rust estável e do Python 3.

```sh
sh scripts/conferir.sh
```

Se você mudou um passo e o resultado novo está certo, gere o gabarito de novo com `python3 scripts/percorrer.py --gabarito`.

Para ver a página:

```sh
python3 -m http.server 4110 --bind 127.0.0.1 -d site
```

Abra `http://127.0.0.1:4110/` e confira com o teclado, em tela larga e estreita.

Se você mudou `site/`, rode também o teste da página. Ele precisa do Node 22 ou mais novo e abre Chromium, Firefox e WebKit, sem janela:

```sh
cd scripts
npm ci
npx playwright install chromium firefox webkit
npx playwright test
```

Se você mudou um passo, o PR filma os passos 2 a 7 de novo em uma janela de Terminal, no trabalho "Mídia do terminal". Baixe o artefato `terminal`, olhe o vídeo e copie para `site/midia/` o que mudou.

## Regras

- Texto em português do Brasil. Nomes no código em inglês.
- Cada passo tem no máximo 150 linhas; os 7 somam no máximo 800. Se não couber, corte assunto.
- Não afirme que algo funciona em um sistema em que você não testou.
- Um assunto por PR.

As decisões já tomadas estão em [docs/decisoes.md](docs/decisoes.md), e há ideias para começar em [docs/primeiras-tarefas.md](docs/primeiras-tarefas.md).

Ao participar, você concorda com o [código de conduta](CODE_OF_CONDUCT.md). Contribuições entram sob a licença [MIT](LICENSE).
