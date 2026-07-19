# ComplyOS Practice Management OS Monorepo

Enterprise Operating System for Chartered Accountant (CA) and CPA Firms. Designed with Hexagonal Architecture, Domain-Driven Design (DDD), and CQRS, using Next.js 15, NestJS, and Prisma.

---

## 1. Directory Structure

```
complyos-monorepo/
├── apps/
│   ├── backend/               # NestJS REST API
│   └── frontend/              # Next.js 15 Web Application
├── packages/
│   ├── typescript-config/     # Shared compiler configs (Next.js, NestJS, Base)
│   ├── eslint-config/         # Shared linter rules
│   └── shared-types/          # Common types and interfaces library
├── .github/
│   └── workflows/
│       └── ci.yml             # CI testing pipeline
├── docker-compose.yml         # Local Postgres & Redis instances config
├── turbo.json                 # Turborepo task runner caching config
├── pnpm-workspace.yaml        # pnpm workspaces definition
└── package.json               # Root monorepo configuration
```

---

## 2. Prerequisites

Ensure you have the following installed locally:

- **Node.js** >= 20.0.0
- **pnpm** >= 9.0.0 (`corepack enable pnpm`)
- **Docker** and **Docker Compose**
- **PostgreSQL Client** (optional, for direct DB inspections)

---

## 3. Developer Onboarding & Local Setup

Follow these steps to initialize your local development environment:

### Step 1: Clone Repository

```bash
git clone https://github.com/your-org/complyos.git
cd complyos
```

### Step 2: Environment Configuration

Copy the template variables file to create your local environment file:

```bash
cp .env.example .env
```

_Note: Adjust values inside `.env` if your local Postgres or Redis ports differ._

### Step 3: Spin Up Infrastructure Containers

Start local PostgreSQL and Redis databases using Docker:

```bash
docker compose up -d
```

### Step 4: Install Workspace Dependencies

```bash
pnpm install
```

_This command resolves dependencies across all apps and shared libraries, and configures Husky git hooks._

### Step 5: Database Schema Compilation & Seeding

Compile the database models and run seed scripts:

```bash
# Generate the Prisma Client
pnpm --filter @complyos/backend prisma:generate

# Execute migrations to align the database tables
pnpm --filter @complyos/backend prisma:migrate

# Seed static permissions, roles, and a default admin user
pnpm --filter @complyos/backend prisma:seed
```

### Step 6: Start Development Servers

Run the development pipeline in parallel:

```bash
pnpm dev
```

- **Frontend Client:** http://localhost:3000
- **Backend API Server:** http://localhost:4000/api/v1
- **API Interactive Documentation (Swagger):** http://localhost:4000/api/docs

---

## 4. Development Operations (Turborepo Commands)

Run tasks across all workspaces from the root directory:

- **Build all workspaces:** `pnpm build`
- **Run linter rules:** `pnpm lint`
- **Auto-format codebase:** `pnpm format`
- **Execute test suites:** `pnpm test`

To target a specific package or app, append the filter parameter:

```bash
pnpm --filter @complyos/backend dev
```

---

## 5. Coding Standards & Conventions

### 5.1 Branching Strategy

- **`main` Branch:** Protected. Contains stable production releases.
- **`develop` Branch:** Integration path for current release cycle iterations.
- **Feature Branches (`feature/*`):** Created from `develop`. Named according to issues: `feature/crm-client-onboard`.
- **Hotfix Branches (`hotfix/*`):** Branched directly from `main` to address critical production issues.

### 5.2 Commit Message Rules (Commitlint)

Commit messages must follow the conventional commits standard:
`<type>(<scope>): <short description>`

- _Types:_ `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`.
- _Scope:_ The directory or module being modified (e.g., `crm`, `billing`, `shared-types`).
- _Example:_ `feat(crm): implement PAN formatting validation rules on client profiles`

### 5.3 Definition of Done (DoD)

Before submitting a pull request to `develop`, ensure:

1.  All projects compile without errors (`pnpm build`).
2.  Lints and format checks pass (`pnpm lint`).
3.  Unit test coverage is 80% or higher.
4.  Database RLS rules are validated with integration tests.
