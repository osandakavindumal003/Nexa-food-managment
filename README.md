# Nexa Food Management

A new production management system for Nexa Food, built from `Nexa food (4).xlsx`.

The interface uses a dark Nexa Food menu and a light operations workspace. It replaces the workbook with live screens for:

- Korean Order and Dabulla Veggies carton plans
- Production logging, including labelled / unlabelled packs, finished kg, and wastage
- Combined production report against MOQ
- Daily production report by product
- Load records and Dabulla dispatch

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
- Without production = MOQ − production
- Production kg = pack size (g) × total count / 1000
- Wastage kg = raw materials kg − production kg
- Load packs = cartons loaded × packs per carton
