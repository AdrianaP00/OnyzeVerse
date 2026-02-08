# OnyzeVerse Challenge API

A complete and automated solution for the OnyzeVerse challenge built with **Express.js** and **TypeScript**.

## 🎯 Features

- ✅ **Clean, layered architecture** — Controllers, services, routes, and middleware with clear separation of concerns
- ✅ **Object-oriented design** — TypeScript interfaces and classes for every component
- ✅ **Resilience** — Automatic retries with exponential backoff, robust error handling
- ✅ **DRY principle** — Reusable services and a shared HTTP client
- ✅ **Full automation** — Build the entire OnyzeVerse from a goal map with a single request
- ✅ **Dockerized** — Multi-stage Docker build and Docker Compose for one-command deployment
- ✅ **Comprehensive tests** — Unit and integration tests with Jest + Supertest

## 📁 Project Structure

```
├── src/
│   ├── app.ts                       # Express app factory
│   ├── server.ts                    # Server entry point
│   ├── index.ts                     # Barrel exports
│   ├── config/
│   │   └── index.ts                 # Environment & app configuration
│   ├── controllers/
│   │   ├── build.controller.ts      # POST /api/build orchestration
│   │   ├── celestial-object.controller.ts  # CRUD for polyanets, soloons, comeths
│   │   ├── health.controller.ts     # GET /health
│   │   └── map.controller.ts        # GET /api/map/:candidateId/goal
│   ├── middlewares/
│   │   ├── error-handler.middleware.ts  # Global error handler
│   │   └── validation.middleware.ts     # Zod-based request validation
│   ├── models/
│   │   └── types.ts                 # TypeScript type definitions & interfaces
│   ├── routes/
│   │   ├── index.ts                 # Route aggregator
│   │   ├── build.routes.ts
│   │   ├── celestial-object.routes.ts
│   │   ├── health.routes.ts
│   │   └── map.routes.ts
│   ├── utils/
│   │   ├── app-error.ts             # Custom AppError class
│   │   ├── async-handler.ts         # Async route handler wrapper
│   │   └── logger.ts                # Pino structured logger
│   ├── validation/
│   │   └── schemas.ts               # Zod validation schemas
│   └── services/
│       ├── onyzeverse-client.service.ts  # HTTP client for the OnyzeVerse API
│       ├── map-parser.service.ts         # Goal map parser
│       └── builder.service.ts            # Build orchestrator with retry logic
├── tests/
│   ├── controllers/                 # Controller unit tests
│   ├── services/                    # Service unit tests
│   ├── middlewares/                 # Middleware unit tests
│   ├── fixtures/                    # Test fixtures (example maps)
│   └── integration/                 # Route integration tests (supertest)
├── examples/
│   └── client-example.ts            # Node.js client usage examples
├── postman/
│   └── OnyzeVerse_API.postman_collection.json  # Postman collection
├── Dockerfile                       # Multi-stage production build
├── docker-compose.yml               # One-command deployment
├── jest.config.js
├── tsconfig.json
└── package.json
```

## 📦 Installation

```bash
npm install
```

## 🚀 Usage

### Development

```bash
npm run dev
```

### Production

```bash
npm run build
npm start
```

### Docker

```bash
# Build and run with Docker Compose
docker compose up --build -d

# Or build and run manually
docker build -t onyzeverse-api .
docker run -p 3000:3000 onyzeverse-api
```

The API starts on **http://localhost:3000** by default.

## ⚙️ Environment Variables

| Variable              | Default                              | Description                    |
| --------------------- | ------------------------------------ | ------------------------------ |
| `PORT`                | `3000`                               | Server listen port             |
| `ONYZEVERSE_BASE_URL` | `https://onyzeverse.vercel.app`      | OnyzeVerse upstream API URL    |
| `NODE_ENV`            | —                                    | `production` in Docker         |
| `LOG_LEVEL`           | `info`                               | Pino log level (`debug`, `info`, `warn`, `error`) |

## 🌍 API Endpoints

