#!/bin/sh
# Captura mídia real do tutorial (só macOS): uma janela própria de Terminal ou uma página no Chrome sem janela.
#   sh scripts/gravar.sh janela <saida.mp4> <segundos> <comando>
#   sh scripts/gravar.sh pagina <url> <saida.png> <largura> [altura]
# Nunca captura a tela inteira.
set -eu

chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp=$(mktemp -d /private/tmp/mapa-do-rust-XXXXXX)
terminal=""
trap '[ -z "$terminal" ] || kill "$terminal" 2>/dev/null || true; rm -rf "$tmp"' EXIT
trap 'exit 130' INT TERM

janelas_de() {
    swift -e 'import CoreGraphics
for w in CGWindowListCopyWindowInfo(.optionOnScreenOnly, kCGNullWindowID) as! [[String: Any]]
where w["kCGWindowOwnerPID"] as! Int == '"$1"' && w["kCGWindowLayer"] as! Int == 0 { print(w["kCGWindowNumber"] as! Int) }'
}

janela() {
    saida=$1 segundos=$2 comando=$3
    printf '#!/bin/sh\nprintf "\\033c\\033]0;mapa\\a"\n%s\nsleep %s\n' "$comando" $((segundos + 30)) >"$tmp/mapa.command"
    chmod +x "$tmp/mapa.command"

    # Instância separada do Terminal: toda janela deste pid é nossa, nenhuma é de quem usa o Mac.
    antes=" $(pgrep -x Terminal | tr '\n' ' ') "
    open -n -a Terminal "$tmp/mapa.command" --args -ApplePersistenceIgnoreState YES
    sleep 3
    for pid in $(pgrep -x Terminal); do
        case "$antes" in *" $pid "*) ;; *) terminal="$terminal$pid" ;; esac
    done
    [ -n "$terminal" ] || { echo "gravar.sh: o Terminal novo não abriu" >&2; exit 1; }

    id=$(janelas_de "$terminal")
    [ "$(echo "$id" | grep -c .)" -eq 1 ] || { echo "gravar.sh: esperava 1 janela no Terminal novo, achei: $id" >&2; exit 1; }

    quadro=0
    while [ "$quadro" -lt $((segundos * 2)) ]; do
        arquivo=$(printf '%s/q-%04d.png' "$tmp" "$quadro")
        # Sem permissão de Gravação de Tela isto falha. Não há segundo caminho.
        if ! screencapture -x -o -l "$id" "$arquivo" || [ ! -s "$arquivo" ]; then
            echo "gravar.sh: captura negada em: screencapture -x -o -l $id" >&2
            exit 3
        fi
        quadro=$((quadro + 1))
        sleep 0.5
    done

    # ponytail: o intervalo real é 0,5 s mais o tempo da captura, então o clipe corre um pouco acelerado.
    ffmpeg -loglevel error -y -framerate 2 -i "$tmp/q-%04d.png" \
        -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" -c:v libx264 -pix_fmt yuv420p "$saida"
}

pagina() {
    url=$1 saida=$2 largura=$3 altura=${4:-900}
    alvo=$url janela_largura=$largura
    # O Chrome sem janela não passa de 500 px para baixo (corta a imagem): a página vai em um iframe e o excesso é aparado.
    if [ "$largura" -lt 500 ]; then
        printf '<!doctype html><body style="margin:0"><iframe src="%s" style="display:block;border:0;width:%spx;height:%spx"></iframe>' \
            "$url" "$largura" "$altura" >"$tmp/moldura.html"
        alvo="file://$tmp/moldura.html" janela_largura=500
    fi
    # Sem movimento: senão o print pode sair no meio da animação que abre o item, com o texto apagado.
    "$chrome" --headless --force-prefers-reduced-motion --disable-gpu --hide-scrollbars --user-data-dir="$tmp/perfil" \
        --force-device-scale-factor=1 --window-size="$janela_largura,$altura" --virtual-time-budget=2000 \
        --screenshot="$tmp/pagina.png" "$alvo"
    ffmpeg -loglevel error -y -i "$tmp/pagina.png" -vf "crop=$largura:$altura:0:0" "$saida"
}

case "${1:-}" in
    janela | pagina) "$@" ;;
    *) sed -n '2,5p' "$0" >&2; exit 2 ;;
esac
