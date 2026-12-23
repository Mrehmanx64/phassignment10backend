# KrishiHaat Backend
Express, TypeScript, MongoDB, BetterAuth, SSLCommerz, Gemini.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it. MongoDB must be a replica set (Atlas works).
3. `npm run seed`, then `npm run dev`.

## Deploy
Build: `npm install && npm run build`. Start: `npm start`. Health: `GET /api/health`.
Set `NODE_ENV=production`, `BETTER_AUTH_URL` to the deployed backend (SSLCommerz callbacks use it), and `CLIENT_URL` / `CORS_ORIGINS` to the frontend.

## API
- Auth: `/api/auth/*`. JWT from `GET /api/auth/token`, sent as `Authorization: Bearer`.
- Public: `GET /api/crops`, `/api/batches`, `/api/batches/:id`
- Buyer: `/api/orders`, `/api/orders/my`, `/api/payments/my`, `/api/ai/chat`
- Profile: `/api/users/me`
- Operator: batch create/edit/delete/status/orders, `/api/operator/stats`
- Admin: crop create/edit/delete, `/api/admin/{users,batches,payments,stats}`

## Collections
Domain: users, crops, batches, orders, payments. BetterAuth also manages session, account, verification, jwks.
