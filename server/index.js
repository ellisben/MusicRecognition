// -------------------------- INDEX.JS --------------------------

import express from "express";
import multer from "multer";
import axios from "axios";
import FormData from "form-data";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { initDb, saveRecognition, getHistory, deleteRecognition } from "./db.js";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

// Serve the compiled Vite client from /dist when deployed
app.use(express.static(path.join(__dirname, "../client/dist")));

// Initialise the SQLite database on startup
initDb();

// ------------------- POST /recognise/file -------------------
app.post("/recognise/file", upload.single("audio"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No audio file provided" });
  }

  try {
    const form = new FormData();
    form.append("api_token", process.env.AUDD_API_KEY);
    form.append("return", "apple_music,spotify");
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const response = await axios.post("https://api.audd.io/", form, {
      headers: form.getHeaders(),
    });

    const result = response.data;

    // Persist a successful recognition to the history database
    if (result.status === "success" && result.result) {
      const song = result.result;
      // Apple Music artwork URLs use a template – replace with a fixed 300×300 size
      const albumCover =
        song.apple_music?.artwork?.url?.replace("{w}x{h}bb", "300x300bb") ||
        null;
      saveRecognition(song.title, song.artist, albumCover);
    }

    res.json(result);
  } catch (error) {
    console.error("Recognition error (file):", error.message);
    res.status(500).json({ error: "Failed to recognise audio file" });
  }
});

//------------------- POST /recognise/url ------------------
app.post("/recognise/url", async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: "No URL provided" });
  }

  try {
    const form = new FormData();
    form.append("api_token", process.env.AUDD_API_KEY);
    form.append("return", "apple_music,spotify");
    form.append("url", url);

    const response = await axios.post("https://api.audd.io/", form, {
      headers: form.getHeaders(),
    });

    const result = response.data;

    // Persist a successful recognition to the history database
    if (result.status === "success" && result.result) {
      const song = result.result;
      const albumCover =
        song.apple_music?.artwork?.url?.replace("{w}x{h}bb", "300x300bb") ||
        null;
      saveRecognition(song.title, song.artist, albumCover);
    }

    res.json(result);
  } catch (error) {
    console.error("Recognition error (url):", error.message);
    res.status(500).json({ error: "Failed to recognise audio URL" });
  }
});

// -------------------- GET /history --------------------
app.get("/history", (req, res) => {
  try {
    const records = getHistory();
    res.json(records);
  } catch (error) {
    console.error("History fetch error:", error.message);
    res.status(500).json({ error: "Failed to retrieve history" });
  }
});

// ---------------------- DELETE /history/:id ----------------------
app.delete("/history/:id", (req, res) => {
  try {
    deleteRecognition(Number(req.params.id));
    res.json({ success: true });
  } catch (error) {
    console.error("History delete error:", error.message);
    res.status(500).json({ error: "Failed to delete history entry" });
  }
});

app.listen(PORT, () => {
  console.log(`Music Recognition Server running at http://localhost:${PORT}`);
});
