// As páginas de site/ em seis larguras, nos dois temas, com e sem movimento, nos três navegadores.
// PRINTS=<pasta> grava os prints. SITE_URL=<endereço, com / no fim> confere a página já publicada.
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";

const sizes = [[320, 568], [375, 812], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]];
const commands = ["new", "check", "build", "run", "build-release", "fmt", "clippy", "add", "test", "install"];
const PLACES = 17;
const siteUrl = process.env.SITE_URL ?? "http://firstcrate.test/";
const siteFolder = fileURLToPath(new URL("../site", import.meta.url));
const controlSelector = "a[href], summary, video";

let problems;

// Para tirar o print, o Playwright põe um estilo na página, e no WebKit a proibição dela vira erro no console.
test.use({ bypassCSP: Boolean(process.env.PRINTS) });

test.beforeEach(async ({ page, context }) => {
  problems = [];
  page.on("pageerror", (error) => problems.push(`erro na página: ${error.message}`));
  page.on("console", (message) => message.type() === "error" && problems.push(`erro no console: ${message.text()}`));
  page.on("response", (response) => response.status() >= 400 && problems.push(`${response.status()} em ${response.url()}`));
  if (process.env.SITE_URL) return;

  // Os arquivos saem direto do disco: sem servidor, sem porta e sem rede.
  await context.route(/^https?:/, (route) => {
    const { hostname, pathname } = new URL(route.request().url());
    return hostname === "firstcrate.test" ? route.fulfill({ path: siteFolder + (pathname === "/" ? "/index.html" : pathname) }) : route.abort();
  });
});

test.afterEach(() => expect(problems).toEqual([]));

