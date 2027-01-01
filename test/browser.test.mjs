import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";
import { after, test } from "node:test";
import { chromium } from "playwright";

const distDir = new URL("../dist/", import.meta.url);
const hasDist = existsSync(new URL("pottery-card.js", distDir));

let server;
let baseUrl;
const browser = hasDist
  ? await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH, args: ["--disable-partial-raster"] }).catch((err) => {
      if (process.env.CI) throw err;
      return null;
    })
  : null;

if (browser) {
  server = createServer((req, res) => {
    const clean = (req.url || "/").split("?")[0].replace(/^\/+/, "");
    if (clean === "" || clean === "index.html") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<!doctype html><html><body><div id='root'></div></body></html>");
      return;
    }
    const file = new URL(clean, distDir);
    if (existsSync(file)) {
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(readFileSync(file));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

after(async () => {
  await browser?.close();
  server?.close();
});

const SAMPLE_CONFIG = {
  layout: "kiln",
  cone: "Cone 6",
  target_temp: 1220,
  temperature_entity: "sensor.kiln_temp",
  phase: "ramp",
  energy: 28.4,
  schedule: [
    { type: "ramp", rate: 150, target: 1220, active: true },
    { type: "hold", target: 1220, hold: 15 },
    { type: "cooling", rate: 80, target: 100 },
  ],
  firings: [
    { name: "Glaze", peak: 1222, kwh: 31.4 },
    { name: "Bisque", peak: 1000, kwh: 22.8 },
  ],
};

test("renders all 3 layouts, mini-card zoom, and preserves scroll & DOM on invisible decimal updates", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 500, height: 420 } });
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/pottery-card.js` });

  const res = await page.evaluate(async (cfg) => {
    const frames = async (n) => {
      while (n--) await new Promise(requestAnimationFrame);
    };
    const makeHass = (t) => ({
      language: "en",
      themes: { darkMode: false },
      states: { "sensor.kiln_temp": { state: String(t), attributes: {} } },
    });
    document.scrollingElement.style.overflowAnchor = "none";
    const root = document.getElementById("root");
    root.innerHTML = '<div style="height:800px"></div>';

    const results = {};
    for (const layout of ["kiln", "schedule", "energy"]) {
      const el = document.createElement("pottery-card");
      el.setConfig({ ...cfg, layout });
      el.hass = makeHass(980);
      root.appendChild(el);
      await frames(2);
      results[layout] = el.shadowRoot.querySelectorAll(".tile").length;
    }

    const mini = document.createElement("pottery-mini-card");
    mini.setConfig(cfg);
    mini.hass = makeHass(980);
    root.appendChild(mini);
    await frames(2);
    const collapsed = !mini.shadowRoot.querySelector(".body");
    mini.shadowRoot.querySelector(".zoom").click();
    await frames(2);
    const expanded = !!mini.shadowRoot.querySelector(".body");

    window.scrollTo(0, 1e6);
    await frames(2);
    const beforeScroll = [window.scrollY, mini.offsetHeight];
    const cardRef = mini.shadowRoot.querySelector("ha-card");
    const firstTile = mini.shadowRoot.querySelector(".tile");
    mini.hass = makeHass(980 + 1e-4);
    await frames(2);
    const sameCard = mini.shadowRoot.querySelector("ha-card") === cardRef;
    const sameTile = mini.shadowRoot.querySelector(".tile") === firstTile;
    const afterScroll = [window.scrollY, mini.offsetHeight];

    return { results, collapsed, expanded, sameCard, sameTile, beforeScroll, afterScroll };
  }, SAMPLE_CONFIG);

  assert.ok(res.results.kiln >= 3);
  assert.ok(res.results.schedule >= 3);
  assert.ok(res.results.energy >= 2);
  assert.ok(res.collapsed && res.expanded);
  assert.ok(res.sameCard && res.sameTile);
  assert.deepEqual(res.afterScroll, res.beforeScroll);
  await page.close();
});

test("i18n async split loads French on demand and redraws", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage();
  await page.goto(baseUrl);
  await page.addScriptTag({ url: `${baseUrl}/pottery-card.js` });

  const text = await page.evaluate(async (cfg) => {
    const el = document.createElement("pottery-card");
    el.setConfig(cfg);
    document.getElementById("root").replaceChildren(el);
    el.hass = { language: "fr", themes: { darkMode: false }, states: { "sensor.kiln_temp": { state: "980", attributes: {} } } };
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 25));
      if (el.shadowRoot.textContent.includes("Four de poterie")) return el.shadowRoot.textContent;
    }
    return el.shadowRoot.textContent;
  }, SAMPLE_CONFIG);

  assert.ok(text.includes("Four de poterie"));
  await page.close();
});
