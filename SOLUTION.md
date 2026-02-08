# Solution Overview — OnyzeVerse Builder

This document explains the implemented solution, design choices, and how the service performs the "delete then fill" workflow for building the OnyzeVerse map.

## Problem

Given a goal map for a candidate, the service must fill the map so it matches the goal. Before creating new objects, any existing objects must be removed to ensure a clean state.

## High-level Flow

1. The client POSTs to `/api/build?candidateId=<id>` to start the process.
2. `BuildController` delegates to the service layer.
3. `OnyzeVerseClient` fetches the goal map (`GET /api/map/:candidateId/goal`) from the upstream OnyzeVerse API.
4. `MapParserService` parses the 2-D goal map into typed objects — `Polyanet`, `Soloon` (with color), `Cometh` (with direction). The parser uses text notation (`POLYANET`, `BLUE_SOLOON`, `RIGHT_COMETH`, etc.) and validates values against known enums.
5. `BuilderService.clearMap()` fetches the current map and issues `DELETE` requests for every existing object.
6. `BuilderService.buildUniverse()` creates objects in a deterministic order — POLYanets first, then SOLoons, then comETHs — with retry logic and inter-request delays.
7. A summary with successes, failures, errors, and total time is returned to the client.

## Architecture

The project follows a classic **layered Express architecture**:

```
Routes  →  Controllers  →  Services  →  External API
                              ↕
                           Models / Types
```

### Layers

| Layer | Files | Purpose |
| --- | --- | --- |
| **Routes** | `src/routes/*.ts` | Map HTTP verbs + paths to controller methods |
| **Controllers** | `src/controllers/*.ts` | Request validation, response formatting |
| **Services** | `src/services/*.ts` | Business logic, orchestration, external I/O |
| **Models** | `src/models/types.ts` | Shared TypeScript interfaces and types |
| **Middleware** | `src/middlewares/*.ts` | Global error handling, Zod request validation |
| **Utils** | `src/utils/*.ts` | AppError, async handler, structured logger |
| **Validation** | `src/validation/schemas.ts` | Zod schemas for request validation |
| **Config** | `src/config/index.ts` | Centralized environment configuration |

### Key Classes

- **`OnyzeVerseClient`** (`src/services/onyzeverse-client.service.ts`)
  - Axios-based HTTP wrapper for the upstream OnyzeVerse API.
  - Methods: `getGoalMap()`, `getMap()`, `createPolyanet()`, `createSoloon()`, `createCometh()`, `deleteObject()`.
  - Centralizes error handling and response normalization.

- **`MapParserService`** (`src/services/map-parser.service.ts`)
  - Static utility class with no state.
  - `parseGoalMap()` — iterates the 2-D array and returns typed `Polyanet | Soloon | Cometh` objects.
  - `validateMap()` — ensures the map is a rectangular array.
  - `getMapDimensions()` / `printMap()` — helpers for logging.

- **`BuilderService`** (`src/services/builder.service.ts`)
  - Stateful orchestrator (receives `candidateId` and `OnyzeVerseClient` via constructor injection).
  - `clearMap()` — fetches the current map, classifies cells (supports both numeric type codes and string labels), and deletes each object.
  - `buildUniverse()` — creates objects sequentially with `createWithRetry()`. Tracks per-step timings (clear, create POLYanets, create SOLoons, create comETHs).
  - `createWithRetry()` — up to 3 attempts with exponential backoff (1 s → 2 s → 4 s). Retries on 429, 5xx, connection resets, and timeouts.

- **`BuildController`** (`src/controllers/build.controller.ts`)
  - Receives the `candidateId` query parameter.
  - Coordinates: fetch goal map → validate → parse → build → respond.
  - Measures fetch and parse durations and merges them with build step timings in the response.

- **`CelestialObjectController`** (`src/controllers/celestial-object.controller.ts`)
  - Individual endpoints for creating/deleting polyanets, soloons, and comeths.
  - Request validation is handled by Zod schema middleware (`src/middlewares/validation.middleware.ts`).

- **`HealthController`** / **`MapController`**
  - Lightweight controllers for the `/health` and `/api/map/:candidateId/goal` endpoints.

## Delete-then-Fill Details

1. `BuilderService.clearMap()` calls `OnyzeVerseClient.getMap(candidateId)` to get the **current** map state.
2. It iterates every cell and classifies it:
   - Object-format cells (`{ type: 0 | 1 | 2 }`) — numeric type codes from the upstream API.
   - String-format cells (`POLYANET`, `*_SOLOON`, `*_COMETH`) — fallback/alternative encoding.
3. For each detected object, it calls `OnyzeVerseClient.deleteObject({ candidateId, row, column }, type)` where `type ∈ { polyanets, soloons, comeths }`.
4. Only after all deletions complete does `buildUniverse()` proceed to create the new objects from the parsed goal map.

This approach guarantees a deterministic map state and simplifies placement logic.

## Retry & Throttling Strategy

| Parameter | Value | Purpose |
| --- | --- | --- |
| `MAX_RETRIES` | 3 | Maximum creation attempts per object |
| `RETRY_DELAY` | 1 000 ms | Base delay (doubles with each attempt) |
| `REQUEST_DELAY` | 500 ms | Pause between consecutive API calls |

Retryable conditions: HTTP 429, 500, 502, 503, 504, `ECONNRESET`, timeout.

## Testing

The test suite uses **Jest** with **ts-jest** and **Supertest**:

```bash
npm test               # Run all tests
npm run test:coverage  # Generate coverage report
```

| Suite | Location | What it covers |
| --- | --- | --- |
| Service unit tests | `tests/services/builder.service.test.ts` | Build orchestration, retry logic, result tracking |
| Service unit tests | `tests/services/map-parser.service.test.ts` | Map parsing, cell classification, validation |
| Service unit tests | `tests/services/onyzeverse-client.service.test.ts` | HTTP client calls, error handling |
| Controller unit tests | `tests/controllers/*.test.ts` | Request validation, response codes |
| Middleware tests | `tests/middlewares/error-handler.middleware.test.ts` | Global error handler behavior |
| Integration tests | `tests/integration/routes.test.ts` | Full route → controller → service flow (mocked HTTP) |

All service tests mock `OnyzeVerseClient` (or Axios) to run fast without external dependencies. Integration tests use `supertest` against the Express app.

## Docker

The project ships with a **multi-stage Dockerfile**:

1. **Build stage** (`node:24-alpine`) — installs all dependencies, compiles TypeScript.
2. **Production stage** (`node:24-alpine`) — installs only production dependencies, copies compiled `dist/`, runs as non-root `node` user.

`docker-compose.yml` exposes port 3000 and sets `NODE_ENV=production`.

```bash
docker compose up --build -d   # Build & start
docker compose down             # Stop & remove
```

## Running Locally

```bash
# Install dependencies
npm install

# Development (ts-node, auto-reload not included)
npm run dev

# Production build
npm run build && npm start

# Full build via API
curl -X POST "http://localhost:3000/api/build?candidateId=demo"
```

A **Postman collection** (`postman/OnyzeVerse_API.postman_collection.json`) and a **Node.js client example** (`examples/client-example.ts`) are provided for manual testing.

## Notes & Recommendations

- The upstream API base URL is configurable via `ONYZEVERSE_BASE_URL` (defaults to `https://onyzeverse.vercel.app`).
- For very large maps, consider adding concurrency controls (e.g., batched parallel creation with a concurrency limit) to reduce total build time while staying under rate limits.
- The builder currently deletes objects based on the current map contents. If concurrent actors may modify the same map, consider adding optimistic locking or version checks.
