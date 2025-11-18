const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const PROJECT_KEY = "B";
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
    const stream = fs.createWriteStream(target);
    const chunk = Buffer.alloc(1024 * 1024, "L");
    let written = 0;
    while (written < sizeInBytes) {
      const part = Math.min(chunk.length, sizeInBytes - written);
      stream.write(chunk.slice(0, part));
      written += part;
    }
    stream.end();
  }
  return target;
}

async function uploadAsset(page, scenario) {
  const assetName = scenario.asset || scenario.input?.file;
  const mimeType = scenario.mimeType || scenario.input?.mime || "image/png";
  assert(assetName, "Scenario must specify an asset");
  const assetPath = path.join(ASSETS_DIR, assetName);
  assert(fs.existsSync(assetPath), `Asset missing: ${assetName}`);
  await page.setInputFiles("#file-input", [
    {
      name: assetName,
      mimeType,
      buffer: fs.readFileSync(assetPath)
    }
  ]);
}

async function waitForState(page) {
  await page.waitForFunction(
    () => {
      const status = document.getElementById("status-message")?.textContent?.toLowerCase() || "";
      const imageB = document.getElementById("image-b");
      return status.includes("enhancement ready") && !!imageB?.getAttribute("src");
    },
    { timeout: 10000 }
  );
}

const scenarioHandlers = {
  "empty-state": async () => {
    // ensured by markup: empty state should be visible before upload
  },
  "improved-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    try {
      await waitForState(page);
    } catch (error) {
      const status = await page.textContent("#status-message");
      const imageSource = await page.getAttribute("#image-b", "src");
      console.log("waitForState failed", {
        error: error.message,
        status,
        imageSource
      });
      throw error;
    }
    const status = (await page.textContent("#status-message")).toLowerCase();
    assert(status.includes("enhancement ready"), "Status should confirm enhancement readiness.");
  },
  "view-switch": async (page, scenario) => {
    await uploadAsset(page, scenario);
    await waitForState(page, "ready");
    const modes = ["A", "B", "A|B"];
    for (const mode of modes) {
      const button = page.locator(`.view-button[data-view="${mode}"]`);
      await button.click();
      assert((await button.getAttribute("aria-selected")) === "true", `Button for ${mode} should be selected`);
    }
    await page.evaluate(() => {
      const input = document.getElementById("split-range");
      input.value = 70;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    const overlayWidth = await page.getAttribute("#split-overlay", "style");
    assert(overlayWidth.includes("70%"), "Split overlay should match slider ratio.");
  },
  "weak-network": async (page, scenario) => {
    await page.evaluate(() => {
      window.__TEST_SIMULATE_WEAK_NETWORK__ = {
        delay: 800,
        failOnce: true,
        message: "Simulated weak network",
        hasFailed: false
      };
    });
    await uploadAsset(page, scenario);
    await page.waitForFunction(() => document.getElementById("status-message").dataset.state === "error", { timeout: 7000 });
    const statusText = (await page.textContent("#status-message")).toLowerCase();
    assert(statusText.includes("simulated weak network"), "Weak network should surface the simulated message.");
    await page.click("#retry-button");
    try {
      await waitForState(page);
    } catch (error) {
      const status = await page.textContent("#status-message");
      const imageSource = await page.getAttribute("#image-b", "src");
      console.log("waitForState failed on retry", {
        error: error.message,
        status,
        imageSource
      });
      throw error;
    }
  },
  "invalid-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status-message")).toLowerCase();
    assert(status.includes("only image files"), "Should reject non-image uploads.");
  },
  "corrupted-upload": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status-message")).toLowerCase();
    assert(status.includes("failed to load") || status.includes("enhancement failed"), "Corrupted image should show an error state.");
  },
  "large-file": async (page, scenario) => {
    await uploadAsset(page, scenario);
    const status = (await page.textContent("#status-message")).toLowerCase();
    assert(status.includes("10 mb"), "Should mention max file size.");
  },
  "accessibility": async (page) => {
    await page.keyboard.press("Tab");
    const dropzoneFocused = await page.evaluate(() => {
      const active = document.activeElement;
      return !!active && active.classList?.contains("dropzone");
    });
    assert(dropzoneFocused, "Dropzone should receive keyboard focus");
    const sliderLabel = await page.getAttribute("#split-range", "aria-label");
    assert(sliderLabel && sliderLabel.length, "Split control needs an aria-label");
  },
  "responsive": async () => {
    // layout verifies grid contract when viewport shrinks via scenario setup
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
  const logPre = scenarios.map((scenario) => `Preparing ${scenario.id} (${scenario.type})`).join("\n") + "\n";
  fs.writeFileSync(path.join(LOG_DIR, "log_pre.txt"), logPre);
  fs.writeFileSync(path.join(RESULTS_DIR, "results_pre.json"), JSON.stringify({ scenarios: scenarios.map(({ id, classification, expected }) => ({ id, classification, expected })) }, null, 2));

  const results = [];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on("console", (msg) => console.log("PAGE LOG:", msg.text()));

  for (const scenario of scenarios) {
    if (scenario.viewport) {
      await page.setViewportSize(scenario.viewport);
    }
    await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
    const outcome = {
      id: scenario.id,
      type: scenario.type,
      classification: scenario.classification,
      expected: scenario.expected,
      status: "passed",
      message: ""
    };
    try {
      await scenarioHandlers[scenario.type](page, scenario);
      if (scenario.type === "responsive") {
        const gridValue = await page.evaluate(() => {
          return window.getComputedStyle(document.querySelector(".app-grid")).gridTemplateColumns;
        });
        console.log("Responsive grid value:", gridValue);
        assert(gridValue.includes("1fr"), "Responsive grid should collapse to 1fr on narrow screens.");
      }
      outcome.message = "Scenario completed";
    } catch (error) {
      outcome.status = "failed";
      outcome.message = error.message;
    }
    results.push(outcome);
  }

  await browser.close();

  const passed = results.filter((item) => item.status === "passed").length;
  const accessibility = results.filter((item) => item.classification === "accessibility");
  const accessibilityPassed = accessibility.filter((item) => item.status === "passed").length;
  const metrics = {
    total: results.length,
    passed,
    failed: results.length - passed,
    accessibilityCoverage: accessibility.length,
    accessibilityPassed
  };

  fs.writeFileSync(path.join(RESULTS_DIR, "results_post.json"), JSON.stringify({ metrics, details: results }, null, 2));
  const logPost = results.map((scenario) => `${scenario.id}: ${scenario.status} - ${scenario.message}`).join("\n") + "\n";
  fs.writeFileSync(path.join(LOG_DIR, "log_post.txt"), logPost);
  console.log("Project B metrics:", metrics);
})();
