#!/bin/sh
# Captura mídia real do tutorial (só macOS): uma janela própria de Terminal ou uma página no Chrome sem janela.
#   sh scripts/gravar.sh janela <saida.mp4> <segundos, no máximo> <comando>
#   sh scripts/gravar.sh pagina <url> <saida.png> <largura> [altura]
# Nunca captura a tela inteira.
set -eu

chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
tmp=$(mktemp -d /private/tmp/firstcrate-XXXXXX)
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
    # Limpa o que o shell escreveu ao abrir (tem o nome da máquina), espera a gravação começar e anota como o comando saiu.
    # Um nome escrito em FOTO vira um print com esse nome, ao lado do vídeo.
    cat >"$tmp/mapa.command" <<FIM
#!/bin/sh
printf '\033c\033]7;\a\033]0;mapa\a\033[8;32;100t'
export FOTO='$tmp/foto'
while [ ! -f '$tmp/gravando' ]; do sleep 0.1; done
$comando
echo \$? >'$tmp/saiu'
sleep 60
FIM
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

    quadro=0 inicio=$(date +%s)
    touch "$tmp/gravando"
    while [ ! -f "$tmp/saiu" ] && [ $(($(date +%s) - inicio)) -lt "$segundos" ]; do
        arquivo=$(printf '%s/q-%04d.png' "$tmp" "$quadro")
        foto=$(cat "$tmp/foto" 2>/dev/null || true)
        # Sem permissão de Gravação de Tela isto falha. Não há segundo caminho.
        if ! screencapture -x -o -l "$id" "$arquivo" || [ ! -s "$arquivo" ]; then
            echo "gravar.sh: captura negada em: screencapture -x -o -l $id" >&2
            exit 3
        fi
        [ -z "$foto" ] || cp "$arquivo" "$(dirname "$saida")/$foto.png"
        quadro=$((quadro + 1))
        sleep 0.1
    done
    if [ "$(cat "$tmp/saiu" 2>/dev/null)" != 0 ]; then
        sleep 1
        screencapture -x -o -l "$id" "$(dirname "$saida")/falha.png"
        echo "gravar.sh: o comando falhou ou passou de $segundos s; a última tela está em falha.png" >&2
        exit 4
    fi

    # Quadros por segundo medidos: o vídeo corre no tempo em que as coisas aconteceram.
    ritmo=$(awk "BEGIN { print $quadro / ($(date +%s) - $inicio) }")
    ffmpeg -loglevel error -y -framerate "$ritmo" -i "$tmp/q-%04d.png" -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" \
        -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart -map_metadata -1 "$saida"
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
