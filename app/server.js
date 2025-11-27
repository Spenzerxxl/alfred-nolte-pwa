import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// CORS für Frontend
app.use(cors());
app.use(express.json());

// Statische Dateien (React App)
app.use(express.static(path.join(__dirname, 'dist')));

// Upload-Konfiguration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = '/uploads/incoming/';
    
    // Prüfen ob Ordner existiert, sonst erstellen
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Originaler Dateiname mit Timestamp für Eindeutigkeit
    const timestamp = Date.now();
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    cb(null, `${timestamp}_${originalName}`);
  }
});

// Datei-Filter (nur PDFs)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Nur PDF-Dateien sind erlaubt!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB Limit
  }
});

// Upload-Endpoint
app.post('/api/upload', upload.array('files'), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Keine Dateien hochgeladen' });
    }

    const uploadedFiles = req.files.map(file => ({
      originalName: Buffer.from(file.originalname, 'latin1').toString('utf8'),
      filename: file.filename,
      size: file.size,
      path: file.path
    }));

    console.log(`✅ ${uploadedFiles.length} Datei(en) hochgeladen:`, uploadedFiles.map(f => f.originalName));

    res.json({
      success: true,
      message: `${uploadedFiles.length} Datei(en) erfolgreich hochgeladen`,
      files: uploadedFiles
    });

  } catch (error) {
    console.error('Upload-Fehler:', error);
    res.status(500).json({ 
      error: 'Server-Fehler beim Upload',
      details: error.message 
    });
  }
});

// Error-Handler für multer
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Datei zu groß! Maximum 50MB pro Datei.' });
    }
  }
  
  if (error.message === 'Nur PDF-Dateien sind erlaubt!') {
    return res.status(400).json({ error: error.message });
  }

  console.error('Unbekannter Fehler:', error);
  res.status(500).json({ error: 'Server-Fehler' });
});

// Alle anderen Routes → React App
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Alfred Nolte PWA Server läuft auf Port ${PORT}`);
  console.log(`📁 Upload-Ziel: /uploads/incoming/`);
});
