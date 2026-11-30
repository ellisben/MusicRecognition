/* --------------- FileUpload Component --------------- */

import "./fileUpload.css";

export function fileUpload({ onFileSelected }) {
  const wrapper = document.createElement("div");
  wrapper.className = "upload-wrapper card";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "audio/*";
  fileInput.id = "audio-file-input";
  fileInput.style.display = "none";

  // Visible drop zone
  const dropZone = document.createElement("div");
  dropZone.className = "drop-zone";
  dropZone.setAttribute("role", "button");
  dropZone.setAttribute("tabindex", "0");
  dropZone.setAttribute("aria-label", "Upload audio file");

  dropZone.innerHTML = `
    <div class="drop-icon"></div>
    <p class="drop-label">Drop audio file here</p>
    <p class="drop-sub">or <span class="drop-browse">browse files</span></p>
    <p class="drop-formats">mp3 · wav · ogg · m4a · flac · aac</p>
  `;

  // Label to show the selected file name
  const fileNameDisplay = document.createElement("p");
  fileNameDisplay.className = "file-name-display";
  fileNameDisplay.style.display = "none";

  // -- Event handlers -------------------------------

  // Click or keypress on drop zone opens file dialog
  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") fileInput.click();
  });

  // Handle file picked via the native dialog
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (file) handleFile(file);
  });

  // highlight the drop zone
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });

  // remove highlight
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drag-over");
  });

  // extract and handle the file
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  function handleFile(file) {
    if (!file.type.startsWith("audio/")) {
      fileNameDisplay.textContent = "⚠ Please select an audio file.";
      fileNameDisplay.style.display = "block";
      fileNameDisplay.classList.add("file-name-error");
      return;
    }

    // Show selected file name in the UI
    fileNameDisplay.textContent = `✓ ${file.name}`;
    fileNameDisplay.style.display = "block";
    fileNameDisplay.classList.remove("file-name-error");

    // Notify the parent component
    if (typeof onFileSelected === "function") {
      onFileSelected(file);
    }
  }

  wrapper.appendChild(dropZone);
  wrapper.appendChild(fileNameDisplay);
  wrapper.appendChild(fileInput);

  return wrapper;
}
