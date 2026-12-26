#!/usr/bin/env python3
"""Segue os passos 2 a 7 em um zsh interativo, tecla por tecla, no terminal em que for chamado.

Uso: python3 scripts/digitar.py
Os comandos e os arquivos saem de passos/, rodam de verdade e a saída é conferida.
A pasta de usuário é temporária: nada muda no seu Rust. Precisa do Rust instalado (passo 1).
Para filmar: sh scripts/gravar.sh janela percurso.mp4 600 "python3 '$PWD/scripts/digitar.py'"
"""
import fcntl
import os
import pty
import re
import select
import sys
import tempfile
import termios
import time
from pathlib import Path

from percorrer import ROOT, check_outputs, read_blocks

# O título da janela, que vem antes de cada prompt, avisa que o comando acabou.
PROMPT = re.compile(rb"\x1b\]0;mapa\x07(?:\[(\d+)\] )?\S+ % ")
ZSHRC = r"""PROMPT=$'%{\e]0;mapa\a%}%(?..[%?] )%1~ %% '
setopt INTERACTIVE_COMMENTS
unsetopt PROMPT_SP
"""
# O `cargo test` escreve também `ESC ( B`, que nem todo filtro de cor conhece.
ESCAPES = re.compile(r"\x1b\(B|\x1b\[[0-9;?]*[A-Za-z]|\x1b\][^\x07]*\x07")
TIMEOUT = 300


def main() -> None:
    steps = {path.name: read_blocks(path) for path in sorted((ROOT / "passos").glob("*.md"))[1:]}
    outputs = {}
    # Caminho curto e sem nome de usuário, porque o Cargo escreve a pasta do projeto na tela.
    with tempfile.TemporaryDirectory(prefix="firstcrate-", dir="/tmp") as folder:
        shell = open_shell(Path(folder).resolve() / "casa")
        wait_prompt(shell)
        for name, blocks in steps.items():
            title = (ROOT / "passos" / name).read_text(encoding="utf-8").splitlines()[0]
            shown = type_line(shell, title)
            for kind, target, text in blocks:
                if kind == "command":
                    shown += "".join(type_line(shell, line) for line in text.splitlines())
                elif kind == "file":
                    shown += type_file(shell, target, text)
            outputs[name] = ESCAPES.sub("", shown).splitlines()
            photograph(shell, f"passo-{int(name[:2])}")

    check_outputs(steps, outputs)
    leaked = [line for lines in outputs.values() for line in lines if re.search(r"/Users/|/home/", line)]
    if leaked:
        sys.exit("apareceu uma pasta pessoal:\n" + "\n".join(leaked))


def open_shell(home: Path) -> int:
    projects = home / "projetos"
    projects.mkdir(parents=True)
    (home / ".zshrc").write_text(ZSHRC)
    user = Path.home()
    environment = {
        "HOME": str(home),
        "RUSTUP_HOME": os.environ.get("RUSTUP_HOME", str(user / ".rustup")),
        "PATH": f"{home}/.cargo/bin:{user}/.cargo/bin:{os.environ['PATH']}",
        "TERM": os.environ["TERM"],
        "LANG": "en_US.UTF-8",
    }
    size = fcntl.ioctl(sys.stdout, termios.TIOCGWINSZ, bytes(8))
    pid, shell = pty.fork()
    if pid == 0:
        fcntl.ioctl(0, termios.TIOCSWINSZ, size)
        os.chdir(projects)
        os.execvpe("zsh", ["zsh", "-i"], environment)
    return shell


def type_line(shell: int, line: str) -> str:
    type_keys(shell, line)
    os.write(shell, b"\n")
    shown = wait_prompt(shell)
    relay(shell, 1)
    return shown


def type_file(shell: int, target: str, text: str) -> str:
    """Cola o arquivo pelo terminal, linha a linha, e fecha com Ctrl+D."""
    shown = ""
    folder = os.path.dirname(target)
    if folder != "src":
        shown += type_line(shell, f"mkdir {folder}")
    type_keys(shell, f"cat > {target}")
    for line in ["", *text.splitlines()]:
        os.write(shell, f"{line}\n".encode())
        relay(shell, 0.08)
    os.write(shell, b"\x04")
    shown += wait_prompt(shell)
    relay(shell, 1)
    return shown


def type_keys(shell: int, text: str) -> None:
    for key in text:
        os.write(shell, key.encode())
        relay(shell, 0.05)
    relay(shell, 0.3)


def wait_prompt(shell: int) -> str:
    """Espera o comando acabar e devolve o que ele escreveu. Comando que falha para tudo."""
    seen, limit = b"", time.monotonic() + TIMEOUT
    while not (prompt := PROMPT.search(seen)):
        if time.monotonic() > limit:
            sys.exit(f"o prompt não voltou em {TIMEOUT} s")
        seen += relay(shell, 0.1)
    if prompt[1]:
        sys.exit(f"\no comando falhou com o código {prompt[1].decode()}")
    return seen.decode(errors="replace")


def relay(shell: int, seconds: float) -> bytes:
    """Mostra na tela, durante esse tempo, o que o shell escreve."""
    seen, end = b"", time.monotonic() + seconds
    while (left := end - time.monotonic()) > 0:
        if select.select([shell], [], [], left)[0]:
            data = os.read(shell, 65536)
            sys.stdout.buffer.write(data)
            sys.stdout.buffer.flush()
            seen += data
    return seen


def photograph(shell: int, name: str) -> None:
    """Segura a tela parada enquanto gravar.sh tira o print."""
    mark = os.environ.get("FOTO")
    if mark:
        Path(mark).write_text(name)
    relay(shell, 3)
    if mark:
        Path(mark).unlink()


main()
