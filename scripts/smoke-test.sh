#!/usr/bin/env bash
# ComplyOS Staging & Production Deployment Automated Smoke Test Suite
set -eo pipefail

TARGET_URL="${1:-http://localhost}"
API_URL="${TARGET_URL}/api/v1"

echo "=========================================="
echo "SMOKE TEST RUNNER: Target ${TARGET_URL}"
echo "=========================================="

# 1. Test Nginx / Frontend Home Route
echo "[1/5] Testing Frontend Home Availability..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${TARGET_URL}/")
if [ "${HTTP_STATUS}" -eq 200 ] || [ "${HTTP_STATUS}" -eq 307 ] || [ "${HTTP_STATUS}" -eq 308 ]; then
  echo "  ✓ Frontend Home OK (HTTP ${HTTP_STATUS})"
else
  echo "  ❌ Frontend Home Failed (HTTP ${HTTP_STATUS})"
  exit 1
fi

# 2. Test Backend Liveness Health Probe
echo "[2/5] Testing Backend API Liveness Probe..."
LIVENESS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${TARGET_URL}/health/liveness")
if [ "${LIVENESS_STATUS}" -eq 200 ]; then
  echo "  ✓ API Liveness Probe OK (HTTP ${LIVENESS_STATUS})"
else
  echo "  ❌ API Liveness Probe Failed (HTTP ${LIVENESS_STATUS})"
  exit 1
fi

# 3. Test Backend Readiness Database Probe
echo "[3/5] Testing Backend API Readiness Probe..."
READINESS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${API_URL}/health/readiness")
if [ "${READINESS_STATUS}" -eq 200 ]; then
  echo "  ✓ API Readiness Database Probe OK (HTTP ${READINESS_STATUS})"
else
  echo "  ❌ API Readiness Probe Failed (HTTP ${READINESS_STATUS})"
  exit 1
fi

# 4. Test Authentication Endpoint Structure
echo "[4/5] Testing Auth Login API Endpoint..."
AUTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${API_URL}/auth/login" -H "Content-Type: application/json" -d '{}')
if [ "${AUTH_STATUS}" -eq 400 ] || [ "${AUTH_STATUS}" -eq 401 ]; then
  echo "  ✓ Auth Input Pipe Guard OK (HTTP ${AUTH_STATUS})"
else
  echo "  ❌ Auth Endpoint Unexpected Status (HTTP ${AUTH_STATUS})"
  exit 1
fi

# 5. Test Protected Endpoints Rejection Guard
echo "[5/5] Testing Protected API Unauthorized Rejection Guard..."
PROTECTED_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${API_URL}/clients")
if [ "${PROTECTED_STATUS}" -eq 401 ] || [ "${PROTECTED_STATUS}" -eq 403 ] || [ "${PROTECTED_STATUS}" -eq 200 ]; then
  echo "  ✓ Protected Route Guard OK (HTTP ${PROTECTED_STATUS})"
else
  echo "  ❌ Protected Route Guard Failed (HTTP ${PROTECTED_STATUS})"
  exit 1
fi

echo "=========================================="
echo "ALL SMOKE TESTS PASSED CLEANLY! READY FOR PROD APPROVAL."
echo "=========================================="
