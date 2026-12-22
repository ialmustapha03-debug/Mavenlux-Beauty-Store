# Mavenlux-Beauty-Store

The great Eco-mmarce website

Mavenlux is a React/Vite storefront with an Express API. Firebase handles customer authentication and web push; Supabase stores products, stock, orders, and notification tokens. The browser never receives the Supabase service-role key.

## Configure the services

1. Copy `.env.example` to `.env` in the project root. Keep `.env` and Firebase Admin credentials private.
2. In Supabase, open **Project Settings → API** and copy the **Project URL** into `SUPABASE_URL`. Copy the server-side `service_role` key into `SUPABASE_SERVICE_ROLE_KEY`.
3. In the Supabase **SQL Editor**, run `supabase/schema.sql`. It creates the product, order, order item, and notification token tables, seeds the sample catalogue, creates the public-read `product-images` Storage bucket with an 8 MB image limit, and installs the atomic order-creation function.
4. In Firebase Console, select **Project settings → General** and copy the **Project ID** into `FIREBASE_PROJECT_ID`. Under **Authentication → Sign-in method**, enable **Email/Password**.
5. In **Project settings → Your apps**, copy the Firebase Web App values into the matching `VITE_FIREBASE_*` entries in `.env`. Put the same web app values in `public/firebase-messaging-sw.js`. To enable order push notifications, create a Web Push certificate in **Cloud Messaging** and set its public key as `VITE_FIREBASE_VAPID_KEY`.
6. In Firebase Console, open **Project settings → Service accounts → Generate new private key** and download the JSON. Create a `secrets` directory in the project root and save the file as `secrets/firebase-admin.json`. Keep `GOOGLE_APPLICATION_CREDENTIALS=./secrets/firebase-admin.json` in `.env`. Alternatively, configure Application Default Credentials and remove or leave `GOOGLE_APPLICATION_CREDENTIALS` unset so the Admin SDK can discover them.
7. Start the API and frontend as described below. Open `/admin`, choose **Register an admin login**, and create the admin email/password. In Firebase Console **Authentication → Users**, find that account and copy its UID.
8. Add the UID to `ADMIN_FIREBASE_UIDS` in `.env` (for example, `ADMIN_FIREBASE_UIDS=abc123YourFirebaseUid`), then restart `npm run dev:api`. Sign in at `/admin` with the same email/password.

The admin dashboard keeps product photo uploads from your computer, product name/price/description entry, product search, category and stock filters, price/stock/featured inventory edits, and order status updates. Uploads accept JPG, PNG, WebP, and AVIF files up to 8 MB each. Registering an account does not grant admin access until its Firebase UID is allowlisted.

The Supabase service-role key and Firebase Admin credential are server-only. Never prefix either credential with `VITE_`, put it in browser code, or commit it. If backend settings are missing, the API reports a setup error rather than treating it as an authorization failure; fill in the named settings and restart the API.

## Run locally

Install packages with `npm install`. Start the API and frontend in separate terminals from this directory:

```sh
npm run dev:api
npm run dev
```

The API runs at `http://localhost:4000`; Vite proxies `/api` requests to it. `GET /api/health` reports whether backend setup is ready. The API endpoints include `GET /api/products`, `GET /api/products/:id`, authenticated `POST /api/orders`, authenticated `GET /api/orders/mine`, and authenticated `POST /api/notifications/token`.

## Deploy to Vercel

Import this repository in Vercel and keep the detected Vite settings (`npm run build`, output directory `dist`). The included `vercel.json` serves the React app and the Express API from the same domain. Add these server environment variables in Vercel before deploying: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`), `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT_JSON` (the complete Firebase Admin service-account JSON), and `ADMIN_FIREBASE_UIDS`. Add the frontend Firebase `VITE_FIREBASE_*` values from `.env.example` too. Do not commit the service-account JSON or any secret key. Redeploy after setting environment variables.

## Frontend helpers

- `src/lib/auth.js` provides Firebase account creation, sign in, sign out, password reset, and auth-state observation.
- `src/lib/api.js` provides product and order calls. Order creation sends the signed-in Firebase ID token to the API.
- `src/lib/notifications.js` registers the browser for order push notifications.

When the API is available, the storefront loads the Supabase product catalog and falls back to its local sample catalog if the API is offline. The account page supports Firebase email/password sign-in, sign-up, password reset, order history, and enabling Firebase order notifications. The protected `/admin` page lets allowlisted Firebase UIDs add products, update price/stock/featured status, and update order status. Signed-in customers can place an order from the bag; guests can sign in first or continue through the existing WhatsApp option. No payment is collected on the site.
