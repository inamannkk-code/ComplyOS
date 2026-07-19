# ComplyOS: Technical Architecture Blueprint

## Hexagonal, Domain-Driven Design (DDD) & CQRS Specification

---

## 1. Architectural Patterns Overview

ComplyOS is built as a modular system designed for scalability, loose coupling, and strict separation of business logic from external frameworks. To achieve this, it combines **Hexagonal Architecture (Ports & Adapters)**, **Domain-Driven Design (DDD)**, and **CQRS (Command Query Responsibility Segregation)**.

```
                  ┌──────────────────────────────────────────────┐
                  │                INFRASTRUCTURE                │
                  │  (REST Controllers, SQS/BullMQ, Prisma DB)   │
                  │                      │                       │
                  │                      ▼                       │
                  │         ┌─────────────────────────┐          │
                  │         │    APPLICATION LAYER    │          │
                  │         │  (Commands/Queries/Use  │          │
                  │         │         Cases)          │          │
                  │         │            │            │          │
                  │         │            ▼            │          │
                  │         │   ┌─────────────────┐   │          │
                  │  (Port) ◄───┤  DOMAIN LAYER   ├─► │ (Port)   │
                  │         │   │ (Aggregates,    │   │          │
                  │         │   │  Entities, VOs) │   │          │
                  │         │   └─────────────────┘   │          │
                  │         └─────────────────────────┘          │
                  │                      ▲                       │
                  │                      │                       │
                  │        (Adapters: Implement Ports)           │
                  └──────────────────────────────────────────────┘
```

### 1.1 Hexagonal Architecture (Ports & Adapters)

- **The Core (Domain + Application):** Inside the hexagon. It contains all the business rules, calculations, and domain logic. It has zero knowledge of the database (Prisma), the web framework (NestJS), queues (BullMQ), or delivery channels.
- **Ports (Interfaces):** The boundaries of the hexagon.
  - _Driver Ports (Inbound):_ Define how the outside world calls the core (e.g., Use Cases, Command Handlers).
  - _Driven Ports (Outbound):_ Define how the core communicates with the outside world (e.g., `UserRepository` interface, `StorageService` interface).
- **Adapters (Implementations):** Outside the hexagon.
  - _Driver Adapters (Inbound):_ Listen to external triggers (e.g., NestJS HTTP Controllers, Socket.io event gateways, BullMQ processors) and map them to Inbound Ports.
  - _Driven Adapters (Outbound):_ Implement the Outbound Ports (e.g., `PrismaUserRepository`, `AWSS3StorageAdapter`, `TwilioSmsAdapter`).

### 1.2 Domain-Driven Design (DDD) Components

- **Bounded Contexts:** Cohesive business units (e.g., `billing`, `workflow`, `dms`, `crm`) that operate with isolated models.
- **Entities:** Domain objects defined by their unique identity rather than their attributes (e.g., `Client` with a persistent ID).
- **Value Objects:** Immutable objects defined entirely by their attributes (e.g., `Money` wrapping amount and currency, or `GstNumber` wrapping validation rules).
- **Aggregates:** A cluster of associated objects treated as a single unit for data changes. The **Aggregate Root** is the only entry point for modifications, maintaining domain invariants (e.g., an `Invoice` aggregate containing `InvoiceItem` list).
- **Domain Events:** Events representing past business occurrences within the domain (e.g., `InvoiceGeneratedEvent`). They decouple aggregates and contexts.

### 1.3 Command Query Responsibility Segregation (CQRS)

- **Commands:** Intended to modify state (create, update, delete). They do not return data (except transaction identifiers/status) and are processed via Command Handlers.
- **Queries:** Intended to retrieve data. They are read-only, bypass domain logic and aggregates, and fetch projection models directly using optimized SQL or Prisma queries for maximum read performance.

---

## 2. Directory & Folder Structure

ComplyOS uses a monorepo structure. Below is the detailed layout of the workspace.

