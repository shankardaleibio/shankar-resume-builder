# Shankar Resume Builder

A free, mobile-friendly resume/CV builder branded **By Shankar Dalei**.

## Features
- Manual resume editor with personal details, summary, experience, education, skills, projects, certifications, languages and additional information.
- 12 visual templates, including simple ATS-oriented layouts.
- Live resume preview.
- Browser-based PDF export through the print dialog (no paid API or server).
- Automatic local draft saving with `localStorage`.
- Installable Progressive Web App (PWA) with offline app-shell caching.
- Responsive glassmorphism spatial UI.

## Run locally
1. Extract the ZIP.
2. Open the folder in a code editor or serve it using a local static web server.
3. For PWA install/offline support, use HTTPS or `localhost`. Opening `index.html` directly with `file://` will still allow editing and print-to-PDF, but service workers cannot run.

## Deploy free with GitHub Pages
1. Create a GitHub repository named `shankar-resume-builder`.
2. Upload **all files and folders inside this project** to the repository root. Keep `index.html` at the root.
3. On GitHub, open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish. Your site will be:
   `https://YOUR-GITHUB-USERNAME.github.io/shankar-resume-builder/`
7. Open that HTTPS URL in Chrome on Android. Use the browser menu → **Install app** or **Add to Home screen**. The in-page Install app button may also appear when Chrome exposes the install prompt.

## Exporting a PDF
1. Fill in your details and select a template.
2. Tap **Export PDF**.
3. In Chrome's print dialog, choose **Save as PDF**.
4. Select A4 paper, default margins (the app uses print-specific A4 styling), and enable background graphics if you want template colors.
5. Save the PDF to your device.

## Important notes
- Resume data is stored only in the browser's local storage on the current device/browser profile. It is not synced to a cloud account and can be lost if browser site data is cleared.
- Use the same browser and deployed site to retrieve the local draft. Export a PDF or keep a separate backup if the information matters.
- PDF export uses the browser's print engine; layout can vary slightly between Chrome versions and printers. Review the exported PDF before applying.
- The app is manual-only: no AI writing, account system, cloud sync, database, or server-side storage.
- Google Fonts is an optional external font import. If offline, fallback system fonts are used.
- Do not enter sensitive identity numbers or information that an employer does not need.
