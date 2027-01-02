# Nexa Food Management

A production management system for Nexa Food, built from `Nexa food (4).xlsx`.

The interface uses a dark Nexa Food menu, a mist background, and pine green accents. Screens cover:

- Dashboard greeting, order cards, and packs by day
- Orders and order line detail
- Daily production log
- Raw material need in kilograms
- Purchase records
- Finished goods with and without labels
- Dispatch loads and container fill
- Order history snapshots
- Combined reports, daily matrix, and packs by day
- Menu tab visibility in Settings

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app stores data in a local PGlite database under `.pglite/`. On first start it creates the schema and seeds the current workbook figures.

## Calculations

- MOQ = cartons × packs per carton
- Production = sum of production log totals for the same product and pack size
- Remaining = MOQ − production
- Production kg = pack size (g) × total count / 1000
- Wastage kg = raw materials kg − production kg
- Need kg = packs × pack size (g) / 1000
- Load packs = cartons loaded × packs per carton
