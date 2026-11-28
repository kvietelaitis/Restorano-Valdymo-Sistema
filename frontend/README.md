# Smuklė – naudotojo sąsaja

React 19 + Vite + Tailwind CSS 4. Visa dokumentacija – [pagrindiniame README](../README.md#naudotojo-sąsaja-3-lab).

```bash
npm install
npm run dev     # http://localhost:5173, /api -> http://localhost:8080
npm run build   # dist/
```

Struktūra:

- `src/components/ui/` – baziniai komponentai (mygtukas, kortelė, laukai, modalas, ženkliukai)
- `src/components/` – Header, Footer, krepšelis, iliustracijos
- `src/pages/` – langai
- `src/lib/api.js` – REST API klientas (JWT, automatinis žetono atnaujinimas)
