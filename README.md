# Brahma Vaivarta Puran — Two-Repo Upload Guide

1. **Upload these 2 PDFs to `radhanamejapcounter-svg/mass-downloader` (main branch root):**
   - `Brahma-Vaivarta-Puran-Bangla-Digital-1.pdf` (pages 1–506)
   - `Brahma-Vaivarta-Puran-Bangla-Digital-2.pdf` (pages 507–1073)

2. **Unzip this code package directly into `Lalu-Chotopushu-main` root (replace existing files where asked):**
   - `bhagavatam.js` (points Digital PDF to `mass-downloader`)
   - `sanjeevani.js` (adds `হিন্দী লুকান` / `হিন্দী দেখান` toggle)
   - `index.html` (loads `bvp-ebook.js`)
   - `bvp-ebook.js`
   - `cover-bvp-gp.jpg`
   - `bvp-book/` (`index.json`, `k1.json`–`k4.json`)