// Roda dentro da página e devolve o que está errado nela, no estado em que ela está.
async function inspect({ isReduced, controlSelector }) {
  const found = new Set();
  const root = document.documentElement;
  const describe = (node) => `${node.tagName.toLowerCase()} "${(node.getAttribute("aria-label") ?? node.textContent).trim().replace(/\s+/g, " ").slice(0, 40)}"`;
  const paint = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  // Espera em vez de chamar finish(): no WebKit, terminar uma transição de cor começa outra a partir do transparente.
  // No Firefox, a animação de dentro de um <details> fechado fica em "running" para sempre: só conta a que está à vista.
  const waitForAnimations = async () => {
    while (document.getAnimations().some(({ playState, effect }) => playState === "running" && effect.target.checkVisibility())) await paint();
  };
  const ancestors = (node) => (node ? [node, ...ancestors(node.parentElement)] : []);

  await paint();
  const animations = document.getAnimations();
  if (isReduced && animations.length) found.add(`movimento com prefers-reduced-motion: ${animations.length} animações`);
  await waitForAnimations();

  for (const image of document.images) {
    image.loading = "eager";
    await image.decode().catch(() => {});
    if (!image.naturalWidth) found.add(`imagem quebrada: ${image.src}`);
  }
  await document.fonts.ready;
  if (![...document.fonts].some((face) => face.family.includes("Stardos Stencil") && face.status === "loaded")) found.add("fonte não carregou: Stardos Stencil");

  scrollTo({ top: 0, behavior: "instant" });
  await paint();
  if (root.scrollWidth > root.clientWidth) found.add(`rolagem lateral: ${root.scrollWidth} em ${root.clientWidth} px`);

  // Ficam fora da vista de propósito: o texto só para leitor de tela e o atalho, até ter foco.
  const isSkipLink = (node) => node.matches(".pular");
  const isShown = (node) => node.checkVisibility({ visibilityProperty: true }) && !node.closest(".so-leitor") && !(isSkipLink(node) && node !== document.activeElement);

  const lines = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode;
    const owner = text.parentElement;
    if (!text.data.trim() || !isShown(owner)) continue;

    const above = ancestors(owner).map((each) => ({ box: each.getBoundingClientRect(), style: getComputedStyle(each) }));
    const { box: edge } = above.find(({ style }) => !["inline", "contents"].includes(style.display));
    const range = document.createRange();
    range.selectNodeContents(text);
    const rects = [...range.getClientRects()].filter(({ width, height }) => width >= 1 && height >= 1);

    // Caminho e endereço podem quebrar em qualquer letra; palavra comum, não.
    for (const { 0: word, index } of rects.length > 1 ? text.data.matchAll(/(?<!\S)[\p{L}\p{N}]{2,20}(?!\S)/gu) : []) {
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      const tops = [...range.getClientRects()].filter(({ width }) => width >= 1).map(({ top }) => Math.round(top));
      if (new Set(tops).size > 1) found.add(`palavra partida: ${word}`);
    }

    for (const { left, top, right, bottom } of rects) {
      if (left < -1 || right > innerWidth + 1) found.add(`texto fora da tela: ${describe(owner)}`);
      if (left < edge.left - 1 || right > edge.right + 1) found.add(`texto vaza da caixa: ${describe(owner)}`);
      const isCut = above.some(({ box, style }) => (style.overflowX !== "visible" && (left < box.left - 1 || right > box.right + 1)) || (style.overflowY !== "visible" && (top < box.top - 1 || bottom > box.bottom + 1)));
      if (isCut) found.add(`texto cortado: ${describe(owner)}`);
      lines.push({ text, owner, left, top, right, bottom });
    }
  }

  // "lê", "escreve" e o sinal de abrir são ::after, que o percurso dos textos não vê.
  for (const summary of document.querySelectorAll(".arvore summary")) {
    const { width } = getComputedStyle(summary, "::after");
    const box = summary.getBoundingClientRect();
    const names = lines.filter(({ owner }) => owner === summary);
    const room = box.right - parseFloat(getComputedStyle(summary).paddingRight) - Math.max(...names.map(({ right }) => right));
    if (parseFloat(width) > room + 1) found.add(`texto sobreposto: a marca de ${describe(summary)} não cabe, ${width} em ${Math.round(room)} px`);
    if (new Set(names.map(({ top }) => Math.round(top))).size > 2) found.add(`nome espremido: ${describe(summary)}`);
  }

  // O retângulo da linha inclui a folga da fonte, tirada aqui: só conta letra em cima de letra.
  const inked = lines.filter(({ owner }) => !isSkipLink(owner)).map((line) => {
    const slack = (line.bottom - line.top) / 4;
    return { ...line, top: line.top + slack, bottom: line.bottom - slack };
  }).sort((first, second) => first.top - second.top);
  inked.forEach((line, position) => {
    for (const other of inked.slice(position + 1)) {
      if (other.top >= line.bottom) break;
      if (other.text !== line.text && other.left < line.right - 1 && line.left < other.right - 1) found.add(`texto sobreposto: ${describe(line.owner)} e ${describe(other.owner)}`);
    }
  });

  const controls = [];
  for (const control of document.querySelectorAll(controlSelector)) {
    if (!isShown(control)) continue;
    const box = control.getBoundingClientRect();
    // Link no meio de uma frase tem a altura da linha: é a exceção "inline" da WCAG 2.5.8.
    const isInSentence = getComputedStyle(control).display === "inline" && control.parentElement.textContent.trim() !== control.textContent.trim();
    if (!isInSentence && (box.width < 23.99 || box.height < 23.99)) found.add(`alvo menor que 24 px: ${describe(control)} ${Math.round(box.width)}x${Math.round(box.height)}`);
    if (box.left < -1 || box.right > innerWidth + 1) found.add(`controle fora da tela: ${describe(control)}`);
    const [{ left, top, right, bottom }] = control.getClientRects();
    controls.push({ owner: control, left, top, right, bottom });
  }

  // Desce a página inteira e confere o que está por cima do meio de cada linha e de cada controle.
  let pending = [...lines, ...controls];
  for (let offset = 0; pending.length; offset += innerHeight * 0.8) {
    scrollTo({ top: offset, behavior: "instant" });
    pending = pending.filter(({ owner, left, top, right, bottom }) => {
      const y = (top + bottom) / 2 - scrollY;
      if (y <= 1 || y >= innerHeight - 1) return true;
      const above = document.elementFromPoint((left + right) / 2, y);
      // Nos 7 passos o link cobre a tábua inteira de propósito: ela toda é clicável.
      const isBoardLink = above?.matches(".passos a") && above.closest("li").contains(owner);
      if (!above || !(owner.contains(above) || isSkipLink(above) || isBoardLink)) found.add(`coberto: ${describe(owner)} por ${above ? describe(above) : "nada"}`);
      return false;
    });
    if (scrollY + 1 < offset) break;
  }
  pending.forEach(({ owner }) => found.add(`inalcançável com a rolagem: ${describe(owner)}`));
  scrollTo({ top: 0, behavior: "instant" });

  // Esperar as imagens e rolar muda o que está sob o mouse e começa outras transições de cor.
  await waitForAnimations();

  // Contraste AA com as cores calculadas, sobre o primeiro fundo pintado. O veio translúcido da madeira não entra na conta.
  const luminance = (color) => {
    const [red, green, blue] = color.match(/[\d.]+/g).slice(0, 3).map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const checkContrast = (owner, { color, fontSize, fontWeight }) => {
    const pixels = parseFloat(fontSize);
    const minimum = pixels >= 24 || (pixels >= 18.66 && fontWeight >= 700) ? 3 : 4.5;
    const paper = ancestors(owner).map((each) => getComputedStyle(each).backgroundColor).find((each) => each !== "rgba(0, 0, 0, 0)");
    const [high, low] = [luminance(color), luminance(paper)].sort((first, second) => second - first);
    const ratio = (high + 0.05) / (low + 0.05);
    if (ratio < minimum) found.add(`contraste ${ratio.toFixed(2)}, mínimo ${minimum}: ${describe(owner)}`);
  };
  new Set(lines.map(({ owner }) => owner)).forEach((owner) => checkContrast(owner, getComputedStyle(owner)));
  document.querySelectorAll(".passos li").forEach((step) => checkContrast(step, getComputedStyle(step, "::before")));

  return [...found];
}

