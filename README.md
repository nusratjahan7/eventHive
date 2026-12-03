# EventHive API

Event and ticket booking backend built with Node.js, Express, TypeScript,
PostgreSQL, bcrypt, JWT, Zod, and raw SQL.

## Setup

```bash
npm install
cp .env
npm run dev
```

## Deploy to Vercel

Import this repository into Vercel and set these project environment variables
for the Production environment (and Preview if needed):

- `DATABASE_URL` — PostgreSQL connection string reachable from Vercel.
- `JWT_SECRET` — a secure secret used to sign authentication tokens.

Vercel routes requests through the serverless Express entry point. After setting
the variables, deploy from the Vercel dashboard or run `vercel --prod` with the
Vercel CLI after logging in.

## Run final checks:

```bash
npm run typecheck
npm run build
npm run dev