# Advanced Google Hacking — ZBVK Semestral Project

Static web documentation and interactive security lab for **Fundamentals of Security in Communications (ZBVK / 440-2320/02)** at VSB - Technical University of Ostrava (FEI).

- **Topic**: Topic 1 — Advanced Google Hacking
- **Author**: Mehedi Toure (TOU0026)
- **Supervisor**: Ing. Filip Rezac, Ph.D. (`filip.rezac@vsb.cz`)
- **Hosting**: GitHub Pages (`https://mehedit.github.io/zbvk-google-hacking/`)

## Structure

- `index.html` — All 7 mandatory project sections (Title, Introduction, Current State of the Art, Detailed Description / Practical Demos / Evaluation, Own Opinion & Contribution, Conclusion, References).
- `styles.css` — Dual-theme stylesheet transitioning from Google Search light mode (Sections 1–3) to CRT phosphor terminal mode (Sections 4–5) and back to Google light mode (Sections 6–7).
- `app.js` — Scroll-driven 3-act theme switcher, binary matrix background (Sections 4–5 only), interactive 4-case-study terminal simulator, Google Dork Builder & Risk Analyzer, and `robots.txt` Exposure & Hardening Auditor.

## Local Preview

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in a browser.