// Roda dentro da página: o comando aberto precisa marcar cada lugar que toca e, na tela larga, chegar até ele com o traço.
function inspectStrokes() {
  const found = [];
  const map = document.querySelector(".mapa").getBoundingClientRect();
  const tree = document.querySelector(".arvore").getBoundingClientRect();
  const command = document.querySelector("[data-cmd-id][open]");
  const port = command.querySelector("summary").getBoundingClientRect();
  const center = ({ top, bottom }) => (top + bottom) / 2;
  const isNear = (first, second) => Math.abs(first - second) <= 1.5;
  const boxOf = (node, pseudo) => {
    const { left, top, width, height } = getComputedStyle(node, pseudo);
    return { left: parseFloat(left) + map.left, top: parseFloat(top) + map.top, width: parseFloat(width), height: parseFloat(height) };
  };

  for (const place of document.querySelectorAll("[data-path]")) {
    const isRead = place.dataset.le?.split(" ").includes(command.dataset.cmdId) ?? false;
    const isWritten = place.dataset.escreve?.split(" ").includes(command.dataset.cmdId) ?? false;
    const name = `${command.dataset.cmdId} em ${place.dataset.path}`;
    const summary = place.querySelector("summary");
    const mark = getComputedStyle(summary, "::after").content;
    if (mark.includes("lê") !== isRead || mark.includes("escreve") !== isWritten) found.push(`marca errada: ${name}: ${mark}`);
    if (!isRead && !isWritten || !matchMedia("(min-width: 44rem)").matches) continue;

    const target = summary.getBoundingClientRect();
    const drop = center(target) - center(port);
    const stroke = boxOf(summary.querySelector(".quem"), drop > 0 ? "::before" : "::after");
    const isLinked = isNear(stroke.left, port.right) && isNear(stroke.left + stroke.width, tree.left) && isNear(stroke.top, Math.min(center(port), center(target))) && isNear(stroke.height, Math.abs(drop));
    if (!isLinked) found.push(`traço solto: ${name}: ${JSON.stringify(stroke)}`);
    if (Math.abs(drop) < 5) found.push(`traço some: ${name}, ${drop.toFixed(1)} px de altura`);
    const end = boxOf(summary, "::before");
    if (!isNear(end.left, tree.left) || !isNear(end.left + end.width, target.left) || !isNear(end.top + end.height / 2, center(target))) found.push(`ponta solta: ${name}: ${JSON.stringify(end)}`);
  }
  return found;
}

const check = (page, reducedMotion) => page.evaluate(inspect, { isReduced: reducedMotion === "reduce", controlSelector });

async function open(page, file, [width, height], colorScheme, reducedMotion) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme, reducedMotion });
  await page.goto(siteUrl + file);
}

