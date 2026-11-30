import "./historyPanel.css";
import { getHistory, deleteHistory } from "../../apiRouter.js";

export function historyPanel() {
  const panel = document.createElement("div");
  panel.className = "history-panel card";

  // ------------ Header with title and refresh button ------------------------------
  const header = document.createElement("div");
  header.className = "history-header";
  header.innerHTML = `<h3 class="history-title">Recognition History</h3>`;

  // Refresh button to manually reload the list
  const refreshBtn = document.createElement("button");
  refreshBtn.className = "btn-ghost history-refresh";
  refreshBtn.textContent = "↻ Refresh";
  refreshBtn.addEventListener("click", loadHistory);
  header.appendChild(refreshBtn);

  // ------------ Scrollable list ------------------------------
  const listEl = document.createElement("div");
  listEl.className = "history-list";

  panel.appendChild(header);
  panel.appendChild(listEl);

  // ------------ LOAD HISTORY FROM SERVER -------------------------

  async function loadHistory() {
    listEl.innerHTML = `<p class="history-loading">Loading…</p>`;

    try {
      const records = await getHistory();

      if (records.length === 0) {
        listEl.innerHTML = `<p class="history-empty">No recognitions yet. Try identifying a song!</p>`;
        return;
      }

      listEl.innerHTML = "";
      records.forEach((record) => listEl.appendChild(buildRow(record)));
    } catch (err) {
      listEl.innerHTML = `<p class="history-error">Failed to load history.</p>`;
      console.error("History load error:", err);
    }
  }

  function buildRow(record) {
    const row = document.createElement("div");
    row.className = "history-row";
    row.dataset.id = record.id;

    // Album cover thumbnail (or placeholder if not available)
    const thumb = record.album_cover
      ? `<img class="history-thumb" src="${record.album_cover}" alt="${record.song_name}" loading="lazy">`
      : `<div class="history-thumb history-thumb--placeholder">♫</div>`;

    // Format the timestamp into a string
    const date = new Date(record.recognised_at);
    const dateStr = isNaN(date)
      ? record.recognised_at
      : date.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });

    row.innerHTML = `
      ${thumb}
      <div class="history-row-meta">
        <p class="history-row-title">${record.song_name}</p>
        <p class="history-row-artist">${record.artist}</p>
        <p class="history-row-date">${dateStr}</p>
      </div>
      <button class="history-delete-btn" aria-label="Delete record" title="Remove from history">✕</button>
    `;

    // Delete button handler
    row.querySelector(".history-delete-btn").addEventListener("click", async () => {
      try {
        await deleteHistory(record.id);
        row.classList.add("history-row--removing");
        // Wait for CSS transition to finish before removing from DOM
        row.addEventListener("transitionend", () => row.remove(), { once: true });
      } catch (err) {
        console.error("Delete error:", err);
      }
    });

    return row;
  }

  // Fetch history immediately when the panel is first created
  loadHistory();

  // Expose a public refresh method so main.js can call it after a new recognition
  panel.refresh = loadHistory;

  return panel;
}
