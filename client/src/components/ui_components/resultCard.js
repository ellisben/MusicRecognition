import "./resultCard.css";

export function renderResultCard(container, result) {
  // Remove any previous result card
  const existing = container.querySelector(".result-card");
  if (existing) existing.remove();

  const card = document.createElement("div");
  card.className = "result-card card";

  if (!result) {
    // No match found by audD
    card.innerHTML = `
      <div class="result-not-found">
        <span class="result-not-found-icon">✕</span>
        <p>No song recognised. Try a clearer audio sample.</p>
      </div>
    `;
    container.appendChild(card);
    return;
  }

  // Pull out artwork URL from Apple Music data
  const artwork = result.apple_music?.artwork?.url?.replace("{w}x{h}bb", "300x300bb") || null;

  // streaming links
  const appleUrl   = result.apple_music?.url   || null;
  const spotifyUrl = result.spotify?.external_urls?.spotify || null;

  card.innerHTML = `
    <div class="result-inner">
      ${artwork
        ? `<img class="result-artwork" src="${artwork}" alt="Album cover for ${result.album || result.title}">`
        : `<div class="result-artwork-placeholder">♫</div>`
      }
      <div class="result-meta">
        <p class="result-label">Now Identified</p>
        <h2 class="result-title">${result.title}</h2>
        <p class="result-artist">${result.artist}</p>
        ${result.album    ? `<p class="result-album">${result.album}</p>` : ""}
        ${result.release_date ? `<p class="result-date">${result.release_date}</p>` : ""}
        <div class="result-links">
          ${appleUrl   ? `<a class="result-link result-link--apple"   href="${appleUrl}"   target="_blank" rel="noopener">Apple Music</a>` : ""}
          ${spotifyUrl ? `<a class="result-link result-link--spotify" href="${spotifyUrl}" target="_blank" rel="noopener">Spotify</a>` : ""}
        </div>
      </div>
    </div>
  `;

  container.appendChild(card);
}
