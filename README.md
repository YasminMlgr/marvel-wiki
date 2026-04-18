# 🕷️ Marvel Wiki — SE 3355 Midterm Project

A **Marvel Universe Wiki** built with React + Tailwind CSS, consuming a free public Superhero API.

## 🚀 Live Demo
Deploy to Vercel with one click — see below.

## 📋 Features
| Feature | Details |
|---|---|
| **Home Page** | Animated hero banner, live character count stats, featured characters |
| **Heroes Page** | All Marvel heroes — search by name, filter by alignment, sort by stat, pagination |
| **Villains Page** | All Marvel villains — search & sort by threat level |
| **Detail Page** | `/hero/:id` — animated powerstats, full biography, appearance, connections |
| **Compare Page** | Head-to-head powerstat comparison with winner detection |

## 🛠️ Tech Stack
- **React** (Vite) — function components + hooks (`useState`, `useEffect`, `useMemo`)
- **React Router DOM** — client-side routing with dynamic routes
- **Tailwind CSS v3** — utility-first styling
- **Superhero API** — `https://akabab.github.io/superhero-api/api/` (free, no auth)

## 📁 Project Structure
```
src/
├── components/
│   ├── Navbar.jsx        # Sticky navigation bar
│   ├── Footer.jsx        # Footer with attribution
│   ├── HeroCard.jsx      # Reusable character card
│   ├── SearchBar.jsx     # Search input component
│   └── LoadingError.jsx  # Loading spinner + error state
├── pages/
│   ├── Home.jsx          # Landing page
│   ├── Heroes.jsx        # Heroes listing page
│   ├── Villains.jsx      # Villains listing page
│   ├── HeroDetail.jsx    # Character detail page (/hero/:id)
│   └── Compare.jsx       # Head-to-head comparison
├── services/
│   └── api.js            # All API fetch + filter/search/sort logic
├── App.jsx               # Router + layout
├── main.jsx              # Entry point
└── index.css             # Global styles + Tailwind
```

## ⚡ Getting Started

```bash
npm install
npm run dev
```

## 🌐 Deploy to Vercel
1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import repo
3. Framework: **Vite** — Deploy!

> `vercel.json` is already configured for SPA routing.

## 📡 API Reference
- `GET /all.json` — All 731 superheroes
- `GET /id/{id}.json` — Single hero by ID
- No authentication required · Free · CORS enabled

## ✅ Rubric Coverage
| Criteria | Implementation |
|---|---|
| API Integration | `src/services/api.js` — fetch, loading states, error handling |
| React Architecture | Function components, hooks, props, separated concerns |
| Routing & Navigation | React Router, dynamic `/hero/:id`, Navbar |
| Code Quality | Meaningful names, comments, clean structure |
| Creativity | Compare feature, animated stats, dark Marvel theme |