```
complyos-monorepo/
├── apps/
│   ├── backend/                      # NestJS Application
│   │   ├── src/
│   │   │   ├── main.ts               # Application entry point
│   │   │   ├── app.module.ts         # Root module loading contexts
│   │   │   ├── shared-kernel/        # Shared code across domains
│   │   │   │   ├── domain/           # Base Entity, ValueObject, DomainEvent definitions
│   │   │   │   ├── application/      # Shared interceptors, transaction decorators
│   │   │   │   └── infrastructure/   # Database clients (Prisma), Redis wrappers
│   │   │   └── contexts/             # Bounded Contexts
│   │   │       ├── billing/          # Billing Bounded Context (Example)
│   │   │       │   ├── billing.module.ts
│   │   │       │   ├── domain/       # Inside Hexagon: Core Business Domain
│   │   │       │   │   ├── aggregates/
│   │   │       │   │   │   └── invoice/
│   │   │       │   │   │       ├── invoice.aggregate.ts
│   │   │       │   │   │       ├── invoice-item.entity.ts
│   │   │       │   │   │       └── value-objects/
│   │   │       │   │   │           ├── currency.value-object.ts
│   │   │       │   │   │           └── discount.value-object.ts
│   │   │       │   │   ├── events/
│   │   │       │   │   │   └── invoice-created.event.ts
│   │   │       │   │   └── ports/    # Outbound Port interfaces
│   │   │       │   │       ├── invoice-repository.port.ts
│   │   │       │   │       └── billing-ledger-sync.port.ts
│   │   │       │   ├── application/  # Inside Hexagon: Use cases & orchestrations
│   │   │       │   │   ├── commands/ # CQRS Write Handlers
│   │   │       │   │   │   ├── create-invoice/
│   │   │       │   │   │   │   ├── create-invoice.command.ts
│   │   │       │   │   │   │   └── create-invoice.handler.ts
│   │   │       │   │   │   └── apply-payment/
│   │   │       │   │   ├── queries/  # CQRS Read Handlers
│   │   │       │   │   │   ├── get-invoice-by-id/
│   │   │       │   │   │   └── list-client-invoices/
│   │   │       │   │   └── events/   # Domain Event Handlers (Subscribers)
│   │   │       │   │       └── handlers/
│   │   │       │   │           └── when-timesheet-approved.handler.ts
│   │   │       │   └── infrastructure/ # Outside Hexagon: Adapters
│   │   │       │       ├── controllers/ # HTTP REST endpoints
│   │   │       │       │   ├── billing.controller.ts
│   │   │       │       │   └── requests/
│   │   │       │       │       └── create-invoice.request.ts
│   │   │       │       ├── persistence/ # Database access implementation
│   │   │       │       │   ├── prisma-invoice.repository.ts
│   │   │       │       │   ├── prisma-invoice.mapper.ts
│   │   │       │       │   └── prisma-billing.models.ts
│   │   │       │       ├── gateways/    # WebSockets / Webhook handlers
│   │   │       │       └── external/    # Third-party API clients (Stripe, Tally)
│   │   │       │           └── tally-sync.adapter.ts
│   │   │       ├── dms/
│   │   │       ├── workflow/
│   │   │       └── crm/
│   │   ├── prisma/                   # Prisma Schema and Migrations
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── docker/
│   │   │   ├── Dockerfile
│   │   │   └── docker-compose.yml
│   │   ├── test/                     # Global integration and E2E tests
│   │   └── package.json
│   │
│   └── frontend/                     # Next.js Application
│       ├── public/
│       ├── src/
│       │   ├── app/                  # Next.js 15 App Router
│       │   │   ├── layout.tsx
│       │   │   ├── page.tsx
│       │   │   ├── providers.tsx         # ReactQuery, Theme, Auth Providers
│       │   │   ├── dashboard/            # Protected Client/Staff Dashboard
│       │   │   │   ├── layout.tsx
│       │   │   │   └── page.tsx
│       │   │   └── billing/              # Billing routes
│       │   │       ├── page.tsx
│       │   │       └── [invoiceId]/
│       │   ├── components/               # Design system & ShadCN components
│       │   │   ├── ui/                   # Primitive ShadCN components
│       │   │   └── shared/               # Reusable custom UI components
│       │   ├── features/                 # Modular feature domains
│       │   │   ├── billing/
│       │   │   │   ├── components/       # Feature-specific components
│       │   │   │   │   ├── invoice-detail.tsx
│       │   │   │   │   └── invoice-list.tsx
│       │   │   │   ├── hooks/            # TanStack Query mutations/queries
│       │   │   │   │   ├── use-invoices.ts
│       │   │   │   │   └── use-pay-invoice.ts
│       │   │   │   ├── services/         # API clients
│       │   │   │   │   └── billing-api.ts
│       │   │   │   ├── schemas/          # Zod validation schemas
│       │   │   │   │   └── create-invoice.schema.ts
│       │   │   │   └── types/            # TypeScript models
│       │   │   │       └── billing.types.ts
│       │   │   ├── dms/
│       │   │   └── workflows/
│       │   ├── lib/                      # Base configurations
│       │   │   ├── api-client.ts         # Axios/Fetch setup with interceptors
│       │   │   ├── socket-client.ts      # Socket.io connection setup
│       │   │   └── utils.ts              # ShadCN classes merger helpers
│       │   ├── styles/
│       │   │   └── globals.css
│       │   └── package.json
│       └── next.config.ts
│
├── infrastructure/                   # Kubernetes, Terraform, Helm Configurations
│   ├── k8s/
│   │   ├── base/
│   │   │   ├── deployment.yaml
│   │   │   ├── service.yaml
│   │   │   └── ingress.yaml
│   │   └── overlays/
│   │       ├── staging/
│   │       └── production/
│   └── terraform/
└── package.json
```

