# OpenSky

OpenSky is a launch tracker and telescope explorer built for the Web Development 2 final project. Search upcoming rocket launches, explore public astronomy resources, and keep a private observing journal.

- [Live OpenSky website](https://opensky-ruddy.vercel.app/)
- [GitHub repository](https://github.com/JGOFF125/Open-sky-project)

## Run locally

Use Node.js 24.12 or newer to match the tested project setup.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The default preview works without a Firebase project. Sample missions are labelled as illustrative. Their dates roll forward daily in UTC so the preview countdown stays available.

```bash
npm run lint
npm run security:secrets
npm test
npm run build
npm run test:smoke
```

## Team branches

I'm keeping our shared starting point on `main`. Each member starts their own branch from the latest `main` and opens a pull request back to `main` when their checkpoint is ready.

```bash
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c your-name
npm ci
npm run dev
```

If a personal branch already exists, switch to it and merge `origin/main` instead of creating it again. Keep existing work committed before switching branches. Our feature ownership and response formats are in [docs/interfaces.md](docs/interfaces.md).

The launch API works with labelled sample data without credentials, so everyone can start their pages now. Copy `.env.example` to `.env.local` and fill in the browser API key from the OpenSky web app settings. The `NEXT_PUBLIC_FIREBASE_*` values identify the web app and reach the browser by design. Keep real keys out of the example file and restrict the web key to the Firebase APIs this app uses.

Protected API routes and real database writes need server credentials supplied privately by the project owner. Keep private keys in `.env.local` or Vercel environment variables. Browser database access stays denied; feature pages call our Next.js API routes.

## Website features

- Responsive home page with a rotating Earth and selectable observatory and launch-site markers
- Launch explorer with search and provider/status filters
- Mission pages, precision-aware countdowns, broadcast links, and missing-data states
- Launch list/detail JSON endpoints and health endpoint
- Server-only Firebase Admin setup and a shared ID-token verification helper
- Firestore-backed launch-cache implementation with a transaction lock, four-attempt rolling-hour budget, and stale response handling
- Telescope directory with 14 curated resources and a Leaflet map with observatories and launch sites
- Observatory with an interactive sky atlas, Hubble and Webb images, telescope broadcasts and replays, and observing requests
- Private saved launches and telescope resources with editable notes
- Private observing journal with create, edit, delete, and optional links to saved resources

OpenSky’s full-stack implementation uses Next.js Route Handlers for the journal and saved resources. Both support create, list, read-one, edit, and delete through the app’s API. [Shared interfaces](docs/interfaces.md) documents the endpoints and ownership checks.

[December 1 production verification](docs/november-30-checkpoint.md) records authenticated persistence and two-account isolation on the live deployment. [GitHub Actions](https://github.com/JGOFF125/Open-sky-project/actions) records checks on the current code. Earlier quality and delivery notes are historical checkpoints.

## Firebase and live data

I'm using the OpenSky project `open-sky-e15ed`, separate from our weekly assignments. Its `(default)` database uses Standard edition, Firestore Native mode, in Montreal (`northamerica-northeast1`). Email/password authentication is enabled. The checked-in rules match the backend-only access policy published in Firebase.

The server expects `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY`. The private key accepts escaped newline characters. Server credentials must never use a `NEXT_PUBLIC_` prefix or be committed. The four `NEXT_PUBLIC_FIREBASE_*` values configure the browser authentication SDK.

Set `OPENSKY_DATA_MODE=live` only after server credentials, IAM access, and a real launch-cache read/write have been verified. Live mode fails closed when server configuration is missing; it does not silently substitute sample missions. Server ownership checks are still required because the Admin SDK bypasses rules. The checked-in Firebase configuration manages Firestore only; the website stays on Vercel.

The detailed upstream feed includes broadcast fields where available. The cache refreshes on demand, with at most four upstream attempts per rolling hour per shared database cache. There is no background scheduler. Lock expiry handles interrupted refreshes. The current feed holds up to 24 upcoming launches; search and details use that bounded dataset. A launch outside it returns 404. The cache and failure cases are covered by the Firebase emulator tests. Production serves the latest successfully cached live schedule and shows a last-updated timestamp when a refresh is delayed.

## Local integration checks

```bash
npm run test:emulators
```

I'm using disposable local Auth and Standard Firestore emulators under `demo-opensky`; this does not write to our real Firebase project. Java 21 or newer is needed. The first run downloads the Firebase CLI/emulator. The test suite checks registration/sign-in/sign-out, saved-item and journal operations, duplicate prevention, account separation, telescope seeding, denied browser database access, and shared launch-cache transactions. The emulator setup is accepted only outside production, with a `demo-` project ID and loopback emulator hosts.

## Telescope directory

The public explorer and `GET /api/telescopes` work with the 14 records in `data/telescopes.json`. The map also shows curated spaceports from `data/launch-sites.json`. OpenSky uses approximate ground coordinates and sends visitors to the providers’ own pages.

The catalog uses validated Firestore records where available and loads missing or invalid records from the bundled catalog. The API reports `firestore`, `mixed`, or `bundled`. A project maintainer with configured private Admin credentials can seed the catalog by ID.

```bash
node --env-file=.env.local scripts/seed-telescopes.mjs open-sky-e15ed
```

The directory includes observing resources in Chile and Mexico. Cerro Tololo’s GONG solar viewer uses the public latest-image feed via `GET /api/telescopes/solar`. It shows the capture time in UTC and refreshes once a minute while open in a visible tab. The image can be older after dark. If the Chile feed is unavailable, the viewer shows a separately labelled GONG network image from Helioviewer. The UNAM Morelia viewer plays the March 2025 lunar eclipse replay and links directly to the official YouTube video.

## Observatory

[OpenSky Observatory](https://opensky-ruddy.vercel.app/observatory) includes the Hubble and Webb image archive, an Aladin Lite sky atlas with visible-light and near-infrared surveys, live-when-observing and replay links, and external providers accepting observation requests. Country cards link to resources including Russia’s Spektr-RG survey and RATAN-600, China’s Einstein Probe and FAST, and India’s AstroSat and Hanle Observatory. The atlas requires WebGL2. The image archive provides a zoomable alternative, and the atlas and video embeds load on demand. Older `/explore/deep-space` links redirect to `/observatory`.

## Deployment

The Vercel project is `web-dev-2026/opensky` and the repository connection has been set up. Use `main` for the shared deployment and individual branches for previews. Use the root directory, `npm run build`, and the default Next.js output. Add environment variables in Vercel; a demo build needs none. Production uses the live launch feed and server-side Firebase credentials. Branch previews use their own Vercel configuration. A browser sign-in can succeed on a preview before the server-side Firebase credentials needed by Journal and Saved items are configured there.

## Team and scope

| Member                | Original assignment                                        |
| --------------------- | ---------------------------------------------------------- |
| Joaquin Jessua Urbano | Foundation, launch tracker, cache, integration, deployment |
| Dialyn Villostas      | Authentication and saved-item CRUD                         |
| Matthew Pereira       | Private journal and REST CRUD                              |
| Adil Khan             | Verified telescope directory, resource filters, and map    |

I'm tracking our agreed interfaces in [docs/interfaces.md](docs/interfaces.md) and delivery dates in [docs/delivery-plan.md](docs/delivery-plan.md). Firebase remains our only database. The responsive website comes first; a separate app is optional after the website and course deliverables are ready.

## Sources

- [Launch Library 2](https://thespacedevs.com/llapi)
- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Firebase token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens)

The hero uses locally served NASA Earth textures on a rotating canvas globe, with markers from the telescope catalog, curated spaceports, and launch feed. Texture attribution is in [public/images/README.md](public/images/README.md). The globe is a geographic illustration and does not show a live satellite image or orbital positions.

Credential handling and the latest security assessment are in [SECURITY.md](SECURITY.md).
