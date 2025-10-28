# 🧩 Image & PDF Merger Web App

A lightweight and privacy-focused **React + Tailwind** web app that lets users merge:
- 🖼️ Multiple **images into a single PDF**
- 📄 Multiple **PDFs (with selected pages)** into one combined file

All operations happen **client-side**, ensuring full privacy — no server uploads, no data stored.

---

## 🚀 Features

✅ **Image to PDF**
- Upload and preview multiple images  
- Reorder before merging  
- Convert and download as a single PDF  

✅ **PDF Page Merger**
- Upload multiple PDF files  
- View all pages as thumbnails  
- Select specific pages to include  
- Merge selected pages into one new PDF  
- Download instantly — processed in-browser  

---

## 🛠️ Tech Stack
- **Frontend:** React, Tailwind CSS  
- **PDF Tools:** `jspdf`, `pdf-lib`, `pdfjs-dist`  
- **File Handling:** FileSaver.js, HTML5 File API  
- **Extras (optional):** `react-dropzone`, `react-beautiful-dnd`

---

## ⚙️ Setup & Installation
```bash
# Clone repository
git clone https://github.com/your-username/image-pdf-merger.git
cd image-pdf-merger

# Install dependencies
npm install

# Run in development mode
npm run dev   # or npm start

# Build for production
npm run build
