# firstcrate

*Crate* é caixa em inglês, e é como o Rust chama cada programa ou biblioteca. Aqui você monta a sua primeira e fica sabendo onde fica cada coisa: pastas, arquivos e comandos. São 7 passos curtos, com o mesmo projeto do começo ao fim.

[Short version in English](README.en.md) · [Mapa interativo](https://edsuuu.github.io/firstcrate/)

## Para quem é

Para quem sabe abrir um terminal e editar um arquivo, mas nunca criou um projeto Rust. Não é um curso da linguagem: aqui você aprende a se achar dentro de um projeto.

No final você tem um programa seu instalado, o `mapa`, que lista uma pasta de projeto Rust e explica cada item.

![Página do firstcrate: o comando cargo build aberto e linhas até as tábuas da caixa, que são os arquivos que ele lê e escreve](site/midia/mapa-interativo.png)

![Janela de Terminal no fim do passo 7: o mapa instalado lista os itens do projeto e explica cada um](site/midia/passo-7.png)

[Vídeo dos passos 2 a 7 no Terminal](site/midia/percurso.mp4), 2 minutos e 8 segundos, sem som.

## Os passos

Comece pelo [passo 1](passos/01-instalar.md) e siga na ordem.

1. [Instalar o Rust](passos/01-instalar.md)
2. [Criar o projeto](passos/02-criar.md)
3. [Usar o Cargo no dia a dia](passos/03-cargo.md)
4. [Dividir o código em módulos](passos/04-modulos.md)
5. [Usar uma crate de fora](passos/05-crates.md)
6. [Escrever testes](passos/06-testes.md)
7. [O mapa completo](passos/07-mapa-completo.md)

Cada passo diz o que fazer, o que mudou no projeto e como conferir. Digite os comandos no terminal. Quando aparecer um arquivo inteiro, substitua o seu por ele.

O projeto pronto está em [`gabarito/`](gabarito/), para comparar se algo não bater.

## Limites conhecidos

- No vídeo do Terminal quem digita é um script, e os arquivos são colados linha a linha. Os comandos e as saídas são de verdade. O passo 1, que instala o Rust, não aparece.
- A página é testada no Chromium, no Firefox e no WebKit, o motor do Safari, mas não em um celular de verdade. Em navegador sem posição por âncora em CSS o traço não aparece, mas o painel do comando lista os mesmos lugares.
- A instalação do zero foi feita em um Mac que já tinha as ferramentas de linha de comando da Apple. A falta delas só foi simulada.
- A pergunta interativa do instalador ("tecle Enter") foi testada com um `HOME` temporário, não com o verdadeiro.
- Linux e Windows foram testados só pelo CI, sem uma pessoa seguindo os passos.
- O passo 1 não entra na conferência automática, porque instala o Rust na máquina.

## Para contribuir

Os passos são a fonte da verdade. Um script digita tudo o que está neles em uma pasta vazia, confere a saída e compara o resultado com `gabarito/`. Você precisa do Rust e do Python 3:

```sh
sh scripts/conferir.sh
```

Não edite `gabarito/` à mão. Mude o passo e gere de novo:

```sh
python3 scripts/percorrer.py --gabarito
```

Licença [MIT](LICENSE).
