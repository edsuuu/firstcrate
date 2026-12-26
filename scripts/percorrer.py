#!/usr/bin/env python3
"""Segue os passos do tutorial em uma pasta vazia e compara o resultado com gabarito/.

Uso: python3 scripts/percorrer.py [--gabarito]
Com --gabarito, regrava gabarito/ em vez de comparar.
"""
import difflib
import os
import shlex
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANSWER = ROOT / "gabarito"
IGNORED = {".git", "target", "Cargo.lock", ".DS_Store"}
STEP_MARK = "== "
TRACE_MARK = "$ "
MAX_COMMANDS, MAX_FILES, MAX_PASTES = 30, 6, 10


def main() -> None:
    if sys.argv[1:] not in ([], ["--gabarito"]):
        sys.exit(__doc__)
    # No Windows a saída pode não ser UTF-8.
    sys.stdout.reconfigure(encoding="utf-8")

    steps = {path.name: read_blocks(path) for path in sorted((ROOT / "passos").glob("*.md"))}
    if not steps:
        sys.exit("passos/: nenhum passo encontrado")

    with tempfile.TemporaryDirectory(prefix="firstcrate-") as folder:
        outputs = run(steps, Path(folder))
        check_outputs(steps, outputs)
        project = Path(folder) / "percurso" / "mapa"
        if sys.argv[1:]:
            save_answer(project)
        else:
            compare(project)
    count(steps)


def read_blocks(path: Path) -> list:
    """Devolve (tipo, caminho, texto) de cada bloco que o percurso usa."""
    blocks, info, lines = [], None, []
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if info is None:
            if line.startswith("```"):
                info, lines = line[3:].split(), []
            continue
        if line != "```":
            lines.append(line)
            continue
        text = "".join(f"{content}\n" for content in lines)
        if info == ["sh"]:
            blocks.append(("command", None, text))
        elif info == ["sh", "manual"]:
            blocks.append(("manual", None, text))
        elif info == ["text", "saida"]:
            blocks.append(("output", None, text))
        elif len(info) == 2 and info[0] not in ("sh", "text"):
            blocks.append(("file", info[1], text))
        elif len(info) > 1:
            sys.exit(f"{path.name}: bloco desconhecido antes da linha {number}: {' '.join(info)}")
        info = None
    if info is not None:
        sys.exit(f"{path.name}: bloco de código sem fim")

    # Sem isto, um bloco com nome errado deixaria o passo sem conferência e sem aviso.
    kinds = {kind for kind, _, _ in blocks}
    if not path.name.startswith("01-") and not {"command", "output"} <= kinds:
        sys.exit(f"{path.name}: falta bloco `sh` ou `text saida`")
    return blocks


def build_script(steps: dict) -> str:
    script = [f"PS4='{TRACE_MARK}'"]
    for name, blocks in steps.items():
        script.append(f"echo '{STEP_MARK}{name}'")
        for kind, target, text in blocks:
            if kind == "command":
                script.append(f"set -x\n{text}{{ set +x; }} 2>/dev/null")
            elif kind == "file":
                file = shlex.quote(target)
                script.append(f"echo '{TRACE_MARK}cat >' {file}")
                script.append(f'mkdir -p "$(dirname {file})"\ncat > {file} <<\'FIM_DO_ARQUIVO\'\n{text}FIM_DO_ARQUIVO')
    return "\n".join(script) + "\n"


def run(steps: dict, folder: Path) -> dict:
    """Roda todos os passos em uma sessão só e devolve as linhas que cada um imprimiu."""
    work = folder / "percurso"
    work.mkdir()
    (folder / "roteiro.sh").write_bytes(build_script(steps).encode())
    installed = folder / "instalado"
    environment = {
        "CARGO_BUILD_JOBS": "2",
        **os.environ,
        "CARGO_INSTALL_ROOT": str(installed),
        "PATH": f"{installed / 'bin'}{os.pathsep}{os.environ['PATH']}",
        "NO_COLOR": "1",
    }
    # Os passos mostram target/ dentro do projeto.
    environment.pop("CARGO_TARGET_DIR", None)
    process = subprocess.Popen(
        ["sh", "-e", "../roteiro.sh"], cwd=work, env=environment, encoding="utf-8", errors="replace",
        stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
    )
    outputs = {name: [] for name in steps}
    step = command = ""
    for line in process.stdout:
        print(line, end="", flush=True)
        line = line.rstrip()
        if line.startswith(STEP_MARK) and line[len(STEP_MARK):] in steps:
            step = line[len(STEP_MARK):]
        elif line.startswith(TRACE_MARK):
            command = line[len(TRACE_MARK):]
        else:
            outputs[step].append(line)
    if process.wait() != 0:
        sys.exit(f"{step}: o comando falhou: {command}")
    return outputs


def check_outputs(steps: dict, outputs: dict) -> None:
    for name, blocks in steps.items():
        for kind, _, text in blocks:
            if kind != "output":
                continue
            for expected in filter(None, map(str.strip, text.splitlines())):
                if not any(expected in line for line in outputs[name]):
                    sys.exit(f"{name}: não vi a saída esperada: {expected}")


def save_answer(project: Path) -> None:
    if not project.is_dir():
        sys.exit("os passos não criaram a pasta mapa")
    shutil.rmtree(ANSWER, ignore_errors=True)
    shutil.copytree(project, ANSWER, ignore=shutil.ignore_patterns(".git", "target"))
    print("gabarito/ regravado")


def compare(project: Path) -> None:
    generated, answer = read_tree(project), read_tree(ANSWER)
    different = [name for name in sorted({*generated, *answer}) if generated.get(name) != answer.get(name)]
    for name in different:
        print(f"diferente: {name}")
        print("\n".join(difflib.unified_diff(
            answer.get(name, "").splitlines(), generated.get(name, "").splitlines(), "gabarito", "passos", lineterm="",
        )))
    if different:
        sys.exit("gabarito/ não é o que os passos geram. Se o passo está certo: python3 scripts/percorrer.py --gabarito")


def read_tree(root: Path) -> dict:
    files = {}
    for path in root.rglob("*"):
        relative = path.relative_to(root)
        if path.is_file() and IGNORED.isdisjoint(relative.parts):
            files[relative.as_posix()] = path.read_text(encoding="utf-8")
    return files


def count(steps: dict) -> None:
    """Conta o que a pessoa digita e cola do passo 2 ao 7."""
    blocks = [block for name, found in steps.items() if not name.startswith("01-") for block in found]
    commands = [line for kind, _, text in blocks if kind in ("command", "manual")
                for line in text.splitlines() if line.strip() and not line.startswith("#")]
    pastes = [target for kind, target, _ in blocks if kind == "file"]
    totals = [
        ("comandos", len(commands), MAX_COMMANDS),
        ("arquivos distintos", len(set(pastes)), MAX_FILES),
        ("colagens de arquivo", len(pastes), MAX_PASTES),
    ]
    for label, total, limit in totals:
        print(f"{label}: {total} (máximo {limit})")
    if any(total > limit for _, total, limit in totals):
        sys.exit("passos/: passou do limite do que se digita ou cola")


if __name__ == "__main__":
    main()
