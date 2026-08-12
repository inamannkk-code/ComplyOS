# ComplyOS Production Operations & Maintenance Runbook

## 1. INCIDENT TRIAGE & TROUBLESHOOTING

### Scenario A: Frontend Application Unreachable (HTTP 502 / 504)

1. Check Nginx container status:
   ```bash
   docker compose -f docker-compose.prod.yml ps nginx
   docker compose -f docker-compose.prod.yml logs --tail=100 nginx
   ```
2. Check Frontend container status:
   ```bash
   docker compose -f docker-compose.prod.yml ps frontend
   docker compose -f docker-compose.prod.yml logs --tail=100 frontend
   ```
3. Restart frontend service cleanly:
   ```bash
   docker compose -f docker-compose.prod.yml restart frontend
   ```

### Scenario B: API Backend Errors or Database Connection Failures

1. Check readiness health endpoint:
   ```bash
   curl -i http://localhost/api/v1/health/readiness
   ```
2. Check backend service logs:
   ```bash
   docker compose -f docker-compose.prod.yml logs --tail=100 backend
   ```
3. Check PostgreSQL database container status & connection pool:
   ```bash
   docker compose -f docker-compose.prod.yml ps postgres
   docker compose -f docker-compose.prod.yml exec postgres pg_isready -U postgres -d complyos
   ```

### Scenario C: Background Queue Delay or BullMQ Processing Halt

1. Check Redis container health:
   ```bash
   docker compose -f docker-compose.prod.yml exec redis redis-cli ping
   ```
2. Inspect BullMQ error logs in backend service:
   ```bash
   docker compose -f docker-compose.prod.yml logs --tail=200 backend | grep -i "bullmq"
   ```

---

## 2. ROUTINE MAINTENANCE PROCEDURES

### Daily Database Backup Execution

```bash
./scripts/backup-postgres.sh
```

### Database Restore & Verification

```bash
./scripts/restore-postgres.sh /tmp/complyos-backups/complyos-YYYY-MM-DD-HHMMSS.dump
```

### Log Inspection

```bash
# Stream combined production container logs
docker compose -f docker-compose.prod.yml logs -f --tail=100
```
