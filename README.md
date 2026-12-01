# Laglow Skincare

A mobile-first Next.js App Router storefront with a real Supabase backend, private administrator studio, manual OPay payment workflow, and a server-side Gemini integration.

## Current handover status

**The application is built and the database is connected. It is not yet a publicly launched, selling store.**

| Area                                        | Status                                                                                                                              |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Next.js / TypeScript / Tailwind application | Implemented; production build passes                                                                                                |
| Dedicated Supabase project                  | Created and connected: `kadoqnwhadvwgbrzjaay` (Laglow Skincare)                                                                     |
| Database                                    | Three migrations applied; 23 tables with RLS                                                                                        |
| Storage                                     | Real business photos synced; private payment-receipt and image-review buckets                                                       |
| Customer shopping, checkout and tracking    | Implemented and integration-tested with disposable fixtures                                                                         |
| Manual payment verification                 | Implemented; records decision, administrator, date and internal notes                                                               |
| Admin authentication and management         | Implemented and tested; permanent owner account still needs provisioning                                                            |
| Gemini consultant                           | Integration implemented; **GEMINI_API_KEY has not been supplied**; honest fallback and WhatsApp handoff are active                  |
| Real purchasable catalogue                  | **Awaiting verified owner data**; no invented product prices, formulations, stock or directions                                     |
| Delivery areas and fees                     | **Awaiting owner configuration**; checkout refuses unconfigured delivery                                                            |
| Vercel                                      | Separate `laglow-skincare` project created, with Supabase and rate-limit variables configured; **no hosted deployment created yet** |
| GitHub                                      | Git-ready source supplied; no remote repository connected or pushed because GitHub tooling is unavailable in this session           |

The existing Nice Fashion Empire Supabase and Vercel projects were not modified.

## Payment details

Configured from the owner’s explicit instruction:

- **Bank:** OPay
- **Account:** 8109615982
- **Account name:** Anifowose Peace Akindele

The earlier phone-number payment account is not used. Contact/WhatsApp remains **0909 726 2822**, internationally `2349097262822`.

A receipt submission only sets **Payment Submitted**. It never marks an order paid. An authorised admin must check the actual bank transaction and record a verification decision. There is no automated gateway and no real transfer was made during testing.

## Start locally

Use Node.js 20.9+ (Node 22+ recommended) and npm.

```sh
npm ci
cp .env.example .env.local
# Fill the configuration locally; do not commit .env.local.
npm run dev
```

For a production-mode preview:

```sh
npm run build
npm start
```

The app binds to `0.0.0.0:3000`. Use the Arena **Laglow Skincare** live preview in this workspace. A downloaded source archive is source code, not a standalone HTML file.

