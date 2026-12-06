// Checks the app in headless Chrome and takes the README screenshots:
//   node tests/shots.js [baseUrl] [--no-shots]
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const base = process.argv[2] || "http://127.0.0.1:8000/";
const shots = !process.argv.includes("--no-shots");
const docs = path.resolve(__dirname, "../docs");
fs.mkdirSync(docs, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"] });
  const p = await b.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push("pageerror " + e));
  p.on("console", (m) => { if (m.type() === "error") errors.push("console " + m.text()); });
  await p.evaluateOnNewDocument(() => { if (!sessionStorage.getItem("fresh")) { localStorage.clear(); sessionStorage.setItem("fresh", "1"); } });
  await p.setViewport({ width: 1300, height: 1000, deviceScaleFactor: 1 });
  const res = await p.goto(base, { waitUntil: "networkidle0", timeout: 60000 });
  assert.strictEqual(res.status(), 200, "status");
  assert.ok(/Prompt Builder/.test(await p.title()));
  assert.ok((await p.$eval("footer", (e) => e.textContent)).includes("Unofficial fan project, not affiliated with xAI or Grok."), "footer");
  assert.ok((await p.$$eval("#tpls .tpl", (e) => e.length)) >= 8, "library");
  assert.strictEqual(await p.$eval("#label", (e) => e.textContent), "Empty");

  // typing builds a live prompt and moves the score
  await p.type("#goal", "write something good");
  const weak = Number(await p.$eval("#overall", (e) => e.textContent));
  await p.type("#role", "You are a patient math tutor for beginners.");
  await p.type("#context", "The learner struggles with abstract ideas, likes pizza analogies, and has 15 minutes and no calculator.");
  await p.type("#format", "Three short steps, then one practice question.");
  await p.click("#add-constraint"); await p.type('[data-c="0"]', "Use under 120 words.");
  await p.click("#add-constraint"); await p.type('[data-c="1"]', "Do not use jargon without defining it.");
  await p.click("#add-example"); await p.type('[data-ei="0"]', "1/2 + 1/4"); await p.type('[data-eo="0"]', "Cut a pizza into four slices...");
  const strong = Number(await p.$eval("#overall", (e) => e.textContent));
  assert.ok(strong > weak + 25, "score rises with detail: " + weak + " -> " + strong);
  const prev = await p.$eval("#preview", (e) => e.textContent);
  assert.ok(prev.includes("# Role") && prev.includes("Use under 120 words.") && prev.includes("Example 1"), "preview");
  await p.select("#style", "xml");
  assert.ok((await p.$eval("#preview", (e) => e.textContent)).includes("<constraints>"), "xml style");
  await p.select("#style", "markdown");
  assert.ok((await p.$$eval("#tips li", (e) => e.length)) >= 1);

  // template library
  await p.click('[data-cat="Learning"]');
  assert.ok((await p.$$eval("#tpls .tpl", (e) => e.length)) < 10, "category filter");
  await p.click('[data-cat="All"]');
  await p.click('[data-tpl="meeting-summary"]');
  assert.ok((await p.$eval("#role", (e) => e.value)).includes("executive assistant"), "template loads");
  assert.ok(Number(await p.$eval("#overall", (e) => e.textContent)) >= 80, "template scores well");
  await sleep(300);
  if (shots) await p.screenshot({ path: path.join(docs, "builder.png"), fullPage: true });

  // save, export, import
  await p.click("#save");
  assert.strictEqual(await p.$$eval("#mine .tpl", (e) => e.length), 1, "saved prompt listed");
  const json = await p.evaluate(() => PromptCore.toJSON(PromptApp.state()));
  await p.evaluate(() => { window.confirm = () => true; });
  await p.click("#clear");
  assert.strictEqual(await p.$eval("#label", (e) => e.textContent), "Empty", "cleared");
  const tmp = path.join(require("os").tmpdir(), "pb-import.json");
  fs.writeFileSync(tmp, json);
  const input = await p.$("#import-file");
  await input.uploadFile(tmp);
  await sleep(400);
  assert.ok((await p.$eval("#role", (e) => e.value)).includes("executive assistant"), "import restores fields");
  const pngTpl = shots;
  if (pngTpl) {
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await sleep(200);
    await p.screenshot({ path: path.join(docs, "library.png") });
    await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
    await p.screenshot({ path: path.join(docs, "mobile.png") });
  }
  await b.close();
  if (errors.length) { console.error("CONSOLE ERRORS:\n" + errors.join("\n")); process.exit(2); }
  console.log("prompt-builder browser checks ok");
})().catch((e) => { console.error(e); process.exit(1); });
