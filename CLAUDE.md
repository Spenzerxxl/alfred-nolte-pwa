# CLAUDE.md - Alfred Nolte PWA

## Projekt-Übersicht

**Alfred Nolte PWA** ist eine Wissensdatenbank-Anwendung mit KI-gestützter Abfrage und PDF-Upload-Funktionalität.

- **Production-URL**: https://app.frankrath.com
- **Tech-Stack**: Express.js Backend + React Frontend (Vite + Tailwind CSS)
- **Node-Version**: >= 18

## Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│                     app/src/App.jsx                             │
│         Tab-Navigation: Wissensabfrage | Upload                 │
└───────────────┬─────────────────────────────┬───────────────────┘
                │                             │
                │ Query (GET)                 │ Upload (POST)
                ▼                             ▼
┌───────────────────────────┐   ┌─────────────────────────────────┐
│   n8n Webhook Gateway     │   │      Express.js Backend         │
│ rag-workflow.frankrath.com│   │         server.js               │
│   /webhook/nolte-gateway  │   │       /api/upload               │
└───────────────┬───────────┘   └───────────────┬─────────────────┘
                │                               │
                ▼                               ▼
┌───────────────────────────┐   ┌─────────────────────────────────┐
│      RAG API Server       │   │    Upload-Verzeichnis           │
│       Port 8123           │   │    /uploads/incoming            │
└───────────────────────────┘   └─────────────────────────────────┘
```

### Komponenten

| Komponente | Pfad | Beschreibung |
|------------|------|--------------|
| Express Server | `server.js` | Backend mit Upload-API, Health-Check, Static-File-Serving |
| React App | `app/src/App.jsx` | Frontend mit Tab-Navigation |
| Build-Output | `app/dist/` | Kompiliertes Frontend (Vite) |

### API-Endpunkte

| Methode | Endpoint | Beschreibung |
|---------|----------|--------------|
| GET | `/api/health` | Health-Check |
| POST | `/api/upload` | PDF-Upload (max. 50MB, max. 10 Dateien) |
| GET | `https://rag-workflow.frankrath.com/webhook/nolte-gateway?query=...` | KI-Wissensabfrage |

## Wichtige Befehle

### Root-Verzeichnis

```bash
# Backend starten (Production)
npm start

# Frontend bauen
npm run build
```

### Frontend (app/)

```bash
cd app

# Entwicklungsserver starten
npm run dev

# Production-Build erstellen
npm run build

# Preview des Builds
npm run preview
```

### Docker

```bash
# Image bauen
docker build -t alfred-nolte-pwa .

# Container starten
docker run -p 80:80 -v /uploads:/uploads alfred-nolte-pwa
```

## Projektstruktur

```
alfred-nolte-pwa/
├── server.js              # Express Backend
├── package.json           # Backend-Dependencies
├── Dockerfile             # Production-Container
├── app/
│   ├── src/
│   │   ├── App.jsx        # Haupt-React-Komponente
│   │   ├── main.jsx       # React Entry-Point
│   │   └── index.css      # Tailwind-Styles
│   ├── public/            # Static Assets, PWA-Manifest
│   ├── dist/              # Build-Output
│   ├── package.json       # Frontend-Dependencies
│   ├── vite.config.js     # Vite-Konfiguration
│   └── tailwind.config.js # Tailwind-Konfiguration
└── CLAUDE.md              # Diese Datei
```

## Code-Stil & Konventionen

### Allgemein

- **Sprache**: Deutsche UI-Texte, englischer Code
- **Framework**: React mit funktionalen Komponenten und Hooks
- **Styling**: Tailwind CSS (Utility-First)

### React-Konventionen

- `React.memo()` für Performance-Optimierung bei Child-Komponenten
- `useCallback()` für stabile Funktionsreferenzen
- Komponenten außerhalb der App-Funktion definieren (verhindert Re-Creation)
- DisplayName für Debugging setzen

### Beispiel-Pattern (aus App.jsx)

```jsx
// Komponente außerhalb definieren, memo verwenden
const SearchInput = React.memo(({ query, setQuery, onSubmit }) => {
  // useCallback für Event-Handler
  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    onSubmit()
  }, [onSubmit])

  return <form onSubmit={handleSubmit}>...</form>
})

SearchInput.displayName = 'SearchInput'
```

### Backend-Konventionen (server.js)

- Multer für File-Uploads mit Filename-Sanitization
- Deutsche Umlaute (äöüß) werden unterstützt
- PDF-Only Filter
- Error-Handler für Multer-Errors

### Dateinamen

- React-Komponenten: PascalCase (z.B. `SearchInput`)
- Funktionen: camelCase (z.B. `handleSubmit`)
- CSS-Klassen: Tailwind Utilities

## Features

1. **Wissensabfrage**: Natürlichsprachliche Suche mit KI-Antwort und Quellenangabe
2. **Spracheingabe**: Web Speech API für deutsche Spracheingabe
3. **PDF-Upload**: Drag & Drop, Progress-Anzeige, Multi-File-Support
4. **PWA**: Installierbar, Service Worker, Offline-fähig

## Wichtige Hinweise

- Upload-Verzeichnis: `/uploads/incoming` (muss gemountet werden in Docker)
- Max. Dateigröße: 50MB
- Erlaubte Dateitypen: Nur PDF
- Default-Port: 80