Required variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
GEMINI_API_KEY
GEMINI_MODEL              # default: gemini-2.5-flash
NEXT_PUBLIC_SITE_URL      # set to the actual deployed origin
RATE_LIMIT_SALT           # long random secret
```

Only the URL and anon/publishable key can be public. Service-role and Gemini keys are used only in server modules. The source archive and Git history exclude real environment files. Vercel’s configured encrypted variables can be pulled after authenticating the CLI.

## Database and storage

For the already-created project, migrations have been applied. Do **not** rerun them there.

For a fresh, dedicated project, apply in order:

1. `supabase/migrations/001_laglow.sql`
2. `supabase/migrations/002_security.sql`
3. `supabase/migrations/003_private_review.sql`

Then optionally sync supplied images and educational articles:

```sh
node --env-file=.env.local --import tsx scripts/seed.mts
```

This seed is deliberately **not** a product catalogue. It publishes three general educational articles and syncs real supplied photos. It requires the original image assets supplied in the owner’s source archive. Re-running it updates the seeded article slugs, so do not rerun it after making editorial changes without reviewing the script.

Buckets:

- `product-images`: public, for approved-use product/business photographs.
- `payment-receipts`: private; customer upload uses an order-scoped access secret; admin viewing uses a 60-second signed URL.
- `image-review`: private; unknown products, third-party branding and comparison images are served only through a role-checked admin endpoint.
- `site-assets`: public, reserved for future brand assets.

All 23 public tables have RLS. Anonymous users cannot read customer records, orders, receipts, draft products or image-review records. Sensitive order/payment mutations are revoked for anonymous and authenticated client roles; only server-side service-role calls can use the atomic procedures.

## Create the permanent administrator

No default password, public admin signup or backdoor is included. All temporary test administrators were deleted.

The owner should supply/choose an admin email and provision a unique password securely. Do not send a password or API key in chat. With local Supabase environment variables configured:

```sh
read -r -p 'Authorised admin email: ' ADMIN_EMAIL
read -r -s -p 'Unique initial password (14+ characters): ' ADMIN_INITIAL_PASSWORD
printf '\n'
export ADMIN_EMAIL ADMIN_INITIAL_PASSWORD
node --env-file=.env.local scripts/create-admin.mjs
unset ADMIN_EMAIL ADMIN_INITIAL_PASSWORD
```

This owner-operated script creates a confirmed Supabase Auth account and grants its UUID in `public.admins`. Use a password manager. If the email already exists, grant the existing, verified user’s UUID via the Supabase dashboard instead; do not create duplicate users. Use Supabase’s administrative tools for password recovery until an email-based recovery journey is configured.

Visit `/admin`. Role checks run on the server for every admin API call, not only in the interface.

The studio supports:

- Overview metrics, verified-payment revenue and low-stock watch.
- Product creation, editing, stock, discounts, publication and verified-detail checks.
- Categories, gallery ordering, image replacement and gallery deletion.
- Private original-image review.
- Orders, receipt review, verification/rejection/information requests, audit history, notes and status updates.
- Delivery zones and fees.
- Business, OPay, contact, opening-hour, hero, social-link and AI settings.
- FAQs, AI knowledge, collections, banners, articles and genuine reviews.
- Private contact inbox and newsletter subscriber records.

## Owner approval before sales

1. Provision the owner administrator.
2. Review the eight supplied photos in **Image review**. Approval there does not publish a product or certify a claim.
3. Create verified products: approved name, description, price, complete ingredients, directions, warnings, stock and images. Only record skin suitability when supported.
4. Mark product details verified, then publish. The database and API reject incomplete publication.
5. Publish relevant categories and configure supported delivery states/areas with actual fees.
6. Confirm payment details in the studio and in OPay itself. The app cannot independently verify bank ownership or account-name matching.
7. Review delivery, return, privacy and terms copy for actual business operations and obtain legal review where appropriate.
8. Supply genuine customer reviews only. The Google profile’s supplied **5.0 from 1 review** is displayed with its count; no testimonials were invented.
9. Set Gemini credentials securely; test the model against the approved catalogue and the safety checklist below.

## Gemini consultant

`POST /api/consult` retrieves published verified product data, FAQs, business settings and approved AI knowledge. Keys are sent in a server-side header to Gemini, never exposed to the browser. The model returns structured JSON. Recommendation IDs are filtered against actual, in-stock, verified catalogue candidates with recorded ingredients, directions and skin types. Cards render canonical database photos, prices and product data; the model is instructed not to generate product facts in free text.

The interface includes natural conversation starters, direct add-to-bag cards, an optional discovery quiz and WhatsApp human handoff. The quiz uses conservative catalogue-text matching and does not establish medical suitability or allergy safety. No skin photographs or medical histories are requested. Conversation bodies are not stored by this app; only anonymous session counts are recorded. Gemini receives the conversation when the service is configured.

The live Gemini success path and adversarial model behavior remain **untested**, because no Gemini API key was supplied. Before enabling live consultations, test unknown products, invented prices/ingredients, allergy questions, severe reactions, medical-diagnosis requests, budget comparisons, unavailable stock, prompt injection, timeouts and quota errors. Never treat an AI response as medical advice.

## Deploy to the prepared Vercel project

The separate project already exists:

- Project: `laglow-skincare`
- Project ID: `prj_lsU5r5tJHqG9MjYoep6Ivfc2PJYX`
- Team ID: `team_aMEpUwmN4TrH5ghIj1gnPhgp`

No production URL or custom domain has been claimed in this handover. The connected deployment tool does not provide a usable binary-asset upload path, and no authorised GitHub repository is available. The complete source includes the genuine photos and self-hosted fonts for a normal CLI/Git deployment; these have not been replaced with placeholders.

Recommended path:

1. Create an **owner-controlled private GitHub repository**, push this source without `.env*` secrets, and connect that repository to the existing Vercel project. The local Git repository is initialised for this purpose. Keep review-only source photos private.
2. Alternatively authenticate the Vercel CLI and deploy this local source:

   ```sh
   npx vercel login
   npx vercel link --project laglow-skincare
   npx vercel                 # create a preview deployment first
   ```

3. Add `GEMINI_API_KEY` through Vercel’s encrypted environment settings. Add `NEXT_PUBLIC_SITE_URL` using the **actual** resulting deployment/custom origin. Configure Supabase Auth site URL/allowed redirects to the intended origin if email-based flows are added.
4. Redeploy, test the preview against the checklist, then publish:

   ```sh
   npx vercel --prod
   ```

5. Confirm HTTPS, auth cookies, real receipt upload/review, image permissions and actual deployment status before accepting orders. No real bank transfer is needed for a software test. Perform operational payment verification only with the owner’s approval.

The included `.vercel/project.json` is non-secret local link metadata; it is excluded from Git. The Vercel variables already configured are the Supabase URL/publishable key, encrypted service-role key, encrypted rate-limit salt and Gemini model name. `GEMINI_API_KEY` and the final site URL are still required.

## Tests

```sh
npm run typecheck
npm test
npm run build
```

Against the running **non-selling** project only, disposable-fixture integration tests:

```sh
ALLOW_TEST_FIXTURES=yes node --env-file=.env.local scripts/integration.mjs
ALLOW_TEST_FIXTURES=yes node --env-file=.env.local scripts/concurrency.mjs
node scripts/inspect.mjs
node scripts/mobile-check.mjs
```

The integration test temporarily publishes conspicuously labelled test products and configures a test zone, exercises real Supabase Auth/Storage/database operations, and cleans its own fixtures. It never sends money or creates a real customer endorsement. Do not run it against a store taking real orders. Results and detailed limitations are in `HANDOVER.md`.

## Security and operational notes

- Checkout ignores browser prices, validates a configured delivery zone, aggregates quantities, locks stock rows in a consistent order, uses an idempotency key and commits order creation atomically.
- Cancellation restores stock once; cancelled orders cannot be reopened without a new reservation.
- Stock is reserved for unpaid orders until an administrator cancels them. There is no automatic reservation expiry; review abandoned unpaid orders regularly.
- Receipt access requires the browser-session order secret, stored hashed in the database. Losing that browser session does not lose the order; tracking and human assistance remain available. Tracking needs reference + phone and returns only status, dates and delivery notes, not customer/address/payment credentials.
- Uploads are limited to **3 MB** to fit Vercel’s request limits. Images are signature-checked, safely decoded, resized and re-encoded to WebP with metadata stripped. Receipts are never put in a public bucket.
- API rate limits are stored in PostgreSQL, not in per-instance memory. Reverse proxies must overwrite trusted forwarded-IP/host headers; Vercel is the intended production proxy.
- Admin account recovery, operational email/SMS order notifications, newsletter sending and refund automation are not included. Confirmation and tracking are on-site. Contact messages and subscriptions are saved in the private admin inbox; no email-delivery service is falsely represented as connected.
- No analytics/advertising cookies are installed. Essential storage is explained in the privacy notice. No consent banner is required for nonexistent advertising trackers.
- Set up database backups, retention/deletion schedules, monitoring and periodic dependency updates before operating at scale. Review free-plan uptime/backup constraints. Clean expired `rate_limits` rows periodically using an owner-approved maintenance process.
- No custom domain has been purchased or DNS changed.

## Source structure

```text
src/app/                 App Router pages, API handlers, metadata and brand styles
src/components/          Storefront, shopping, consultant and admin interfaces
src/lib/                 Data access, server auth, validation, image processing, resources
supabase/migrations/     Versioned schema, RLS, storage policies and atomic functions
public/images/           Approved-use genuine business photographs
assets/private/          Owner archive only; review originals, not publicly served or committed
public/fonts/            Self-hosted fonts and OFL licences
scripts/                 Seed, admin provisioning, browser and integration checks
tests/                   Validation/security unit tests
```
