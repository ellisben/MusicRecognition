/** IMPORTING COMPONENTS */

import { initTitleBar }     from "./components/ui_components/titleBar.js";
import { searchInput }      from "./components/ui_components/searchInput.js";
import { fileUpload }       from "./components/ui_components/fileUpload.js";
import { renderResultCard } from "./components/ui_components/resultCard.js";
import { historyPanel }     from "./components/ui_components/historyPanel.js";
import { recogniseFile, recogniseUrl } from "./apiRouter.js";
import "./style.css";
import "./style-extras.css";

// ----------------------- Module-level state -------------------------------------.
let selectedFile = null;

// ----------------------- App initialization -------------------------------------

function initApp() {
  const app = document.getElementById("app");

  // --------------------- Title Bar ---------------------------------------
  const titleBar = initTitleBar({ title: "Music Recognition" });

  // --------------------- Main content wrapper ----------------------------
  const contentDiv = document.createElement("div");
  contentDiv.id = "content-div";

  // --------------------- Tab switcher ------------------------------------
  const tabBar = buildTabBar();

  // --------------------- drag & drop file upload ----------------
  const filePanel = document.createElement("div");
  filePanel.id = "panel-file";

  const uploader = fileUpload({
    // Updates the module-level selectedFile so handleFileRecognise can read it
    onFileSelected: (file) => {
      selectedFile = file;
    },
  });

  const identifyFileBtn = document.createElement("button");
  identifyFileBtn.className = "btn-primary identify-btn";
  identifyFileBtn.textContent = "Identify Song";
  identifyFileBtn.addEventListener("click", handleFileRecognise);

  filePanel.appendChild(uploader);
  filePanel.appendChild(identifyFileBtn);

  // --------------------- URL input ------------------------------
  const urlPanel = document.createElement("div");
  urlPanel.id = "panel-url";
  urlPanel.style.display = "none";

  const urlSectionLabel = document.createElement("p");
  urlSectionLabel.className = "section-label";
  urlSectionLabel.textContent = "Paste a direct link to an audio file (mp3, wav, etc.)";

  const urlInput = searchInput({
    placeholder: "https://example.com/audio.mp3",
    onInputKeyPress: (e, el) => { if (e.key === "Enter") handleUrlRecognise(el); },
    onButtonClick:   (_, el) => handleUrlRecognise(el),
  });

  urlPanel.appendChild(urlSectionLabel);
  urlPanel.appendChild(urlInput);

  // --------------------- Result area ---------------------------------------
  const resultArea = document.createElement("div");
  resultArea.id = "result-area";

  // --------------------- History panel -------------------------------------
  const history = historyPanel();

  // --------------------- Loading Spinner ---------------------------------------
  const spinner = buildSpinner();

  // --------------------- Assemble main content --------------------------------
  contentDiv.appendChild(tabBar);
  contentDiv.appendChild(filePanel);
  contentDiv.appendChild(urlPanel);
  contentDiv.appendChild(spinner);
  contentDiv.appendChild(resultArea);
  contentDiv.appendChild(history);

  app.appendChild(titleBar);
  app.appendChild(contentDiv);

  // --------------------- Tab switching logic --------------------------------
  tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBar.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("tab-btn--active"));
      btn.classList.add("tab-btn--active");
      const target = btn.dataset.tab;
      filePanel.style.display = target === "file" ? "block" : "none";
      urlPanel.style.display  = target === "url"  ? "block" : "none";
    });
  });
}

// ----------------------- Event handlers -------------------------------------

// ----------------- Handles the file-based recognition --------------------------------
async function handleFileRecognise() {
  const resultArea = document.getElementById("result-area");

  if (!selectedFile) {
    alert("Please select an audio file first.");
    return;
  }

  showSpinner(true);

  try {
    const data = await recogniseFile(selectedFile);
    renderResultCard(resultArea, data.result ?? null);

    if (data.status === "success" && data.result) {
      document.querySelector(".history-panel")?.refresh?.();
    }
  } catch (err) {
    console.error("File recognition failed:", err);
    renderResultCard(resultArea, null);
  } finally {
    showSpinner(false);
    selectedFile = null; // Reset after submission
  }
}

// ----------------- Handles the URL-based recognition --------------------------------
async function handleUrlRecognise(inputEl) {
  const url = inputEl.value.trim();
  const resultArea = document.getElementById("result-area");

  if (!url) return;

  showSpinner(true);

  try {
    const data = await recogniseUrl(url);
    renderResultCard(resultArea, data.result ?? null);

    if (data.status === "success" && data.result) {
      document.querySelector(".history-panel")?.refresh?.();
    }
  } catch (err) {
    console.error("URL recognition failed:", err);
    renderResultCard(resultArea, null);
  } finally {
    showSpinner(false);
    inputEl.value = "";
  }
}

// --------------------- UI helpers ---------------------------------------

function buildTabBar() {
  const bar = document.createElement("div");
  bar.className = "tab-bar";

  [{ label: "Upload File", tab: "file" }, { label: "Paste URL", tab: "url" }]
    .forEach(({ label, tab }, i) => {
      const btn = document.createElement("button");
      btn.className = `tab-btn${i === 0 ? " tab-btn--active" : ""}`;
      btn.dataset.tab = tab;
      btn.textContent = label;
      bar.appendChild(btn);
    });

  return bar;
}

function buildSpinner() {
  const el = document.createElement("div");
  el.id = "spinner";
  el.innerHTML = `<div class="spinner-ring"></div><p class="spinner-text">Identifying…</p>`;
  el.style.display = "none";
  return el;
}

function showSpinner(visible) {
  const spinner = document.getElementById("spinner");
  if (spinner) spinner.style.display = visible ? "flex" : "none";
}

document.addEventListener("DOMContentLoaded", initApp);