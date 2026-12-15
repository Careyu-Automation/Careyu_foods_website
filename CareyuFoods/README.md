# CAREYU FOODS

Retail shop for Cornista freeze-dried sweet corn, plus trade enquiries for Milky Mist and Al Hafa. Unknowns stay as placeholders in `lib/siteConfig.ts` (`[FSSAI NO.]`, `[GSTIN]`, `[PHONE]`, `[EMAIL]`, `[STREET ADDRESS]`, `[CAPACITY]`, `[MOQ]`, `[DELIVERY AREA]`, `[DAYS]`, `[SHIPPING CHARGE]`, `[TRADE PRICE]`).

Pack art in `public/images/pouches` is a stand-in. Replace those SVGs with the real pack files and keep the same names, or change the paths in `lib/catalog.ts`.

## Run locally

```bash
docker compose up -d
copy .env.example .env
# set AUTH_SECRET, SEED_OWNER_PASSWORD, SEED_STOCKIST_PASSWORD
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Shop: http://localhost:3000  
Admin: http://localhost:3000/admin after the owner seed.  
Trade: http://localhost:3000/trade after the stockist seed.

`ALLOW_DEMO_CHECKOUT=true` is honoured only in development, and only when Razorpay keys are empty. It still needs Postgres and seeded stock.

## What to test

1. Home, shop filters, a product page, add to cart, BUY2GET5 on two boxes, free-delivery bar.
2. Checkout under ₹5,000 with shipping unset — it should refuse to invent a charge.
3. Four boxes (₹5,040) — delivery goes free and 5% still applies. In development, demo checkout confirms the order.
4. `/become-a-stockist` writes a lead once Postgres is up.
5. Owner can open `/admin`. Approving a lead as WON marks that email as a stockist if the user exists.
6. `npm test` covers pricing, stock holds, and Razorpay signature checks.

## Deploy

- App: Vercel. Set the variables from `.env.example`. `DATABASE_URL` points at Neon, Supabase, or RDS.
- `npx prisma migrate deploy` against that database, then `npm run db:seed`.
- Razorpay webhook: `https://<domain>/api/webhooks/razorpay`, secret in `RAZORPAY_WEBHOOK_SECRET`.
- Redis: `REDIS_URL` or Upstash REST credentials. Without either, rate limits stay in memory.
- Sentry: `npm install @sentry/nextjs` and set `SENTRY_DSN`. It was left out of the first install because the package download kept resetting.
- Docker image: `docker build -t careyu .` uses the standalone Next output. Run migrations from the host, not inside that image.

## Layout

`app/(store)` is the shop. `app/admin` is the desk. `app/api` is checkout, webhooks, leads, and auth. Money maths lives in `lib/pricing.ts` and stock holds in `lib/stock.ts`. Prisma models are in `prisma/schema.prisma`.
