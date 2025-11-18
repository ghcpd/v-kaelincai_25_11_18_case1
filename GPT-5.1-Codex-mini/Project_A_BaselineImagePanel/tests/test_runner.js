const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const PROJECT_KEY = "A";
const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:3000";
const SCENARIO_FILE = path.resolve(__dirname, "..", "..", "test_scenarios.json");
const ASSETS_DIR = path.join(__dirname, "assets");
const LOG_DIR = path.join(__dirname, "..", "logs");
const RESULTS_DIR = path.join(__dirname, "..", "results");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function ensureAssetCatalog() {
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }
  const catalogPath = path.join(ASSETS_DIR, "catalog.json");
  if (!fs.existsSync(catalogPath)) {
    const fallback = {
      "sample.png": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==",
      "sample.jpg": "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////wAARCAABAAEDAREAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAwQFAv/EACIQAAICAgIBBQEAAAAAAAAAAQIDBAUGESExQhMUFRYf/EABUBAQEAAAAAAAAAAAAAAAAAAAQF/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A+yaKKKAP/2Q==",
      "corrupted.jpg": "bm90YW5pbWFnZQ=="
    };
    fs.writeFileSync(catalogPath, JSON.stringify(fallback, null, 2));
  }
  return JSON.parse(fs.readFileSync(catalogPath, "utf8"));
}

function ensureAssetFile(name, dataBase64) {
  const assetPath = path.join(ASSETS_DIR, name);
  if (!fs.existsSync(assetPath)) {
    fs.writeFileSync(assetPath, Buffer.from(dataBase64, "base64"));
  }
  return assetPath;
}

function ensurePlainTextAsset(name, content) {
  const target = path.join(ASSETS_DIR, name);
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, content, "utf8");
  }
  return target;
}

function ensureLargeAsset(name, sizeInBytes) {
  const target = path.join(ASSETS_DIR, name);
  if (!fs.existsSync(target)) {
    const chunk = Buffer.alloc(1024 * 1024, "L");
    const stream = fs.createWriteStream(target);
    let written = 0;
    while (written < sizeInBytes) {
      const toWrite = Math.min(chunk.length, sizeInBytes - written);
      stream.write(chunk.slice(0, toWrite));
      written += toWrite;
    }
    stream.end();
  }
  return target;
}

async function uploadAsset(page, scenario) {
  const assetName = scenario.asset || scenario.input?.file;
  const mimeType = scenario.mimeType || scenario.input?.mime || "image/png";
  assert(assetName, "Scenario must list an asset to upload");
  const assetPath = path.join(ASSETS_DIR, assetName);
  assert(fs.existsSync(assetPath), `Missing asset file ${assetName}`);
  await page.setInputFiles("#file-input", [
    {
      name: assetName,
      mimeType,
      buffer: fs.readFileSync(assetPath)
    }
  ]);
}

const scenarioHandlers = {
  "baseline-empty": async (page) => {
    const empty = page.locator("#empty-state");
    assert(await empty.isVisible(), "Empty state should show before upload");
  },
  "baseline-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const preview = page.locator("#preview-container");
    await preview.waitFor({ state: "visible", timeout: 4000 });
    const status = (await page.textContent("#status")).toLowerCase();
    assert(status.includes("ready"), "Status should mention readiness");
  },
  "invalid-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status")).toLowerCase();
    assert(status.includes(scenario.expected.statusContains.toLowerCase()), "Error status missing expected text");
    assert(await page.locator("#preview-container").getAttribute("hidden") !== null, "Preview should not show for invalid upload");
  },
  "corrupted-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status")).toLowerCase();
    assert(status.includes("could not be rendered"), "Corrupted files should show render error");
  },
  "large-file": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status")).toLowerCase();
    assert(status.includes("too large"), "Large file error should surface");
  },
  "accessibility": async (page) => {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const dropzone = await page.evaluate(() => {
      const active = document.activeElement;
      return !!active && active.classList && active.classList.contains("dropzone");
    });
    assert(dropzone, "Dropzone should be focusable via keyboard");
    const alt = await page.getAttribute("#preview-image", "alt");
    assert(alt && alt.length, "Image must have alt text");
  }
};

(async () => {
  const catalog = ensureAssetCatalog();
  Object.entries(catalog).forEach(([name, data]) => ensureAssetFile(name, data));
  ensurePlainTextAsset("sample.txt", "This is not an image.");
  ensureLargeAsset("oversized.jpg", 11 * 1024 * 1024);

  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const scenarios = JSON.parse(fs.readFileSync(SCENARIO_FILE, "utf8")).scenarios.filter((scenario) => scenario.projects.includes(PROJECT_KEY));
  const results = [];

  const logPre = scenarios.map((scenario) => `Preparing scenario ${scenario.id} (${scenario.classification})`).join("\n") + "\n";
  fs.writeFileSync(path.join(LOG_DIR, "log_pre.txt"), logPre);
  fs.writeFileSync(path.join(RESULTS_DIR, "results_pre.json"), JSON.stringify({ scenarios: scenarios.map(({ id, expected, classification }) => ({ id, classification, expected })) }, null, 2));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

  for (const scenario of scenarios) {
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const scenarioResult = {
      id: scenario.id,
      classification: scenario.classification,
      type: scenario.type,
      expected: scenario.expected,
      status: "passed",
      message: ""
    };
    try {
      if (scenario.viewport) {
        await page.setViewportSize(scenario.viewport);
      }
      await scenarioHandlers[scenario.type](page, scenario);
      scenarioResult.message = "Verified UI state";
    } catch (error) {
      scenarioResult.status = "failed";
      scenarioResult.message = error.message;
    }
    results.push(scenarioResult);
  }

  await browser.close();

  const passed = results.filter((x) => x.status === "passed").length;
  const accessibilityScenarios = results.filter((x) => x.classification === "accessibility");
  const accessibilityPassed = accessibilityScenarios.filter((x) => x.status === "passed").length;
  const metrics = {
    total: results.length,
    passed,
    failed: results.length - passed,
    accessibilityCoverage: accessibilityScenarios.length,
    accessibilityPassed
  };
  fs.writeFileSync(path.join(RESULTS_DIR, "results_post.json"), JSON.stringify({ metrics, details: results }, null, 2));
  const logPost = results.map((scenario) => `${scenario.id}: ${scenario.status} (${scenario.message})`).join("\n") + "\n";
  fs.writeFileSync(path.join(LOG_DIR, "log_post.txt"), logPost);

  console.log("Test metrics:", metrics);
})();
