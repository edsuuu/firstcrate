// Refaz os prints e o vídeo da página em um Chrome sem janela. Precisa de ffmpeg e da página no ar.
//   python3 -m http.server 4600 --bind 127.0.0.1 -d site
//   node scripts/filmar.mjs http://127.0.0.1:4600/ [porta de depuração]
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [url, port = "4609"] = process.argv.slice(2);
const media = new URL("../site/midia/", import.meta.url).pathname;
const evidence = new URL("../docs/evidencias/design/", import.meta.url).pathname;
const folder = mkdtempSync("/private/tmp/firstcrate-");
const browser = spawn(chrome, ["--headless", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${folder}/perfil`, "about:blank"], { stdio: "ignore" });

const FRAME = 1000 / 30;
const waiting = new Map();
const frames = [];
let socket;
let lastId = 0;

function send(method, params = {}) {
  const id = ++lastId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
}

async function connect() {
  for (let attempt = 0; attempt < 50; attempt++) {
    const targets = await fetch(`http://127.0.0.1:${port}/json`).then((response) => response.json()).catch(() => []);
    const page = targets.find((target) => target.type === "page");
    if (page) {
      socket = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((resolve) => { socket.onopen = resolve; });
      return;
    }
    await sleep(200);
  }
  throw new Error("o Chrome não abriu");
}

function receive({ data }) {
  const message = JSON.parse(data);
  const call = waiting.get(message.id);
  waiting.delete(message.id);
  message.error ? call?.reject(new Error(message.error.message)) : call?.resolve(message.result);
}

async function evaluate(expression) {
  const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(`${expression}: ${exceptionDetails.exception?.description}`);
  return result.value;
}

async function open(width, height, scheme, motion = "reduce") {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: motion }] });
  await send("Page.navigate", { url: "about:blank" });
  await send("Page.navigate", { url });
  await sleep(600);
  await evaluate("document.querySelectorAll('img').forEach((image) => { image.loading = 'eager'; }); document.fonts.ready.then(() => 1)");
  await sleep(300);
}

// Grava a animação quadro a quadro, com o relógio parado: assim o vídeo não engasga em máquina ocupada.
async function record(milliseconds) {
  const length = await evaluate("Math.max(0, ...document.getAnimations().map((animation) => animation.effect.getComputedTiming().endTime))");
  const moving = Math.ceil(length / FRAME);
  for (let index = 0; index < moving; index++) {
    await evaluate(`document.getAnimations().forEach((animation) => { animation.currentTime = ${index * FRAME}; })`);
    await addFrame(FRAME);
  }
  await evaluate("document.getAnimations().forEach((animation) => animation.finish())");
  await addFrame(milliseconds - moving * FRAME);
}

async function addFrame(duration) {
  const { data } = await send("Page.captureScreenshot");
  frames.push({ data, duration });
}

async function shoot(path, whole = false) {
  const { data } = await send("Page.captureScreenshot", { captureBeyondViewport: whole });
  writeFileSync(path, Buffer.from(data, "base64"));
}

async function click(selector) {
  const point = await evaluate(`(() => { const box = document.querySelector('${selector}').getBoundingClientRect(); return { x: box.x + 60, y: box.y + box.height / 2 }; })()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await send("Input.dispatchMouseEvent", { type, ...point, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 });
  }
}

async function film() {
  await send("Animation.enable");
  await send("Animation.setPlaybackRate", { playbackRate: 0 });
  await open(1440, 900, "light", "no-preference");
  await record(1800);
  for (const command of ["new", "check", "build", "build-release", "fmt", "add", "test", "install"]) {
    await click(`[data-cmd-id="${command}"] > summary`);
    await record(2000);
  }
  await click('[data-path="~/.cargo/bin/"] > summary');
  await record(2500);
  await send("Animation.setPlaybackRate", { playbackRate: 1 });

  const list = frames.map(({ data, duration }, index) => {
    const name = `${folder}/${String(index).padStart(5, "0")}.png`;
    writeFileSync(name, Buffer.from(data, "base64"));
    return `file '${name}'\nduration ${(duration / 1000).toFixed(4)}`;
  });
  // O concat ignora a duração do último quadro: ele entra duas vezes.
  writeFileSync(`${folder}/lista.txt`, `${list.join("\n")}\n${list.at(-1).split("\n")[0]}\n`);
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${folder}/lista.txt`, "-vf", "fps=30", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-map_metadata", "-1", `${media}mapa-em-uso.mp4`]);
}

try {
  await connect();
  socket.onmessage = receive;
  mkdirSync(evidence, { recursive: true });
  await send("Page.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });

  await open(1440, 900, "light");
  await shoot(`${media}mapa-interativo.png`);
  await open(768, 1024, "light");
  await click('[data-cmd-id="new"] > summary');
  await sleep(200);
  await shoot(`${media}mapa-lugar.png`);
  await open(375, 812, "dark");
  await shoot(`${media}mapa-celular.png`);
  await film();

  for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]]) {
    for (const [scheme, name] of [["light", "claro"], ["dark", "escuro"]]) {
      await open(width, height, scheme);
      await shoot(`${evidence}primeira-dobra-${width}-${name}.png`);
      const total = await evaluate("document.documentElement.scrollHeight");
      await open(width, total, scheme);
      await shoot(`${evidence}pagina-${width}-${name}.png`);
    }
  }
} finally {
  browser.kill();
  await new Promise((resolve) => (browser.exitCode === null && browser.signalCode === null ? browser.once("exit", resolve) : resolve()));
  rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
}
