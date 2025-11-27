# 🎯 ALFRED NOLTE PWA - PROJEKTDEFINITION V1

**Projekt:** Alfred Nolte Wissensdatenbank PWA (MVP)  
**Domain:** app.frankrath.com  
**Zweck:** Firmen-Wissensdatenbank für Alfred Nolte GmbH  
**Erstellt:** 12.06.2025  
**Status:** Phase 1 - PWA implementiert und deployed

## 📱 FUNKTIONEN

1. **Wissensabfrage:** Text + Spracheingabe → n8n Webhook  
2. **PDF-Upload:** Multi-File Drag&Drop → Gateway-Integration  
3. **Mobile + Desktop:** Touch-optimiert, responsive Design  

## 🏗️ ARCHITEKTUR

/home/frank/alfred-nolte-pwa/
├── app/                 # PWA Source Code
├── uploads/
│   ├── incoming/        # Upload-Ziel
│   └── processed/       # Nach Verarbeitung
└── docs/               # Diese Dokumentation

## 🔗 INTEGRATION

- **Query-Webhook:** https://rag-workflow.frankrath.com/webhook/nolte-gateway  
- **Upload-Gateway:** Gleicher Webhook mit intent: 'upload'  
- **Container:** alfred-nolte-pwa-production  

## ✅ STATUS

- ✅ Phase 1: PWA deployed unter app.frankrath.com  
- ⏳ Phase 2: Upload-Backend für Gateway-Integration  
- ⏳ Phase 3: File Watcher für Workflow-Integration  

**Bei Änderungen: README-v2.md erstellen!**
