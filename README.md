# E-Leave Frontend

The frontend for the E-Leave Management System. It is built with Vue 3, Ionic Vue, TypeScript, Vite, Pinia, Vue Query, and Vue Router. The application supports desktop browsers and Android/iOS builds through Capacitor.

Features include leave requests and balances, attendance and QR scanning, approval workflows, notifications, policies, employee management, organizations, roles and permissions, reporting, audit logs, English/Khmer localization, and light/dark themes.

## Prerequisites

- Node.js 20 or newer
- pnpm 10.33.0
- MongoDB replica set for the backend
- Docker and Docker Compose (recommended for the complete application)
- Android Studio for Android builds
- Xcode for iOS builds (macOS only)

## Install

From the repository root:

```bash
corepack enable
corepack prepare pnpm@10.33.0 --activate
pnpm install
```

Copy the environment example and set a JWT secret and seed password:

```bash
cp .env.example .env
```

Update at least these values in `.env`:

```dotenv
JWT_SECRET=replace-with-a-long-random-secret
SEED_PASSWORD=replace-with-a-password-at-least-12-characters
ORIGINS=http://localhost:5173,capacitor://localhost,https://localhost
PLATFORM_ADMIN_EMAILS=admin@example.test
DEMO=false
```

## Run with Docker

From the repository root:

```bash
docker compose up --build
```

This starts:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- MongoDB: `127.0.0.1:27017`

Seed demonstration data with:

```bash
pnpm seed
```

Stop the containers:

```bash
docker compose down
```

To remove the MongoDB volume and reset its data:

```bash
docker compose down -v
```

## Run locally

Start MongoDB and initialize the replica set with Docker:

```bash
docker compose up -d mongo
```

Start the backend and frontend from the repository root:

```bash
pnpm dev
```

The frontend uses `http://127.0.0.1:3000` as the Vite API proxy in development unless `API_PROXY_TARGET` is set. Open http://localhost:5173.

To run only the frontend:

```bash
pnpm --filter frontend dev
```

To run only the backend:

```bash
pnpm --filter backend dev
```

## Environment configuration

The frontend reads `VITE_API_URL` in build environments.

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Complete API base URL, for example `http://localhost:3000/api/v1` |
| `VITE_DEMO` | Set to `true` to enable demo launch behavior |
| `API_PROXY_TARGET` | Vite development proxy target; defaults to `http://127.0.0.1:3000` |

The repository includes simulator environment files:

- `.env.android-simulator`: Android emulator API URL (`10.0.2.2`)
- `.env.ios-simulator`: iOS simulator API URL (`localhost`)

For normal web development, no frontend environment file is normally required because Vite proxies `/api` to the backend.

## Using the application

1. Open http://localhost:5173.
2. Sign in with an account created by the backend or the seed command.
3. Use the navigation menu to open workspace and administration pages.
4. Use **Settings** to change the theme and language.
5. Users see features according to their assigned roles and permissions.

Seed data includes accounts such as `admin@example.test`, `dara@example.test`, `sok@example.test`, `nary@example.test`, and `ceo@example.test`. Every seeded account uses the value configured in `SEED_PASSWORD`.

## Build

Build every workspace package:

```bash
pnpm build
```

Build only the frontend:

```bash
pnpm --filter frontend build
```

The browser build is generated in `dist/`.

## Tests

Run unit tests:

```bash
pnpm test
```

Run frontend unit tests only:

```bash
pnpm --filter frontend test
```

Run end-to-end tests. The frontend and backend must be running:

```bash
pnpm e2e
```

To target a running preview server:

```bash
PREVIEW_URL=http://localhost:5173 pnpm e2e
```

## Android

Build the web app for the Android simulator and synchronize Capacitor:

```bash
pnpm build:android:simulator
```

Open the native project:

```bash
cd apps/frontend
npx cap open android
```

The Android emulator can reach the host backend at `http://10.0.2.2:3000/api/v1`.

## iOS

On macOS, build the web app for the iOS simulator and synchronize Capacitor:

```bash
pnpm build:ios:simulator
```

Open the native project:

```bash
cd apps/frontend
npx cap open ios
```

The iOS simulator is configured to use `http://localhost:3000/api/v1`.

## Project structure

```text
apps/frontend/
├── src/
│   ├── App.vue              # Main application shell and workspace pages
│   ├── api.ts               # API client and session store
│   ├── i18n.ts              # English/Khmer localization
│   ├── Employees.vue        # Employee management
│   ├── Organizations.vue    # Organization management
│   ├── Roles.vue            # Role management
│   ├── Permissions.vue      # Permission management
│   ├── Scanner.vue          # QR scanner
│   └── ...
├── e2e/                     # Playwright end-to-end tests
├── android/                 # Android Capacitor project
├── ios/                     # iOS Capacitor project
├── capacitor.config.ts
├── vite.config.ts
└── package.json
```
