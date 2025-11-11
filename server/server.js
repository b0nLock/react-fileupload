const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const mime = require("mime-types");

const app = express();
const PORT = process.env.PORT || 3001;

// Папка для сохранения загруженных файлов
const UPLOAD_DIR = path.join(__dirname, "uploads");

// создаём папку, если нет
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// Разрешённые MIME-типы (изображения)
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/gif",
  "image/webp",
  // при желании можно добавить "image/svg+xml" и т.д.
]);

// Multer storage: уникальное имя файла
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // сохраняем с uuid + оригинальное расширение
    const ext =
      path.extname(file.originalname) ||
      "." + mime.extension(file.mimetype) ||
      "";
    const filename = `${Date.now()}-${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Ограничения
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB, поменяйте при необходимости
  },
  fileFilter: function (req, file, cb) {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error("Unsupported file type"), false);
    }
    cb(null, true);
  },
});

// Если фронтенд на другом origin — включите CORS. Если фронтенд на том же сервере, можно убрать.
app.use(cors());
// Статическая выдача загруженных файлов по пути /uploads
app.use("/uploads", express.static(UPLOAD_DIR));

// Обработчик upload (поле form-data: file)
app.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // ... внутри обработчика app.post("/upload", ...)
    const fileName = req.file.filename;
    // формируем абсолютный URL, чтобы фронтенд точно знал откуда брать картинку
    const protocol = req.headers["x-forwarded-proto"] || req.protocol; // поддержка proxy
    const host = req.get("host"); // например localhost:3001
    const filePath = `${protocol}://${host}/uploads/${fileName}`;

    res.json({
      fileName,
      filePath,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Простейший health endpoint
app.get("/", (req, res) => res.send("Upload server is running"));

// Глобальная обработка ошибок multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // multer-specific errors
    return res.status(400).json({ error: err.message });
  } else if (err) {
    return res.status(400).json({ error: err.message || "Unknown error" });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
