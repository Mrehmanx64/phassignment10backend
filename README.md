# KrishiHaat - Farm-to-Home Harvest Pre-Order Platform

## Project Overview
KrishiHaat is a full-stack, role-based platform where verified farmer groups sell an upcoming harvest directly to city buyers before it is picked. The platform addresses the issue in Bangladesh where farmers receive low prices due to 3-4 middlemen, and buyers pay more for produce they can't trace. With pre-orders, farmers know the demand and get paid before harvest, while buyers get fresh produce at a fair price straight from the source.

## Live Link
**Frontend:** https://krishihaat.vercel.app  
**Backend:** https://krishihaat-api.onrender.com

## Admin Credentials
- **Admin Email:** admin@krishihaat.test
- **Admin Password:** admin123

## Test Accounts
- **Operator (Verified):** barind@krishihaat.test / barind123
- **Operator (Pending verification):** pending@krishihaat.test / pending123
- **User Buyer 1:** buyer1@krishihaat.test / buyer123
- **User Buyer 2:** buyer2@krishihaat.test / buyer123
- **User Buyer 3:** buyer3@krishihaat.test / buyer123
- **User Buyer 4:** buyer4@krishihaat.test / buyer123
- **User Buyer 5:** buyer5@krishihaat.test / buyer123

## Key Features
- **Role-based access** for User (Buyer), Operator (Farmer group), and Admin
- **BetterAuth** authentication with MongoDB adapter and role-based fields
- **SSLCommerz payment integration** in sandbox mode for BDT transactions
- **Google Gemini AI** assistant for harvest-related queries
- **5 MongoDB collections:** users, crops, batches, orders, payments
- **Admin dashboard** with analytics, crop management, user management, batch monitoring, and transaction history
- **Operator dashboard** with batch management, verification status, and order tracking
- **User dashboard** with order history and payment history
- **Batch pre-order system** with availability tracking
- **Batch status flow:** open → dispatched → delivered (or cancelled with refund pending)
- **Atomic overselling protection** to prevent selling more kg than available
- **Server-side search, filter, sort, and pagination** on harvest batches
- **Role-based middlewares** for API protection
- **Responsive design** for mobile, tablet, and desktop views

## npm Packages Used

### Frontend
- `next` - React framework (App Router)
- `react`, `react-dom` - UI library
- `tailwindcss` - Styling framework
- `daisyui` - UI components
- `framer-motion` - Animations
- `sonner` - Toast notifications
- `recharts` - Charts for dashboards
- `lucide-react` - Icons
- `better-auth` - Authentication
- `zod` - Schema validation

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `better-auth` - Authentication with MongoDB adapter
- `jose` - JWT verification
- `zod` - Schema validation
- `helmet`, `cors`, `express-rate-limit` - Security
- `sslcommerz` - Payment gateway

## Project Structure

### Backend (Modular Pattern)
```
src/modules/
  users/     - User model, service, controller, routes, validation
  crops/     - Crop model, service, controller, routes, validation
  batches/   - Batch model, service, controller, routes, validation
  orders/    - Order model, service, controller, routes, validation
  payments/  - Payment model, service, controller, routes, validation
  ai/        - AI service, controller, routes, validation
  admin/     - Admin service, controller, routes
```

### Frontend (Next.js App Router)
```
src/app/                    - File-based routing
  (auth)/                   - Auth routes
  (dashboard)/              - Dashboard route group
    dashboard/              - Shared layout and components
    user/                 - User dashboard pages
    operator/             - Operator dashboard pages
    admin/                - Admin dashboard pages
    profile/              - Profile page
    payment/              - Payment success/fail/cancel pages
  public/                   - Public pages (home, batches, about, AI)
  loading.tsx              - Custom loading state
  not-found.tsx            - 404 page
  layout.tsx               - Root layout
  globals.css              - Global styles
```

## Challenge Requirements

### Challenge 1: Server-Side Search, Filter & Sort
- Search bar (by batch title or crop name)
- Filters (crop category and district)
- Sort dropdown (Price: Low to High, Price: High to Low, Harvest Date: Soonest)
- All filtering runs on the server with MongoDB

### Challenge 2: Token Verification & Role-Based Middlewares
- JWT sent as `Authorization: Bearer <token>` with every protected request
- `verifyToken`, `verifyUser`, `verifyOperator`, `verifyAdmin` middlewares
- Role-based access control: 401 for invalid token, 403 for wrong role

### Challenge 3: Server-Side Pagination
- 9 batches per page with Previous/Next buttons and page numbers
- Backend reads page and limit from query, returns page + total count
- Pagination stays correct when search/filter/sort changes (resets to page 1)

### Challenge 4: No Overselling of a Batch
- Atomic conditional update: `Batch.findOneAndUpdate({ _id: order.batchId, status: 'open', availableKg: { $gte: order.quantityKg } }, { $inc: { availableKg: -order.quantityKg } })`
- If update returns null (kg gone), order marked 'cancelled' with paymentStatus: 'refund_pending'
- Never read availableKg, subtract in JavaScript and save back

## Deployment Guidelines
- Ensure server works perfectly on production with no CORS/404/504 errors
- Live link must work perfectly without errors on landing
- Page must not throw any error on reloading from any route
- Logged-in user must not be redirected to Login on reloading any private route
- Add production domain to BetterAuth trusted origins and server's CORS allowed origins
- SSLCommerz success_url, fail_url and cancel_url must point to deployed server, not localhost

## Seed Data
The site must look complete with:
- At least 8 crops
- 2 verified operators
- 10+ batches (some sold out, some dispatched or delivered)
- A few paid orders

Run the seed script: `npm run seed` (demo passwords have defaults; override with ADMIN_EMAIL, ADMIN_PASSWORD, OPERATOR_PASSWORD, PENDING_PASSWORD, BUYER_PASSWORD)