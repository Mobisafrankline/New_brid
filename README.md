# New Brid Livestock Feeds & Agrovet

7-page web application and SQLite-backed booking system for **New Brid Livestock Feeds**, located in **Pinewood, Nakuru, Kenya**.

## Features & 7 Pages
1. **Home (`/`)** — Overview of Pinewood depot, Kenyan feed categories, fast-moving feeds, ration preview, and farmer testimonials.
2. **All Feeds (`/feeds`)** — Searchable, filterable catalog covering Dairy & Beef Cattle, Layers & Chicks, Broilers & Improved Kienyeji, Pigs, Dairy Goats & Sheep, Rabbits, Tilapia Fish, Guard Dogs, Boma Rhodes & Lucerne Hay, Molasses, Raw Materials, and Minerals.
3. **Agrovet & Care (`/agrovet`)** — Dewormers, acaricides, mastitis hygiene, solar-backed 2–8°C cold-chain vaccine pickups, and Nakuru preventive care calendar.
4. **Ration Calculator (`/feeding-guides`)** — Interactive daily intake, monthly bag, and KES budget calculator with one-click cart export into the booking wizard + poultry feeding stage roadmap.
5. **Booking & Track System (`/book`)** — Multi-mode booking (Pinewood Express Pickup, Nakuru Farm Delivery, Vet & Nutrition Consult, Bulk & Custom Milling) with live SQLite slot capacity checking, automatic wholesale tier discounts (5% at 10+ bags, 9% at 50+ bags), transparent zone delivery pricing, printable receipts (`NB-YYYY-XXXX`), and live booking lookup, rescheduling & status tracking.
6. **Wholesale & Delivery (`/wholesale`)** — Commercial/cooperative rate tiers, Nakuru County corridor delivery rates & free-delivery thresholds, and persistent quote inquiry form.
7. **Pinewood & Contact (`/about`)** — Pinewood, Nakuru landmark map, operating hours, direct inquiry form, and farmer FAQs.

## Scripts
- `npm run dev` — Starts unified Express + Vite dev server (`http://localhost:3000`) with SQLite database (`data/newbrid.sqlite`).
- `npm run build` — Runs TypeScript check (`tsc --noEmit`) and builds production static assets into `dist/`.
- `npm start` — Serves production build (`dist/`) + `/api/*` REST API on `http://localhost:3000`.
- `npm test` — Runs automated Node test suite (`tests/booking.test.mjs`) against in-memory SQLite.
