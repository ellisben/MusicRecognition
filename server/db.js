import fs   from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH   = path.join(__dirname, "history.json");

// ----------------- IN MEMORY STORE -----------------
let store = { nextId: 1, records: [] };

function load() {
  if (fs.existsSync(DB_PATH)) {
    try {
      store = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    } catch (err) {
      console.warn("Could not parse history.json — starting fresh.", err.message);
      store = { nextId: 1, records: [] };
    }
  }
}

// ------------------ PERSISTENCE -----------------
function persist() {
  fs.writeFileSync(DB_PATH, JSON.stringify(store, null, 2), "utf-8");
}

// ------------------ INITIALISATION ------------------
export function initDb() {
  load();
  console.log(`JSON database ready — ${store.records.length} record(s) loaded.`);
}

// ----------------- SAVING RECORDS -----------------
export function saveRecognition(songName, artist, albumCover) {
  const record = {
    id:            store.nextId++,
    song_name:     songName,
    artist:        artist,
    album_cover:   albumCover,
    recognised_at: new Date().toISOString(),
  };

  // Add to the front so newest entries come first
  store.records.unshift(record);
  persist();
}

// ----------------- Fetch all history records -----------------
export function getHistory() {
  return store.records;
}

// ----------------- Delete a single record by ID -----------------
export function deleteRecognition(id) {
  store.records = store.records.filter((r) => r.id !== id);
  persist();
}