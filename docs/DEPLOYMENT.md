# ComplyOS Production Deployment Guide

## 1. PRODUCTION ARCHITECTURE OVERVIEW

ComplyOS production is deployed using an isolated multi-container topology orchestrated by Docker Compose (`docker-compose.prod.yml`) and routed via Nginx reverse proxy.

```
                        [ PUBLIC INTERNET ]
                                 │
                   (HTTP:80 / HTTPS:443 - SSL/TLS)
                                 │
                                 ▼
                     [ NGINX REVERSE PROXY ]
                                 │
       ┌─────────────────────────┴─────────────────────────┐
       │                                                   │
       ▼                                                   ▼
[ COMPLYOS-PROD-FRONTEND ]                   [ COMPLYOS-PROD-BACKEND ]
 (Next.js 15 Standalone:3000)                  (NestJS REST API:4000)
       │                                                   │
       └─────────────────────────┬─────────────────────────┘
                                 │
                    [ COMPLYOS-INTERNAL NETWORK ]
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
         ▼                       ▼                       ▼
 [ COMPLYOS-PROD-POSTGRES ] [ COMPLYOS-PROD-REDIS ] [ AWS S3 VAULT ]
   (PostgreSQL 16 DB)        (Redis 7 Cache/Queue)   (Encrypted Documents)
```

---

## 2. PRE-DEPLOYMENT GATES & SECURITY AUDIT

Before triggering a production deployment, verify that all pre-deployment gates pass:

1. **CI/CD Quality Gate**: GitHub Actions `.github/workflows/ci.yml` `validate` job passed (`pnpm lint`, `pnpm build`, `pnpm test`).
2. **Container Registry Tagging**: Immutable image tags published to GHCR (`ghcr.io/inamannkk-code/complyos/backend:<SHA>` and `ghcr.io/inamannkk-code/complyos/frontend:<SHA>`).
3. **Staging Smoke Test**: Automated staging smoke test suite (`scripts/smoke-test.sh`) passed 100% against `https://staging.complyos.com`.
4. **Production Backup Gate**: Latest PostgreSQL database snapshot backup (`scripts/backup-postgres.sh`) verified in S3.
5. **Manual Approval Gate**: GitHub Actions `production` environment requires explicit reviewer authorization.

---

## 3. STEP-BY-STEP DEPLOYMENT SEQUENCE

### Step 1: Execute Production Database Snapshot Backup

```bash
./scripts/backup-postgres.sh
```

### Step 2: Apply Database Schema Migrations

```bash
npx prisma migrate deploy
```

_Note: NEVER run `prisma migrate reset` or `prisma db push` in production._

### Step 3: Pull Production Immutable Container Images

```bash
docker compose -f docker-compose.prod.yml pull
```

### Step 4: Launch Container Stack

```bash
docker compose -f docker-compose.prod.yml up -d
```

### Step 5: Verify Container Health Probes

```bash
# Verify internal container liveness
curl -f http://localhost/health/liveness

# Verify internal container readiness (Database connectivity)
curl -f http://localhost/api/v1/health/readiness
```

---

## 4. ROLLBACK PROCEDURE

If production health checks fail post-deployment:

1. **Identify Previous Target SHA**: Locate previous stable Git commit SHA (e.g., `f10bfc4`).
2. **Rollback Container Images**:
   ```bash
   export IMAGE_SHA=previous_sha_here
   docker compose -f docker-compose.prod.yml up -d --force-recreate
   ```
3. **Database Migration Policy**: Do NOT roll back database migrations automatically unless a tested backward migration script exists.

---

## 5. ENVIRONMENT VARIABLE SPECIFICATION

Production configuration must be populated using `.env.production.example` as a specification template.
No production secrets or private keys must ever be committed to source control.