async function openCommand(page, id) {
  const command = page.locator(`[data-cmd-id="${id}"]`);
  if (await command.getAttribute("open") === null) await command.locator("summary").click();
  return command;
}

const shoot = async (page, name) => process.env.PRINTS && page.screenshot({ path: `${process.env.PRINTS}/${name}.png`, fullPage: true });

for (const size of sizes) {
  for (const colorScheme of ["light", "dark"]) {
    for (const reducedMotion of ["no-preference", "reduce"]) {
      const name = `${size[0]} px, ${colorScheme}, movimento ${reducedMotion}`;
      const shot = (page, browserName) => reducedMotion === "reduce" && shoot(page, `${browserName}-${test.info().title.split(",")[0].replace(" ", "-")}-${size[0]}-${colorScheme}`);

      test(`página, ${name}`, async ({ page, browserName }) => {
        await open(page, "", size, colorScheme, reducedMotion);
        expect.soft(await check(page, reducedMotion), "ao abrir").toEqual([]);
        await shot(page, browserName);

        // Os 10 comandos e os 17 lugares, dois a dois, para nenhum painel ficar sem abrir.
        for (let index = 0; index < PLACES; index++) {
          const command = await openCommand(page, commands[index % commands.length]);
          const place = page.locator("[data-path]").nth(index);
          await place.locator("summary").click();
          await expect(command.locator(".painel")).toBeVisible();
          await expect(place.locator(".painel")).toBeVisible();
          const state = `${await command.getAttribute("data-cmd-id")} com ${await place.getAttribute("data-path")}`;
          expect.soft([...await check(page, reducedMotion), ...await page.evaluate(inspectStrokes)], state).toEqual([]);
        }

        await page.locator("[data-cmd-id][open] > summary").click();
        await page.locator("[data-path][open] > summary").click();
        await expect(page.locator(".instrucao")).toBeVisible();
        expect.soft(await check(page, reducedMotion), "tudo fechado").toEqual([]);
      });

      test(`design system, ${name}`, async ({ page, browserName }) => {
        await open(page, "design-system.html", size, colorScheme, reducedMotion);
        expect(await check(page, reducedMotion)).toEqual([]);
        await shot(page, browserName);
      });
    }
  }
}

for (const width of [704, 1024, 1151, 1152]) {
  test.describe(`toque em ${width} px`, () => {
    test.use({ hasTouch: true, viewport: { width, height: 900 } });

    test(`toque em ${width} px: cada comando chega aos lugares dele`, async ({ page }) => {
      await page.goto(siteUrl);
      const found = [];
      for (const command of commands) {
        await openCommand(page, command);
        found.push(...await page.evaluate(inspectStrokes));
      }
      expect(found).toEqual([]);
    });
  });
}

test("trocar de comando desenha o traço, e com movimento reduzido ele já aparece pronto", async ({ page }) => {
  for (const [reducedMotion, isMoving] of [["no-preference", true], ["reduce", false]]) {
    await open(page, "", [1440, 900], "light", reducedMotion);
    await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
    await page.locator('[data-cmd-id="fmt"] > summary').click();
    const strokes = await page.evaluate(() => document.getAnimations().filter(({ animationName }) => animationName === "ir-fmt").length);
    expect(strokes > 0).toBe(isMoving);
  }
});

test("no celular, tocar em um lugar no painel do comando abre esse lugar à vista", async ({ page }) => {
  await open(page, "", [375, 812], "light", "reduce");
  await page.locator('#cmd-build a[href="#lugar-target-debug"]').click();
  await expect(page.locator("#lugar-target-debug")).toBeInViewport({ ratio: 1 });
  await page.goto(`${siteUrl}#cmd-test`);
  await expect(page.locator("#cmd-test")).toBeVisible();
});

