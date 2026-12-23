#!/bin/sh
# Confere o repositório inteiro. É o que o CI chama.
set -eu
cd "$(dirname "$0")/.."
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
# O binário é procurado em target/.
unset CARGO_TARGET_DIR

fail() {
    echo "$1" >&2
    exit 1
}

python3 scripts/percorrer.py

(
    cd gabarito
    cargo fmt --check
    cargo clippy --locked --all-targets -- -D warnings
    cargo test --locked
    cargo build --locked

    out=$(mktemp) err=$(mktemp)
    trap 'rm -f "$out" "$err"' EXIT
    target/debug/mapa . > "$out" || fail "gabarito: mapa . saiu com código $?, e não 0"
    grep -q '^Cargo\.toml .*manifesto' "$out" || fail "gabarito: mapa . não listou o Cargo.toml com a explicação"
    code=0
    target/debug/mapa /nao/existe > "$out" 2> "$err" || code=$?
    [ "$code" -eq 1 ] || fail "gabarito: mapa /nao/existe saiu com código $code, e não 1"
    [ -s "$err" ] || fail "gabarito: mapa /nao/existe não escreveu o erro em stderr"
    [ ! -s "$out" ] || fail "gabarito: mapa /nao/existe escreveu em stdout"
)

for step in passos/*.md; do
    [ "$(wc -l < "$step")" -le 150 ] || fail "$step: mais de 150 linhas"
done
[ "$(cat passos/*.md | wc -l)" -le 800 ] || fail "passos/: mais de 800 linhas no total"
rust_lines=$(find gabarito -name target -prune -o -name '*.rs' -exec cat {} + | wc -l)
[ "$rust_lines" -le 120 ] || fail "gabarito/: mais de 120 linhas de Rust"

# O que o cargo new cria não pode aparecer no mapa como criado por você.
python3 - <<'PY'
import pathlib, re, subprocess, sys, tempfile

page = pathlib.Path('site/index.html').read_text(encoding='utf-8')
items = re.findall(r'data-path="([^"]+)"(.*?)</details>', page, re.S)
with tempfile.TemporaryDirectory() as folder:
    subprocess.run(['cargo', 'new', '-q', '--vcs', 'git', folder + '/mapa'], check=True)
    born = [(path, block) for path, block in items if pathlib.Path(folder, 'mapa', path).exists()]
wrong = [path for path, block in born if 'criado pelo Cargo' not in block or '●' in block]
if wrong or not born:
    sys.exit('site/index.html: o cargo new cria, mas o mapa não diz isso: ' + ', '.join(wrong))
PY

python3 scripts/conferir.py

echo ok