### 1. Health Check

```http
GET /health
```

**Response** `200`:
```json
{ "status": "OK", "message": "OnyzeVerse API is running" }
```

### 2. Build OnyzeVerse from Goal Map

```http
POST /api/build?candidateId=YOUR_CANDIDATE_ID
```

Automatically:
1. Fetches the goal map for the candidate
2. Parses all celestial objects
3. Clears the existing map
4. Creates objects in order: POLYanets → SOLoons → comETHs
5. Returns a detailed report

**Response** `200`:
```json
{
  "success": true,
  "summary": {
    "created": 100,
    "failed": 0,
    "totalTime": "12.34s",
    "successRate": "100.0%",
    "stepTimings": [
      { "step": "fetchGoalMap", "durationMs": 250 },
      { "step": "parseGoalMap", "durationMs": 2 },
      { "step": "clearMap", "durationMs": 3500 },
      { "step": "createPOLYanets", "durationMs": 4200 },
      { "step": "createSOLoons", "durationMs": 3100 },
      { "step": "createcomETHs", "durationMs": 1290 }
    ]
  }
}
```

### 3. Create POLYanet

```http
POST /api/polyanets
Content-Type: application/json

{
  "candidateId": "your-candidate-id",
  "row": 0,
  "column": 0
}
```

### 4. Create SOLoon

```http
POST /api/soloons
Content-Type: application/json

{
  "candidateId": "your-candidate-id",
  "row": 0,
  "column": 1,
  "color": "blue"
}
```

Valid colors: `blue`, `red`, `purple`, `white`

### 5. Create comETH

```http
POST /api/comeths
Content-Type: application/json

{
  "candidateId": "your-candidate-id",
  "row": 1,
  "column": 0,
  "direction": "up"
}
```

Valid directions: `up`, `down`, `left`, `right`

### 6. Delete Celestial Object

```http
DELETE /api/polyanets?candidateId=your-candidate-id&row=0&column=0
```

Also works with `/api/soloons` and `/api/comeths`. Parameters are passed as query strings.

### 7. Get Goal Map

```http
GET /api/map/:candidateId/goal
```

## 🏗️ Architecture

### Core Components

| Component | File | Responsibility |
| --- | --- | --- |
| **OnyzeVerseClient** | `src/services/onyzeverse-client.service.ts` | HTTP client wrapper — CRUD operations against the upstream OnyzeVerse API |
| **MapParserService** | `src/services/map-parser.service.ts` | Parses 2-D goal maps into typed celestial objects (`Polyanet`, `Soloon`, `Cometh`) |
| **BuilderService** | `src/services/builder.service.ts` | Orchestrates the full build workflow: clear → create (with retries & backoff) |
| **BuildController** | `src/controllers/build.controller.ts` | Handles `POST /build` — ties parsing and building together |
| **CelestialObjectController** | `src/controllers/celestial-object.controller.ts` | Individual create/delete endpoints with input validation |
| **MapController** | `src/controllers/map.controller.ts` | Proxy for fetching goal maps |
| **HealthController** | `src/controllers/health.controller.ts` | Simple health check |
| **Error Handler** | `src/middlewares/error-handler.middleware.ts` | Global Express error-handling middleware |

### Request Flow

```
Client Request
  └─▶ Express Router (src/routes/index.ts)
        ├─▶ /health           → HealthController.check
        ├─▶ /api/build        → BuildController.build
        │     ├─▶ OnyzeVerseClient.getGoalMap()
        │     ├─▶ MapParserService.parseGoalMap()
        │     └─▶ BuilderService.buildUniverse()
        │           ├─▶ clearMap() → OnyzeVerseClient.deleteObject()
        │           └─▶ createWithRetry() → OnyzeVerseClient.create*()
        ├─▶ /api/polyanets|soloons|comeths  → CelestialObjectController
        └─▶ /api/map/:id/goal              → MapController.getGoalMap
              └─▶ errorHandler middleware (on errors)
```

## 🔄 Build Workflow

