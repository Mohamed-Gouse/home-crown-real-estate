# Home Crown Real Estate

A modern real estate website built with **Vite** and **React**, for the brand **Home Crown Real Estate**. It consumes your existing API for **properties** and **off-plan** listings.

## Features

- **Home** – Hero, featured properties, off-plan section, and CTA
- **Properties** – List with optional type filter, property cards, detail page
- **Off-Plan** – List and detail pages for off-plan developments
- **Contact** – Contact form and company info
- Responsive layout, sticky header, mobile menu
- Configurable API base URL via environment variable

## Tech Stack

- React 18 + TypeScript
- Vite 6
- React Router 6
- CSS (no UI framework; custom design system with CSS variables)

## Getting Started

### Prerequisites

- Node.js 18+
- Your backend API running (properties and off-plan endpoints)

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### API configuration

The app expects:

1. **Base URL** – Set in `.env`:

   ```env
   VITE_API_BASE_URL=https://your-api.com
   ```

   If omitted, it defaults to `/api` (same-origin).

2. **Endpoints** – By default the app calls:

   - `GET {baseURL}/properties` – list properties (optional query: `page`, `limit`, `type`, `minPrice`, `maxPrice`)
   - `GET {baseURL}/properties/:id` – single property
   - `GET {baseURL}/off-plan` – list off-plan (optional: `page`, `limit`)
   - `GET {baseURL}/off-plan/:id` – single off-plan project

   Endpoint paths can be changed in `src/config/api.ts`.

3. **Response shape** – The app supports:

   - **Array**: `[{ id, title, price, ... }]`
   - **Wrapped**: `{ data: [{ id, title, price, ... }], total?, page?, limit? }`

   Single resource: either the object directly or `{ data: { ... } }`.

   Types are in `src/types/index.ts`; extend or adjust to match your API (e.g. `id`, `title`, `price`, `images`, `location`, `bedrooms`, `bathrooms`, `area`, `type` for properties; `id`, `name`, `developer`, `location`, `startingPrice`, `completionDate`, `images`, `amenities` for off-plan).

### Build for production

```bash
npm run build
```

Output is in `dist/`. Preview:

```bash
npm run preview
```

## Project structure

```
src/
  config/api.ts      # API base URL and endpoint paths
  services/api.ts    # fetch functions for properties & off-plan
  types/index.ts     # Property, OffPlan, API response types
  components/        # Layout, Header, Footer, PropertyCard, OffPlanCard
  pages/             # Home, Properties, PropertyDetail, OffPlan, OffPlanDetail, Contact, NotFound
  App.tsx            # Routes
  main.tsx           # Entry
  index.css          # Global styles and design tokens
```

## Placeholder images

If your API does not return image URLs, cards and detail pages show a “No image” placeholder. You can:

- Add images to `public/` (e.g. `placeholder-property.jpg`) and reference them in the API or in the code, or
- Ensure your API returns `images` (array of URLs) for each property/off-plan item.

## Customization

- **Branding**: Update `index.html` title and meta, and the logo text in `Header.tsx` and `Footer.tsx`.
- **Colors/fonts**: Edit CSS variables in `src/index.css` (e.g. `--accent`, `--font-display`, `--font-sans`).
- **Contact form**: The form in `Contact.tsx` only sets local state on submit; wire it to your backend or a form service (e.g. Formspree, custom API).

---

© Home Crown Real Estate
