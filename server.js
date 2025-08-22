// server.js
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// asegurar uploads
const UPLOADS_DIR = path.join(__dirname, "public", "uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const safe = file.originalname.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9._-]/g, "");
        cb(null, `${Date.now()}_${safe}`);
    }
});
const upload = multer({
storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Solo imágenes"));
    cb(null, true);
}
});

// sqlite
const DB_FILE = path.join(__dirname, "base_datos.db");
const db = new sqlite3.Database(DB_FILE, (err) => {
    if (err) console.error("❌ Error abrir BD:", err.message);
    else console.log("✅ Conectado a SQLite:", DB_FILE);
});

// crear tabla
db.run(`
CREATE TABLE IF NOT EXISTS candidatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    foto TEXT,
    cargo TEXT CHECK(cargo IN ('personero','contralor')) NOT NULL,
    mensaje TEXT
)
`, (err) => { if (err) console.error("❌ Crear tabla:", err.message); });

// rutas

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// insertar con archivo (campo 'foto')
app.post("/postular", upload.single("foto"), (req, res) => {
    console.log("📥 /postular body:", req.body, "file:", req.file && req.file.filename);
    const { nombre, email, cargo, mensaje } = req.body;
    const cargoNorm = cargo ? cargo.toLowerCase().trim() : null;
    const fotoPath = req.file ? `/uploads/${req.file.filename}` : null;

if (!nombre || !email || !cargoNorm) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
}

const sql = `INSERT INTO candidatos (nombre,email,foto,cargo,mensaje) VALUES (?, ?, ?, ?, ?)`;
db.run(sql, [nombre, email, fotoPath, cargoNorm, mensaje || ""], function(err) {
    if (err) {
        console.error("❌ Error INSERT:", err.message);
        return res.status(500).json({ error: err.message });
    }
    console.log("✅ Insert ID:", this.lastID);
    return res.json({ message: "Candidato registrado", id: this.lastID, foto: fotoPath });
});
});

// listar todos
app.get("/candidatos", (req, res) => {
    db.all("SELECT * FROM candidatos ORDER BY id", [], (err, rows) => {
        if (err) { console.error("❌ SELECT:", err.message); return res.status(500).json({ error: err.message }); }
        res.json(rows);
    });
});

// listar por cargo
app.get("/candidatos/personero", (req, res) => {
    db.all("SELECT id,nombre,email,foto,mensaje FROM candidatos WHERE cargo='personero'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});
app.get("/candidatos/contralor", (req, res) => {
    db.all("SELECT id,nombre,email,foto,mensaje FROM candidatos WHERE cargo='contralor'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => console.log(`🚀 Server en http://localhost:${PORT}`));
