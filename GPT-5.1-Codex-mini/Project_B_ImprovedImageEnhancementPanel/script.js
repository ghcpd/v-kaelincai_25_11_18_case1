const fileInput = document.getElementById("file-input");
const statusMessage = document.getElementById("status-message");
const loadingIndicator = document.getElementById("loading-indicator");
const retryButton = document.getElementById("retry-button");
const resultFrame = document.getElementById("result-frame");
const splitOverlay = document.getElementById("split-overlay");
const splitRange = document.getElementById("split-range");
const viewButtons = document.querySelectorAll(".view-button");
const dropzone = document.querySelector(".dropzone");
const viewables = document.querySelectorAll("[data-view]");

const imageA = document.getElementById("image-a");
const imageB = document.getElementById("image-b");
const splitA = document.getElementById("split-a");
const splitB = document.getElementById("split-b");

const MAX_BYTES = 10 * 1024 * 1024;
let currentView = "A";
let lastFile = null;

function toggleLoading(show) {
  loadingIndicator.hidden = !show;
}

function setStatus(text, variant = "neutral") {
  statusMessage.textContent = text;
  statusMessage.dataset.state = variant;
}

function setResultState(state) {
  resultFrame.dataset.state = state;
}

function handleError(message) {
  setResultState("error");
  setStatus(message, "error");
  retryButton.hidden = false;
}

function clearError() {
  retryButton.hidden = true;
  setStatus("Awaiting image.");
}

function updateSplitOverlay(value = splitRange.value) {
  splitOverlay.style.width = `${value}%`;
}

function updateViewMode(mode, { suppressStatus = false } = {}) {
  currentView = mode;
  viewButtons.forEach((button) => {
    const isActive = button.dataset.view === mode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", isActive);
  });
  viewables.forEach((node) => {
    const targetView = node.dataset.view;
    const shouldHighlight = targetView === mode;
    node.dataset.active = shouldHighlight;
  });
  if (!suppressStatus) {
    setStatus(`Viewing mode ${mode}`);
  }
}

async function maybeSimulateWeakNetwork() {
  const simulation = window.__TEST_SIMULATE_WEAK_NETWORK__;
  if (!simulation) {
    return;
  }
  if (simulation.delay) {
    await new Promise((resolve) => setTimeout(resolve, simulation.delay));
  }
  if (simulation.failOnce && !simulation.hasFailed) {
    simulation.hasFailed = true;
    throw new Error(simulation.message || "Weak network detected.");
  }
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read the file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = () => {
      console.log("loadImage error", src?.slice(0, 160), "containsNewline", src?.includes("\n"));
      reject(new Error("Image failed to load."));
    };
    img.src = src;
  });
}

async function enhanceImage(baseImg) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = baseImg.naturalWidth;
  canvas.height = baseImg.naturalHeight;
  ctx.drawImage(baseImg, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, data[i] * 1.1 + 12);
    data[i + 1] = Math.min(255, data[i + 1] * 1.05 + 8);
    data[i + 2] = Math.min(255, data[i + 2] * 1.08 + 6);
  }
  ctx.putImageData(imageData, 0, 0);

  const sharpened = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < sharpened.data.length; i += 4) {
    sharpened.data[i] = Math.min(255, sharpened.data[i] * 1.05);
    sharpened.data[i + 1] = Math.min(255, sharpened.data[i + 1] * 1.03);
    sharpened.data[i + 2] = Math.min(255, sharpened.data[i + 2] * 1.03);
  }
  ctx.putImageData(sharpened, 0, 0);

  return canvas.toDataURL("image/jpeg", 0.85);
}

async function renderImages(dataUrl) {
  const original = await loadImage(dataUrl);
  imageA.src = dataUrl;
  splitA.src = dataUrl;
  const enhancedUrl = await enhanceImage(original);
  await loadImage(enhancedUrl);
  imageB.src = enhancedUrl;
  splitB.src = enhancedUrl;
  setResultState("ready");
  updateViewMode(currentView, { suppressStatus: true });
  setStatus("Enhancement ready.");
}

async function handleFile(file) {
  if (!file.type.startsWith("image/")) {
    handleError("Only image files are allowed.");
    return;
  }
  if (file.size > MAX_BYTES) {
    handleError("File exceeds the 10 MB limit.");
    return;
  }
  clearError();
  try {
    await maybeSimulateWeakNetwork();
  } catch (error) {
    toggleLoading(false);
    handleError(error.message);
    return;
  }
  setResultState("loading");
  toggleLoading(true);
  setStatus("Processing uploaded image...");
  try {
    const dataUrl = await readFileAsDataURL(file);
    await renderImages(dataUrl);
  } catch (error) {
    handleError(error.message);
  } finally {
    toggleLoading(false);
  }
}

fileInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }
  lastFile = file;
  handleFile(file);
});

retryButton.addEventListener("click", () => {
  if (lastFile) {
    handleFile(lastFile);
  }
});

splitRange.addEventListener("input", (event) => {
  updateSplitOverlay(event.target.value);
});

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const requested = button.dataset.view;
    updateViewMode(requested);
  });
});

["dragover", "dragenter"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragging");
  });
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragging");
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
  const file = event.dataTransfer.files?.[0];
  if (file) {
    lastFile = file;
    handleFile(file);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  updateSplitOverlay();
  updateViewMode(currentView);
});
