# EventHive API

Event and ticket booking backend built with Node.js, Express, TypeScript,
PostgreSQL, bcrypt, JWT, Zod, and raw SQL.

## Setup

```bash
npm install
cp .env
npm run dev
```

## API Endpoints

Base URL: `http://localhost:3000/api/v1`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API root status |
| `POST` | `/auth/signup` | Register a new user |
| `POST` | `/auth/login` | Log in and receive a JWT |
| `GET` | `/events` | List events |
| `GET` | `/events/:id` | Get an event |
| `POST` | `/events` | Create an event (organizer) |
| `PATCH` | `/events/:id` | Update an event (organizer) |
| `DELETE` | `/events/:id` | Delete an event (organizer) |
| `POST` | `/bookings` | Create a booking (authenticated) |
| `GET` | `/bookings` | List bookings (authenticated) |
| `PATCH` | `/bookings/:id/cancel` | Cancel a booking (authenticated) |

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