---

## 3. Coding & Naming Standards

### 3.1 Coding Standards

- **Strict TypeScript Compiling:** `"strict": true` and `"noImplicitAny": true` are enforced in `tsconfig.json`. Explicit type annotations are required for public functions, arguments, and return types.
- **Immutability:** State changes within the Domain Layer are prohibited unless routed through Aggregates. Use Readonly arrays and frozen objects for Value Objects.
- **No Framework Leakage:** Infrastructure classes (such as Prisma models or NestJS decorators) must not leak into the Domain or Application layers. Database records are translated into Domain models using dedicated mapper classes.

### 3.2 Naming Standards

| Element Type            | Case / Notation | Suffix / Pattern                   | Example                   |
| :---------------------- | :-------------- | :--------------------------------- | :------------------------ |
| **Ports (Outbound)**    | PascalCase      | `*RepositoryPort`, `*ServicePort`  | `InvoiceRepositoryPort`   |
| **Adapters (Driven)**   | PascalCase      | `Prisma*Repository`, `AWS*Adapter` | `PrismaInvoiceRepository` |
| **Command DTOs**        | PascalCase      | `*Command`                         | `CreateInvoiceCommand`    |
| **Query DTOs**          | PascalCase      | `*Query`                           | `GetInvoiceByIdQuery`     |
| **Command Handlers**    | PascalCase      | `*Handler`                         | `CreateInvoiceHandler`    |
| **Domain Events**       | PascalCase      | `*Event` (Past tense)              | `InvoiceGeneratedEvent`   |
| **Aggregates/Entities** | PascalCase      | Singular noun                      | `Invoice`                 |
| **Value Objects**       | PascalCase      | `*ValueObject` or Singular noun    | `Currency`                |
| **Controllers**         | PascalCase      | `*Controller`                      | `BillingController`       |
| **Zod Schemas**         | camelCase       | `*Schema`                          | `createInvoiceSchema`     |
| **React Hooks**         | camelCase       | `use*` prefix                      | `useInvoices`             |

---

## 4. Error Handling & Standards

### 4.1 Domain Errors vs. Infrastructure Errors

1.  **Domain Exceptions:** Business rule violations (e.g., `InvoiceAlreadyPaidException`). These are handled in the Application layer, returning structured, user-friendly messages with clean trace logs.
2.  **Infrastructure Exceptions:** Technical issues (e.g., `DatabaseConnectionException`, `StorageTimeoutException`). These are logged with stack traces and returned to clients as generic server errors.

### 4.2 RFC 7807 Problem Details

The API returns error payloads conforming to the **RFC 7807** standard. This provides consistent, machine-readable details about errors.

```json
{
  "type": "https://api.complyos.com/errors/invalid-invoice-state",
  "title": "Invalid Invoice State Transition",
  "status": 409,
  "detail": "Invoice cannot transition from DRAFT directly to FILED without approval.",
  "instance": "/invoices/inv_89230/status",
  "code": "INVOICE_NOT_APPROVED",
  "invalidParams": [
    {
      "name": "status",
      "reason": "Missing required approval signature from Manager."
    }
  ]
}
```