```
1. POST /api/build?candidateId=X
   ↓
2. Fetch goal map from upstream API
   ↓
3. Validate & parse map → extract typed objects
   ↓
4. Clear existing map (DELETE all current objects)
   ↓
5. Create POLYanets (sequential, with retry)
   ↓
6. Create SOLoons (sequential, with retry)
   ↓
7. Create comETHs (sequential, with retry)
   ↓
8. Return summary report with stats
```

> **Note:** The clear step issues `DELETE` requests for every object found on the current map, ensuring a clean slate before placing goal objects.

## 🛡️ Resilience

- **Automatic retries** — Up to 3 attempts per object with exponential backoff (1 s → 2 s → 4 s)
- **Rate-limit awareness** — Detects HTTP 429 / 5xx and retries automatically
- **Request throttling** — 500 ms delay between API calls to avoid triggering rate limits
- **Graceful error handling** — Failures are tracked and reported without stopping the build
- **Input validation** — Zod schema validation middleware validates required fields, types, colors, and directions

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

**Test structure:**

| Directory | Scope |
| --- | --- |
| `tests/controllers/` | Unit tests for each controller |
| `tests/services/` | Unit tests for `BuilderService`, `MapParserService`, `OnyzeVerseClient` |
| `tests/middlewares/` | Unit tests for the error-handler middleware |
| `tests/integration/` | End-to-end route tests using Supertest |

## 🧪 cURL Examples

```bash
# Health check
curl http://localhost:3000/health

# Build the full map
curl -X POST "http://localhost:3000/api/build?candidateId=demo"

# Create a POLYanet
curl -X POST http://localhost:3000/api/polyanets \
  -H "Content-Type: application/json" \
  -d '{"candidateId":"demo","row":0,"column":0}'

# Create a SOLoon
curl -X POST http://localhost:3000/api/soloons \
  -H "Content-Type: application/json" \
  -d '{"candidateId":"demo","row":0,"column":1,"color":"blue"}'

# Create a comETH
curl -X POST http://localhost:3000/api/comeths \
  -H "Content-Type: application/json" \
  -d '{"candidateId":"demo","row":1,"column":0,"direction":"up"}'

# Delete an object
curl -X DELETE "http://localhost:3000/api/polyanets?candidateId=demo&row=0&column=0"

# Get goal map
curl http://localhost:3000/api/map/demo/goal
```

> A **Postman collection** is also available in `postman/OnyzeVerse_API.postman_collection.json`.

## 📊 Console Output Example

```
🚀 Starting OnyzeVerse construction...
   📊 Objects to create: 27
   🪐 POLYanets: 10
   🌕 SOLoons: 12
   ☄️  comETHs: 5

🪐 Creating POLYanets...
  ✅ POLYanet at (0, 0)
  ✅ POLYanet at (0, 6)
  ...

🌕 Creating SOLoons...
  ✅ SOLoon (blue) at (1, 1)
  ✅ SOLoon (red) at (2, 5)
  ...

☄️  Creating comETHs...
  ✅ comETH (up) at (3, 3)
  ✅ comETH (left) at (4, 4)
  ...

==================================================
🌌 OnyzeVerse Construction Complete!
==================================================
✅ Successfully created: 27
❌ Failed to create: 0
⏱️  Total time: 12.34s
📊 Success rate: 100.0%
```

## 🎓 Design Principles

### Clean Code
- Descriptive naming throughout
- Small, single-purpose functions
- JSDoc comments on public APIs

### SOLID
- **Single Responsibility** — Each class owns one concern (HTTP calls, parsing, orchestration…)
- **Open/Closed** — New celestial object types can be added without modifying existing services
- **Liskov Substitution** — Polymorphic interfaces for celestial objects
- **Interface Segregation** — Focused, cohesive type definitions
- **Dependency Inversion** — `OnyzeVerseClient` is injected into controllers and services

### Error Handling
- Try-catch at every async boundary
- Exponential backoff retries
- Detailed failure reports

## 📝 License

MIT
