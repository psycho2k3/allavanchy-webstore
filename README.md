# allavanchy-webstore

Monorepo for the ALLAVANCHY online store: a customer storefront, an admin dashboard and the REST API behind both.

| Folder | What it is | Stack | Local port |
| --- | --- | --- | --- |
| `client/` | Customer storefront | React 19, Vite, Tailwind CSS | 5173 |
| `admin-app/` | Admin dashboard | React 19, Vite | 5174 |
| `server/` | REST API | Node 22, Express 5, PostgreSQL | 5000 |

Third-party services: **PostgreSQL** (data), **Cloudinary** (images), **Paystack** (payments), **Gmail SMTP** (contact form and order emails).

## Getting started

### Prerequisites
- Node.js 22.x and npm
- PostgreSQL (local, or a hosted database with an SSL connection URL)
- `psql` on your PATH (to run the SQL files)
- Accounts and keys for Cloudinary, Paystack (test keys are fine) and a Gmail App Password

### 1. Create the database
Create an empty PostgreSQL database, then set `DATABASE_URL` in your terminal and load the schema:

```powershell
$env:DATABASE_URL = "<your database connection string>"
psql $env:DATABASE_URL -f server/database/schema.sql
```

`schema.sql` is for a **new, empty** database only. To bring an **existing** database up to date, run the files in `server/database/migrations/` in order instead (each is safe to re-run):

```powershell
psql $env:DATABASE_URL -f server/database/migrations/001_paystack_payments.sql
psql $env:DATABASE_URL -f server/database/migrations/002_fixes.sql
psql $env:DATABASE_URL -f server/database/migrations/003_preorders.sql
```

### 2. Configure environment variables
Copy each folder's `.env.example` to `.env` and fill in the values (see [Environment variables](#environment-variables)). Never commit `.env` files.

### 3. Install and run
Run each app in its own terminal:

```powershell
cd server
npm install
npm run dev
```

```powershell
cd client
npm install
npm run dev
```

```powershell
cd admin-app
npm install
npm run dev
```

For local work set `VITE_API_BASE_URL=http://localhost:5000` in both front-end `.env` files, and add `http://localhost:5173` and `http://localhost:5174` to `CORS_ALLOWED_ORIGINS` on the server.

### 4. Create the first admin
From `server/`, with `DATABASE_URL` set in `server/.env`:

```powershell
npm run create-admin -- --password "<choose a strong password>"
```

This creates the admin account, or resets its password if it already exists. Sign in to the admin app and change the password under Profile.

## Environment variables

### `server/.env`
| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection URL. (Alternatively `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.) |
| `DB_POOL_MAX` | No | Connection pool size. Use `1` on Vercel. |
| `JWT_SECRET` | Yes | Secret for signing login tokens. Use a long random string. |
| `CORS_ALLOWED_ORIGINS` | Yes | Storefront and admin URLs, comma-separated. |
| `CLIENT_URL` | Yes | Storefront URL. Used for the Paystack return page and the payment link in pre-order emails. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Yes | Image uploads. |
| `PAYSTACK_SECRET_KEY` | Yes | `sk_test_...` while testing, `sk_live_...` in production. |
| `PAYSTACK_CURRENCY` | No | Defaults to `USD`. Must be enabled on the Paystack account. |
| `SHIPPING_FLAT_FEE` | No | Flat shipping fee per order. Defaults to `0`. |
| `TAX_RATE` | No | Tax as a decimal. Defaults to `0.0825` (8.25%). **Check this is right for your market.** |
| `CONTACT_EMAIL_USER`, `CONTACT_EMAIL_APP_PASSWORD` | Yes | Gmail sender and App Password (not the normal password). Used for the contact form and order emails. |
| `CONTACT_RECEIVER_EMAIL` | Yes | Inbox that receives contact-form messages. |
| `PORT`, `NODE_ENV` | No | Local port (default 5000) and environment. |

### `client/.env` and `admin-app/.env`
| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | URL of the API, e.g. `http://localhost:5000`. |
| `VITE_MEDIA_BASE_URL` | (client only, optional) Base URL for media. |

## Useful commands
| Where | Command | What it does |
| --- | --- | --- |
| `server/` | `npm run dev` | Start the API with auto-reload. |
| `server/` | `npm test` | Run the unit tests (`node --test`). |
| `server/` | `npm run create-admin -- --password "..."` | Create or reset the admin account. |
| `server/` | `npm run reset-store -- --confirm --password "..."` | **Destructive.** Deletes all products, collections, orders and users, leaving only the admin. |
| `server/` | `npm run test-db` | Check the database connection. |
| `client/`, `admin-app/` | `npm run dev` / `build` / `lint` | Dev server, production build, lint. |

## How it works

### Checkout and payments
The customer enters shipping details, the API creates the order and reserves stock, and the customer pays on Paystack. Paystack returns them to `/payment/callback`, where the API verifies the payment; a webhook (`/api/payments/paystack/webhook`) also confirms it if the browser is closed early. Paid orders move from `Pending` to `Processing`. Unpaid orders show **Pay Now** under My Orders. The server is the source of truth for totals (`server/src/config/checkout.js`).

### Pre-order mode
Until stock is ready the store can run in pre-order mode:
1. In the admin app go to **Site Settings** and set **Ordering mode** to **Pre-order** (optionally add a note such as an estimated dispatch date).
2. Customers reserve items without paying. The order gets status `Preorder`, no stock is reserved, and a confirmation email is sent.
3. When stock is ready, open the order in the admin and click **Send payment link**. This reserves the stock and emails the customer. If the email fails nothing changes and you can retry.
4. The customer opens **My Orders** and clicks **Pay Now**. Payment moves the order to `Processing`.
5. To launch, switch **Ordering mode** back to **Live**.

Rules live in `server/src/utils/preorder.js` and are covered by `server/test/preorder.test.js`. Each customer is limited to 10 of one product per pre-order. There is no automatic payment deadline; cancel unpaid pre-orders manually in the admin.

### Policy pages
The Shipping and Return policies are at `/shipping-policy` and `/return-policy`. Their text and all changeable figures (return window, processing times, support email, and so on) are in `client/src/data/policies.js`. The FAQ reads the same figures from there.

### Admin app
Manage products, collections, orders, customers and users, and edit site settings (landing page, homepage hero, ordering mode). Admin access is permission-based (`server/src/middleware/adminAuth.js`).

## Deployment
The three apps deploy as three Vercel projects from this repository. See [DEPLOYMENT.md](DEPLOYMENT.md) for the full steps, including Paystack webhook setup.

## More documentation
- [DEPLOYMENT.md](DEPLOYMENT.md): hosting, environment variables, Paystack setup.
- [server/API_TESTING.md](server/API_TESTING.md): API request examples.
- `server/database/schema.sql` and `server/database/migrations/`: database structure and history.

## Known limitations
- Shipping is a single flat fee, not calculated by destination or method.
- Image uploads are limited to 4 MB total per request (Vercel's request size limit).
- Emails are sent through Gmail SMTP, which has daily sending limits. Move to a transactional email service if volume grows.
- Refunds are issued manually in Paystack; the admin only records the `Refunded` status.
- Only the pre-order rules have automated tests. Orders, payments and the front ends do not.

## Working on this project
- Create a ClickUp task for every change, and name the branch `<clickup-task-id>-<task-name>`.
- Follow the Sedna coding standards and add unit tests before merging.
- Keep `claude.md` out of commits (it is in `.gitignore`).