### 4.3 Global NestJS Exception Filters

The backend implements a global exception filter that intercepts all uncaught exceptions, maps domain errors to matching HTTP status codes, formats the payload according to RFC 7807, and logs structural metadata.

---

## 5. Logging Standards

### 5.1 Structured Logging Setup (Winston/Pino)

All console and file outputs are written in structured JSON format. In production environments, logs are routed directly to standard output (`stdout`) to comply with Twelve-Factor App guidelines.

### 5.2 Context Tagging & Correlation IDs

Every incoming HTTP request, WebSocket event, or background job generates a unique `x-correlation-id` at the API Gateway. This ID is propagated through the execution context using NestJS interception layers and `AsyncLocalStorage` (via Winston/Pino contexts).

```json
{
  "timestamp": "2026-07-20T00:59:00.125Z",
  "level": "error",
  "correlationId": "corr_abc123xyz789",
  "userId": "usr_78912",
  "tenantId": "tnt_45690",
  "context": "BillingModule.CreateInvoiceHandler",
  "message": "Failed to create invoice due to ledger sync timeout.",
  "exception": {
    "name": "LedgerSyncException",
    "message": "Gateway connection timed out after 5000ms",
    "stack": "LedgerSyncException: Gateway connection timed out...\n    at TallySyncAdapter.syncInvoice..."
  }
}
```

---

## 6. API Standards & Versioning

### 6.1 REST API Design Conventions

- **Path naming:** Plural nouns for resource identifiers (e.g., `/api/v1/clients`, `/api/v1/billing/invoices`).
- **HTTP Methods:**
  - `GET`: Read resource details. Safe and idempotent.
  - `POST`: Create resources or execute operations. Non-idempotent.
  - `PUT`: Update a resource entirely. Idempotent.
  - `PATCH`: Perform a partial update. Non-idempotent.
  - `DELETE`: Remove a resource. Idempotent.
- **Idempotency Keys:** Mutating requests (`POST` / `PATCH`) accept an `Idempotency-Key` header. This prevents duplicate transactions by caching responses in Redis for 24 hours.

### 6.2 API Versioning Strategy

- **URI-Based Versioning:** The primary version identifier is embedded directly in the URL path (e.g., `/api/v1/` and `/api/v2/`).
- **Deprecation Policy:** Deprecated endpoints return a warning header (`Warning: 299 - "API version v1 is deprecated and will be decommissioned on 2027-01-01"`).

### 6.3 WebSocket Standards (Socket.IO)

- **Namespaces:** Isolated paths represent distinct contexts (e.g., `/ws/notifications`, `/ws/workflows`).
- **Event Naming:** Snake-case representing past actions or state indicators (e.g., `timesheet:status_updated`, `audit:query_raised`).
- **Auth Payload:** Token authentication occurs during handshake initialization; unauthorized connections are rejected before WebSocket establishment.

---

## 7. Caching Strategy

```
                          [ Client Browser ]
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │      Edge CDN (Cloudflare)│
                    │   (Static assets, portal) │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │      Next.js Frontend     │
                    │  (Static/Incremental Gen) │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │       API Gateway         │
                    │ (Redis Cache-Aside Guard) │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │      Prisma Database      │
                    │    (Read replicas sync)   │
                    └───────────────────────────┘
```

### 7.1 Cache-Aside Caching (Redis)

Frequently accessed static and analytical data (e.g., compliance calendars, user metadata, and client profile basics) are checked in Redis before hitting PostgreSQL:

1.  Check for the key in the Redis cache.
2.  If the cache hits, return the value.
3.  If the cache misses, query PostgreSQL, populate the cache with a Time-to-Live (TTL) configuration (e.g., 3600s), and return the value.

### 7.2 Cache Invalidation Policy

- **Time-to-Live (TTL):** Eviction times are assigned dynamically based on data dynamics:
  - _Compliance calendars:_ TTL 24 Hours.
  - _Billing aging data:_ TTL 1 Hour.
  - _System settings:_ TTL 7 Days.
- **Event-Driven Eviction:** Mutating commands publish messages on the internal event bus, prompting cache workers to invalidate corresponding cache keys immediately (e.g., updating a client profile invalidates both `client:{id}:profile` and `client:{id}:billing_summary`).

---