for (const width of [375, 1440]) {
  test(`teclado em ${width} px: Tab chega a todo controle, com o foco à vista, e Enter abre`, async ({ page, browserName }) => {
    await open(page, "", [width, 812], "light", "reduce");
    // No Safari do macOS, o Tab sozinho pula os links.
    const key = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
    await page.keyboard.press(key);
    await expect(page.locator(".pular")).toBeFocused();
    expect(await check(page, "reduce")).toEqual([]);

    const total = await page.locator(controlSelector).filter({ visible: true }).count();
    const seen = new Set();
    for (let presses = 0; presses < 120 && seen.size < total; presses++) {
      const readFocus = () => page.evaluate((selector) => {
        const node = document.activeElement;
        const { left, top, right, bottom } = node.getClientRects()[0];
        const above = document.elementFromPoint((left + right) / 2, (Math.max(top, 0) + Math.min(bottom, innerHeight)) / 2);
        // O vídeo mostra o foco nos controles dele, que são do navegador.
        return { index: [...document.querySelectorAll(selector)].indexOf(node), isVisible: node.matches("video") || (getComputedStyle(node).outlineStyle === "solid" && node.contains(above)), text: node.textContent.trim() };
      }, controlSelector);
      const focus = await readFocus();
      if (focus.index >= 0) {
        // A rolagem até o foco pode chegar um quadro depois da tecla.
        await expect.poll(async () => (await readFocus()).isVisible, `foco à vista em "${focus.text}"`).toBe(true);
        seen.add(focus.index);
      }
      await page.keyboard.press(key);
    }
    expect(seen.size).toBe(total);

    await page.locator('[data-cmd-id="test"] > summary').press("Enter");
    await expect(page.locator("#cmd-test")).toBeVisible();
    await expect(page.locator("#cmd-build")).toBeHidden();
    await page.locator('[data-path="tests/"] > summary').press("Space");
    await expect(page.locator("#lugar-tests")).toBeVisible();
  });
}

test("os vídeos só tocam se a pessoa mandar", async ({ page }) => {
  await open(page, "", [375, 812], "dark", "reduce");
  const videos = await page.locator("video").evaluateAll((all) => all.map(({ autoplay, controls, muted, paused, preload }) => ({ autoplay, controls, muted, paused, preload })));
  expect(videos).toEqual(Array(2).fill({ autoplay: false, controls: true, muted: true, paused: true, preload: "none" }));
});

// A prova de que a conferência pega o que promete: cada estrago precisa aparecer com o nome dele.
test.describe("estragos", () => {
  // A página proíbe estilo de fora; só aqui a proibição é desligada.
  test.use({ bypassCSP: true });

  for (const [problem, style, width = 375] of [
    ["rolagem lateral", "footer .miolo { width: 1200px; max-width: none }"],
    ["texto fora da tela", ".chamada p { width: 1200px; max-width: none }"],
    ["texto cortado", ".chamada p { height: 20px; overflow: hidden }"],
    ["texto vaza da caixa", ".botao { width: 60px; white-space: nowrap }"],
    ["palavra partida", ".chamada p { width: 40px; overflow-wrap: anywhere }"],
    ["texto sobreposto", ".passos { margin-top: -60px }"],
    ["texto sobreposto: a marca", ".arvore summary::after { margin-left: -60px; width: 400px }"],
    ["nome espremido", ".arvore summary::after { width: 88% }"],
    ["coberto", ".cabecalho { position: relative } .cabecalho::after { content: ''; position: absolute; inset: 0; z-index: 9 }"],
    ["alvo menor que 24 px", ".botao { padding: 0; line-height: 14px }"],
    ["controle fora da tela", ".botao { position: relative; left: 340px }"],
    ["contraste", ".chamada p { color: #8a8a8a }"],
    ["movimento", "h1 { animation: abrir 9s !important }"],
    ["imagem quebrada", ""],
    ["marca errada", ".arvore summary::after { content: '+' !important }"],
    ["traço solto", ".comandos summary { anchor-name: none !important }", 1440],
    ["traço some", ".caixa { margin-top: 39px !important }", 1440],
    ["ponta solta", ".arvore { anchor-name: none !important }", 1440],
  ]) {
    test(`a conferência acusa ${problem}`, async ({ page }) => {
      await open(page, "", [width, 812], "light", "reduce");
      if (style) await page.addStyleTag({ content: style });
      else await page.locator(".midia img").first().evaluate((image) => { image.src = "data:image/png;base64,AAAA"; });
      const found = [...await check(page, "reduce"), ...await page.evaluate(inspectStrokes)];
      expect(found.filter((each) => each.startsWith(problem))).not.toEqual([]);
    });
  }
});
