const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 80;

// Upload directory
const uploadDir = '/uploads/incoming';

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Function to properly decode and sanitize filename
function sanitizeFilename(filename) {
  try {
    // First decode the filename properly from UTF-8
    let decodedName;
    
    // Check if it's already properly decoded
    if (filename.includes('Ã¶')) {
      // This is UTF-8 bytes interpreted as Latin-1, we need to fix it
      const buffer = Buffer.from(filename, 'latin1');
      decodedName = buffer.toString('utf8');
    } else {
      decodedName = filename;
    }
    
    // Now sanitize while keeping German characters
    return decodedName
      .replace(/[<>:"/\|?*]/g, '_')  // Windows forbidden characters
      .replace(/[\x00-\x1f\x80-\x9f]/g, '_')  // Control characters  
      .replace(/^\.+/, '')  // Leading dots
      .replace(/\.+$/, '')  // Trailing dots
      .replace(/\s+/g, '_')  // Multiple spaces to single underscore
      .trim();
  } catch (error) {
    console.log('Filename encoding error, using fallback:', error.message);
    // Fallback: just replace problematic characters
    return filename.replace(/[^a-zA-Z0-9äöüßÄÖÜ.-]/g, '_');
  }
}

// Multer for file uploads with proper encoding
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const cleanName = sanitizeFilename(file.originalname);
    console.log(`Original: ${file.originalname} → Cleaned: ${cleanName}`);
    cb(null, `${timestamp}_${cleanName}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Nur PDF-Dateien sind erlaubt'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 10
  }
});

// Body parsing with proper encoding
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Upload API endpoint
app.post('/api/upload', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Keine Dateien empfangen'
      });
    }

    const results = req.files.map(file => ({
      originalName: file.originalname,
      filename: file.filename,
      size: file.size,
      uploadTime: new Date().toISOString()
    }));

    console.log(`${results.length} PDF(s) hochgeladen:`);
    results.forEach(f => console.log(`  ${f.originalName} → ${f.filename}`));

    res.json({
      success: true,
      message: `${results.length} Datei(en) erfolgreich hochgeladen`,
      files: results
    });

  } catch (error) {
    console.error('Upload-Fehler:', error);
    res.status(500).json({
      success: false,
      error: 'Server-Fehler beim Upload'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uploadDir: uploadDir
  });
});

// Error handling
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'Datei zu groß (max. 50MB)'
      });
    }
  }
  
  if (error.message === 'Nur PDF-Dateien sind erlaubt') {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }

  console.error('Server-Fehler:', error);
  res.status(500).json({
    success: false,
    error: 'Server-Fehler'
  });
});

// Serve React app (static files)
app.use(express.static(path.join(__dirname, 'app/dist')));

// Fallback to React app for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'app/dist/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Alfred Nolte PWA läuft auf Port ${PORT}`);
  console.log(`Upload-Verzeichnis: ${uploadDir}`);
});