## 8. Rate Limiting Strategy

### 8.1 Multi-Layer Rate Limiting

ComplyOS protects endpoints at three levels:

1.  **Network/IP-Level Limiting:** Managed at the Cloudflare Edge, dropping repetitive burst traffic.
2.  **Tenant-Level Limiting:** Rate limiting based on the active client subscription level, ensuring fair use of resources.
3.  **User-Level Limiting:** Applied to individual user accounts to prevent scraping or brute-force attempts.

### 8.2 Sliding Window Token-Bucket Implementation (Redis-Backed)

Rate limit rules are evaluated within a sliding window stored in Redis. The request quota varies by endpoint severity:

| Endpoint Path        | Rate Limit Rule                  | Implementation Guard        | Error Code              |
| :------------------- | :------------------------------- | :-------------------------- | :---------------------- |
| `/api/v1/auth/login` | 5 requests per minute per IP     | Redis Token Bucket          | `429 Too Many Requests` |
| `/api/v1/dms/upload` | 20 uploads per minute per Tenant | NestJS Throttler Guard      | `429 Too Many Requests` |
| `/api/v1/reports/*`  | 10 exports per hour per User     | Redis Sliding Window        | `429 Too Many Requests` |
| `/api/v1/*` (Global) | 100 requests per minute per IP   | Cloudflare WAF Rate Limiter | `429 Too Many Requests` |

---

## 9. Health Checks

To monitor system viability in orchestration platforms (Kubernetes / ECS), the API exposes a `/health` resource.

### 9.1 Verification Engine Schema

The health check endpoint queries core dependencies and returns status metrics:

- **Liveness Probe (`/health/liveness`):** Verifies the HTTP process is running. Returns `200 OK` instantly.
- **Readiness Probe (`/health/readiness`):** Performs active checks on critical external systems.

```json
{
  "status": "ok",
  "timestamp": "2026-07-20T00:59:30Z",
  "details": {
    "database": {
      "status": "up",
      "latencyMs": 4
    },
    "redis": {
      "status": "up",
      "latencyMs": 1
    },
    "s3Storage": {
      "status": "up",
      "latencyMs": 42
    },
    "elasticsearch": {
      "status": "up",
      "latencyMs": 15
    },
    "diskUsage": {
      "status": "up",
      "percentageUsed": 34.2
    },
    "memoryUsage": {
      "status": "up",
      "heapUsedBytes": 128450120,
      "heapMaxBytes": 512000000
    }
  }
}
```

---

## 10. Observability

Observability in ComplyOS is managed using the OpenTelemetry standard, which provides standard integrations for traces, metrics, and logs.

```
       ┌───────────────────────┐
       │   ComplyOS Service    │
       │ (NestJS + Prisma Client)
       └──────────┬────────────┘
                  │
                  ▼ (OpenTelemetry API / Protocol)
       ┌───────────────────────┐
       │   OTel Collector      │
       └──────────┬────────────┘
                  │
      ┌───────────┼───────────┐
      ▼           ▼           ▼
 [Jaeger]   [Prometheus]   [Loki]
 (Traces)    (Metrics)     (Logs)
```

### 10.1 Distributed Tracing (OpenTelemetry + Jaeger)

- **Span propagation:** Spans trace requests from Next.js user interactions, through the API gateway and internal NestJS microservices, down to SQL queries executed by Prisma.
- **External Calls:** Calls to external systems (e.g., S3, Twilio, external bank portals) are wrapped in custom spans to identify latency bottlenecks.

### 10.2 Application Metrics (Prometheus)

The backend exposes metrics at `/metrics` for Prometheus scraping. Key performance metrics (SLIs/SLOs) tracked include:

- **HTTP Request Latency (Histogram):** Latency distribution grouped by route and response code.
- **Prisma Connection Pool Utilization (Gauge):** Active vs. idle connections in the database pool.
- **BullMQ Job Process Times (Summary):** Execution duration of background filing checks.
- **Tenant Resource Usage (Gauge):** Active database and storage allocation per tenant.

### 10.3 Log Aggregation (Grafana Loki / ELK)

- All structured JSON logs are collected via Promtail/Fluentbit and pushed to Grafana Loki or ELK.
- Dashboards link log traces with Prometheus metrics using correlation IDs, enabling quick diagnostics.
