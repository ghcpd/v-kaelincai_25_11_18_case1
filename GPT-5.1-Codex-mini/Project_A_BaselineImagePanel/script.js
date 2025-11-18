const fileInput = document.getElementById("file-input");
const statusEl = document.getElementById("status");
const previewContainer = document.getElementById("preview-container");
const previewImage = document.getElementById("preview-image");
const emptyState = document.getElementById("empty-state");
const clearPreview = document.getElementById("clear-preview");
const resetButton = document.getElementById("status-reset");
const MAX_BYTES = 10 * 1024 * 1024;

function updateStatus(message, variant = "neutral") {
  statusEl.textContent = message;
  statusEl.dataset.status = variant;
}

function showError(text) {
  previewContainer.hidden = true;
  emptyState.hidden = false;
  updateStatus(text, "error");
}

function resetPreview() {
  fileInput.value = "";
  emptyState.hidden = false;
  previewImage.removeAttribute("src");
  previewContainer.hidden = true;
  updateStatus("Awaiting image upload...");
}

function handleFile(file) {
  if (!file) {
    return resetPreview();
  }

  if (!file.type.startsWith("image/")) {
    showError("Only image files are allowed.");
    return;
  }

  if (file.size > MAX_BYTES) {
    showError("File is too large (10MB max). Please choose a smaller file.");
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    previewImage.onload = () => {
      emptyState.hidden = true;
      previewContainer.hidden = false;
      updateStatus("Image ready for baseline review.");
    };
    previewImage.onerror = () => {
      showError("Image could not be rendered.");
    };
    previewImage.src = reader.result;
  };
  reader.onerror = () => {
    showError("An unexpected error occurred while reading the file.");
  };
  reader.readAsDataURL(file);
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  handleFile(file);
});

clearPreview.addEventListener("click", resetPreview);
resetButton.addEventListener("click", resetPreview);

window.addEventListener("DOMContentLoaded", () => {
  updateStatus("Awaiting image upload...");
});
