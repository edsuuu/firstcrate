#!/usr/bin/env python3
"""Confere o texto do repositório: formato dos passos, mapa, recursos da página e links.

Uso: python3 scripts/conferir.py
Nada é buscado na rede.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
BLOB = "https://github.com/edsuuu/mapa-do-rust/blob/main/"
MAP_URL = "https://edsuuu.github.io/mapa-do-rust/"
SECTIONS = ["## Faça", "## O que mudou", "## Confira"]
STEPS, PLACES, COMMANDS = 7, 17, 10

errors = []


def main() -> None:
    # No Windows a saída pode não ser UTF-8.
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")

    steps = sorted((ROOT / "passos").glob("*.md"))
    pages = {path: parse(path) for path in sorted([*SITE.glob("*.html"), *SITE.glob("*.svg")])}

    check_steps(steps)
    check_map(steps, pages[SITE / "index.html"])
    check_routes(pages[SITE / "index.html"])
    check_resources(pages)
    check_links(steps, pages)

    if errors:
        sys.exit("\n".join(errors))


def check_steps(steps: list) -> None:
    if len(steps) != STEPS:
        errors.append(f"passos/: são {len(steps)} passos, e não {STEPS}")

    for index, step in enumerate(steps):
        text = step.read_text(encoding="utf-8")
        headings = [line for line in without_code(text).splitlines() if line in SECTIONS]
        if headings != SECTIONS:
            errors.append(f"{step.name}: faltam as seções {', '.join(SECTIONS)}, nesta ordem")

        # A navegação é a última linha: um link no meio do texto não conta.
        footer = text.rstrip().splitlines()[-1]
        targets = [MAP_URL]
        if index > 0:
            targets.append(steps[index - 1].name)
        if index < len(steps) - 1:
            targets.append(steps[index + 1].name)
        for target in targets:
            if f"]({target})" not in footer:
                errors.append(f"{step.name}: falta no rodapé o link para {target}")


def check_map(steps: list, page: "Page") -> None:
    places = [attributes["data-path"] for _, attributes in page.tags if "data-path" in attributes]
    commands = [attributes["data-cmd-id"] for _, attributes in page.tags if "data-cmd-id" in attributes]
    if len(set(places)) != PLACES or len(set(commands)) != COMMANDS:
        errors.append(f"site/index.html: o mapa tem {len(set(places))} lugares e {len(set(commands))} comandos, "
                      f"e não {PLACES} e {COMMANDS}")

    answer = ROOT / "gabarito"
    for path in sorted(answer.rglob("*")):
        relative = path.relative_to(answer)
        # O que está dentro de target/ muda a cada compilação; a pasta em si está no mapa.
        if path.name == ".DS_Store" or relative.parts[0] == "target" and len(relative.parts) > 1:
            continue
        place = relative.as_posix() + ("/" if path.is_dir() else "")
        if place not in places:
            errors.append(f"site/index.html: está no gabarito e não está no mapa: {place}")

    for _, attributes in page.tags:
        for command in (attributes.get("data-le", "") + " " + attributes.get("data-escreve", "")).split():
            if command not in commands:
                errors.append(f"site/index.html: {attributes.get('data-path')} "
                              f"cita um comando que não existe: {command}")

    for step in steps:
        for block in re.findall(r"^```sh(?: manual)?\n(.*?)^```$", step.read_text(encoding="utf-8"), re.M | re.S):
            for words in map(str.split, block.splitlines()):
                # `uninstall` só desfaz o passo 7 e não é um comando do mapa (docs/decisoes.md).
                if words[:1] != ["cargo"] or words[1].startswith("-") or words[1] == "uninstall":
                    continue
                command = words[1] + ("-release" if "--release" in words else "")
                if command not in commands:
                    errors.append(f"site/index.html: {step.name} usa um comando que não está no mapa: {command}")


def check_routes(page: "Page") -> None:
    """O que o painel do comando lista tem que ser o que o mapa acende e liga com o traço."""
    commands, lit, listed, place_ids, opened = [], {}, {}, {}, []
    command = path = relation = ""
    for tag, attributes in page.tags:
        if "data-cmd-id" in attributes:
            command, path = attributes["data-cmd-id"], ""
            commands.append(command)
            opened += [command] if "open" in attributes else []
        if "data-path" in attributes:
            command, path = "", attributes["data-path"]
            for name in ("le", "escreve"):
                for toucher in attributes.get(f"data-{name}", "").split():
                    lit.setdefault((toucher, name), set()).add(path)
        if path and attributes.get("id", "").startswith("lugar-"):
            place_ids["#" + attributes["id"]] = path
        if command and attributes.get("class") in ("le", "escreve"):
            relation = attributes["class"]
        if command and tag == "a" and attributes.get("href", "").startswith("#lugar-"):
            listed.setdefault((command, relation), set()).add(attributes["href"])

    for command in commands:
        if (command, "escreve") not in lit:
            errors.append(f"site/index.html: {command} não acende nenhum lugar em escreve")

    css = (SITE / "estilo.css").read_text(encoding="utf-8")
    for key in sorted(lit.keys() | listed.keys()):
        command, relation = key
        places = {place_ids.get(target, target) for target in listed.get(key, set())}
        for place in sorted(places - lit.get(key, set())):
            errors.append(f"site/index.html: {command} lista {place} em {relation}, e o mapa não acende")
        for place in sorted(lit.get(key, set())):
            # Listar a pasta vale pelo que está dentro dela, e listar o arquivo vale pela pasta.
            if not any(place.startswith(other) or other.startswith(place) for other in places):
                errors.append(f"site/index.html: {command} acende {place} em {relation}, e o painel não lista")
        if f'[data-{relation}~="{command}"]' not in css:
            errors.append(f"site/estilo.css: falta o traço de {command} em {relation}")
    if len(opened) != 1:
        errors.append(f"site/index.html: a página tem que nascer com 1 comando aberto, e tem {len(opened)}")


def check_resources(pages: dict) -> None:
    """Tudo o que o navegador carrega sozinho tem que ser um arquivo de site/."""
    for path, page in pages.items():
        for tag, attributes in page.tags:
            if tag == "script":
                errors.append(f"{path.name}: a página não pode ter <script>")
            for name, value in attributes.items():
                # `href` só carrega algo fora de <a>: <link>, <image> e <use> do SVG.
                if name in ("src", "poster", "data") or name.endswith("href") and tag not in ("a", "area"):
                    check_resource(path, value)
                if name == "srcset":
                    for candidate in value.split(","):
                        check_resource(path, candidate.split()[0] if candidate.split() else "")
        for url in css_urls(page.css):
            check_resource(path, url)

    for path in sorted(SITE.glob("*.css")):
        for url in css_urls(path.read_text(encoding="utf-8")):
            check_resource(path, url)


def check_resource(origin: Path, url: str) -> None:
    if url.startswith("#"):
        return
    if re.match(r"[a-z][a-z0-9+.-]*:|//", url, re.I):
        errors.append(f"{origin.name}: recurso de outro domínio: {url}")
        return

    target = (origin.parent / re.split(r"[?#]", url)[0]).resolve()
    # O Pages publica só site/: um arquivo fora dela não existe no ar.
    if SITE in target.parents and target.is_file():
        return
    errors.append(f"{origin.name}: recurso que não existe em site/: {url}")


def check_links(steps: list, pages: dict) -> None:
    links = []
    for path in [*sorted(ROOT.glob("*.md")), *steps]:
        text = without_code(path.read_text(encoding="utf-8"))
        links += [(path, url) for url in re.findall(r"\]\(([^)\s]+)|<(https?://[^>\s]+)>", text) for url in url if url]
    for path, page in pages.items():
        links += [(path, attributes["href"]) for tag, attributes in page.tags if tag == "a" and "href" in attributes]

    for origin, url in links:
        name = origin.relative_to(ROOT).as_posix()
        if url.startswith(BLOB):
            target = ROOT / re.split(r"[?#]", url[len(BLOB):])[0]
        elif url.startswith("#") or re.match(r"[a-z][a-z0-9+.-]*:|//", url, re.I):
            continue
        else:
            target = origin.parent / re.split(r"[?#]", url)[0]
            if origin.parent == SITE and SITE not in [target.resolve(), *target.resolve().parents]:
                errors.append(f"{name}: link relativo para fora de site/, que o Pages não publica: {url}")
                continue
        # `gabarito/` é uma pasta; um link blob/main tem que ser um arquivo.
        # ponytail: no macOS o nome com maiúscula trocada passa aqui; quem acusa é o CI no Linux.
        if not (target.is_file() if url.startswith(BLOB) else target.exists()):
            errors.append(f"{name}: link para arquivo que não existe: {url}")


class Page(HTMLParser):
    """Guarda as tags com seus atributos e o CSS escrito na própria página. Comentários ficam de fora."""

    def __init__(self) -> None:
        super().__init__()
        self.tags = []
        self.css = ""
        self.in_style = False

    def handle_starttag(self, tag: str, attrs: list) -> None:
        attributes = {name: value or "" for name, value in attrs}
        self.tags.append((tag, attributes))
        self.css += attributes.get("style", "") + "\n"
        self.in_style = tag == "style"

    def handle_endtag(self, tag: str) -> None:
        self.in_style = False

    def handle_data(self, data: str) -> None:
        if self.in_style:
            self.css += data


def parse(path: Path) -> Page:
    page = Page()
    page.feed(path.read_text(encoding="utf-8"))
    page.close()
    return page


def css_urls(css: str) -> list:
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    found = re.findall(r"""url\(\s*["']?([^"')]*)|@import\s+["']([^"']+)""", css)
    return [url.strip() for pair in found for url in pair if url]


def without_code(text: str) -> str:
    return re.sub(r"`[^`\n]*`", "", re.sub(r"^```.*?^```$", "", text, flags=re.M | re.S))


main()
