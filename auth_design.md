# ComplyOS: Enterprise Authentication & Security Specification

## Zero-Trust Identity, Access Control & Threat Protection Architecture

---

## 1. Token Lifecycle & Verification

ComplyOS uses token-based stateless authentication coupled with stateful session management. Access control relies on JSON Web Tokens (JWT) for authorization and rotated cryptographically bound Refresh Tokens for session extension.

### 1.1 Access Token (JWT) Schema & Cryptographic Signing

- **Signing Algorithm:** Asymmetric signing using **RS256** (RSA Signature with SHA-256) or **EdDSA** (Edwards-curve Digital Signature Algorithm). Private keys are managed within AWS Key Management Service (KMS), and public keys are exposed via a JWKS (JSON Web Key Set) endpoint for microservice validation.
- **Token Lifetime:** 15 Minutes.
- **JWT Payload Claims:**

```json
{
  "iss": "https://auth.complyos.com",
  "sub": "usr_902384092",
  "tenant_id": "tnt_892304820",
  "email": "vikram@mehtaconsulting.com",
  "roles": ["partner"],
  "permissions": ["client:create", "billing:export", "dms:delete"],
  "device_fingerprint_hash": "df_8f93a102bc",
  "iat": 1784592000,
  "exp": 1784592900
}
```

### 1.2 Refresh Token Rotation (RTR) & Replay Attack Mitigation

Refresh tokens are stored in database records (table: `refresh_tokens`) and issued to clients in `HttpOnly`, `Secure`, `SameSite=Strict` cookies.

```
 Client (Next.js)                              Auth Server (NestJS)
     │                                                 │
     ├─────── POST /auth/refresh (Sends RT_1) ────────►│
     │                                                 │   - Validate RT_1
     │                                                 │   - Check if RT_1 is already used
     │                                                 │   - Mark RT_1 as revoked
     │                                                 │   - Generate new RT_2 and AT_2
     │◄────── Set-Cookie: RT_2, JSON Body: AT_2 ───────┤
     │                                                 │
```

#### Replay Attack Mitigation (Breach Detection)

If an attacker steals a refresh token (`RT_1`) and attempts to reuse it:

1.  The Auth Server detects that `RT_1` has already been used (marked as revoked).
2.  The server flags a **Session Breach Event**.
3.  **Automatic Revocation:** The server immediately invalidates the entire **Token Family** (all refresh tokens issued downstream of the parent token, revoking all active sessions for that user).
4.  An alert is dispatched to the security system, and the user is forced to log in again via MFA.

---

## 2. Multi-Factor Authentication (2FA) & Passwordless

Mandatory multi-factor authentication is enforced for all internal staff accounts and optional for client users.

```
 [User Credentials Approved] ──► [Evaluate 2FA Settings]
                                         │
                 ┌───────────────────────┴───────────────────────┐
                 ▼                                               ▼
         [TOTP Authenticator]                            [Email OTP Gateway]
         - App generates code                            - Encrypted Code generated
         - Validated via clock skew                      - Saved to Redis (TTL: 5m)
         - 30s step duration                             - Max 3 validation attempts
```

### 2.1 Authenticator App (TOTP)

- **Algorithm:** Time-Based One-Time Password (TOTP) conforming to **RFC 6238**.
- **Key Length:** 160-bit shared secret, stored in the PostgreSQL `compliance_registrations` table, encrypted using AES-256-GCM via AWS KMS KEK (Key Encrypting Key).
- **Validation Rules:** Code length is 6 digits, time step is 30 seconds. Clock skew allowance is +/- 1 step (to accommodate client device clock drifts).

### 2.2 Email OTP (Fallback)

- **Mechanism:** Secure random 6-digit alphanumeric code.
- **Verification Window:** Cached in Redis with a 5-minute TTL.
- **Rate Limits:** Max 3 validation attempts per OTP before the code is invalidated, requiring a new request.

### 2.3 Cryptographic Magic Links

Used for secure, passwordless authentication (primarily for external clients).

- **Token Generation:** A high-entropy cryptographic token containing the target user ID, client IP address, and browser user agent, signed with an asymmetric private key.
- **Delivery:** Sent via verified transactional email (SPF, DKIM, and DMARC aligned).
- **Expiration:** Valid for a single use and expires exactly 15 minutes after generation.
- **Verification:** The server decrypts the token, validates the signature, verifies the current client IP/UA match the values logged at generation, and issues active session tokens.

---

## 3. OAuth Identity Provider Integrations

ComplyOS integrates with **Google Workspace** and **Microsoft Entra ID (Azure AD)** for SSO, enforcing OAuth 2.0 Authorization Code Flow with **PKCE (Proof Key for Code Exchange)**.

```
 Client (Next.js)               Auth Server (NestJS)              Identity Provider (IdP)
     │                                   │                                   │
     ├──── Request Login URL ───────────►│                                   │
     │◄─── Return URL + Code Challenge ──┤                                   │
     │                                   │                                   │
     ├──── Redirect with Code Challenge ────────────────────────────────────►│
     │◄─── Return Auth Code ─────────────────────────────────────────────────┤
     │                                   │                                   │
     ├──── Send Auth Code + Verifier ───►│                                   │
     │                                   │─── Validate Code & Verifier ─────►│
     │                                   │◄── Return ID & Access Token ──────┤
     │◄─── Return ComplyOS Session ──────┤                                   │
```

1.  **Authorization Code Request:** Client initiates login. Auth Server generates a random `code_verifier`, hashes it using SHA-256 to create the `code_challenge`, and redirects the client to the IdP with the challenge.
2.  **IdP Authentication:** The user authenticates with the IdP, which redirects back to ComplyOS with an authorization code.
3.  **Token Exchange:** The Auth Server sends the authorization code and the plaintext `code_verifier` to the IdP. The IdP verifies that the hash of the verifier matches the original challenge before returning identity tokens.

---

## 4. Session Control & Account Protection

### 4.1 Concurrent Session Control

- **Session Limits:** Hard cap of 5 concurrent sessions per user account (can be configured by tenant policies).
- **Enforcement Strategy (FIFO):** If a user logs in from a 6th device, the Auth Server identifies the oldest active session in Redis (`user_sessions` index), deletes its session keys, publishes a `session:revoked` event over WebSockets to force-logout the target client, and registers the new session.

### 4.2 Remember Device (Device Fingerprinting)

- **Fingerprint Attributes:** Browser Canvas rendering, WebGL fingerprint, screen resolution, operating system, system fonts, and language.
- **Cryptographic Binding:** The client browser sends a hashed fingerprint string. Upon successful MFA login, the server writes a signed, long-lived, cryptographically bound device token cookie (`Secure`, `HttpOnly`, `SameSite=Strict`, 30-day expiration). Future logins from this device skip MFA prompts as long as the device token matches the active fingerprint parameters.

### 4.3 Lockout & Progressive Delay Policy

To mitigate brute-force attacks, ComplyOS enforces a lockout policy on credential endpoints:

- **Failure Count:** Tracks consecutive failed login attempts in Redis (`failed_logins:user_id`).
- **Progressive Penalty Window:**
  - _Attempts 1–4:_ Standard failure response.
  - _Attempt 5:_ Account locked for 15 minutes. An email alert is sent to the user.
  - _Attempts 6–9:_ Lockout increases to 60 minutes.
  - _Attempt 10:_ Permanent account lock. Requires administrative override or identity verification flow.
- **Rate Limits:** The login route is throttled at 5 attempts per minute per IP address.

### 4.4 Cloudflare Turnstile Integration

- The login portal loads a Cloudflare Turnstile widget.
- The login payload requires a `cf-turnstile-response` token.
- The Auth Server validates the token against the Cloudflare API before checking credentials.

---

## 5. Security Controls & Defensive Headers

### 5.1 OWASP Mitigation Matrix

| Vulnerability     | Attack Vector                        | ComplyOS Architecture Protection                                                                                                                    |
| :---------------- | :----------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CSRF**          | State-changing request exploitation  | - Authenticated requests require a custom header (`X-XSRF-TOKEN`).<br>- SameSite=Strict cookies ensure cookies are not sent on cross-site requests. |
| **CORS**          | Unauthorized domain requests         | - Origin configurations are managed in NestJS middleware.<br>- Requests from non-whitelisted domains are rejected.                                  |
| **XSS**           | Script injection into content        | - Content Security Policy (CSP) headers block inline scripts.<br>- Next.js automatically escapes values rendered in JSX.                            |
| **SQL Injection** | SQL command execution via parameters | - Prisma ORM sanitizes input fields by default.<br>- Raw SQL strings are parameterized.                                                             |

### 5.2 Mandatory Security Headers

All API and static web outputs return the following security headers:

```http
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https://*.s3.amazonaws.com; connect-src 'self' wss://*.complyos.com; frame-ancestors 'none';
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=(), payment=()
```

---

## 6. Access Control Architecture

```
                                [ Incoming Request ]
                                         │
                                         ▼
                             [ JWT Token Validation ]
                                         │
                                         ▼
                         [ RBAC Guard: Role & Permission ]
                                         │
                                         ▼
                         [ ABAC Guard: Dynamic Attributes ]
                         (Time, IP Whitelist, Ownership)
                                         │
                                         ▼
                             [ Data Access Granted ]
```

### 6.1 Role-Based Access Control (RBAC)

- **Definition:** Restricts resource access to users containing specific system roles or permissions.
- **Enforcement:** Evaluated via NestJS Guards using metadata decorators. For example:
  `@RequirePermission('invoice:approve')`

### 6.2 Attribute-Based Access Control (ABAC)

For finer control, ComplyOS evaluates dynamic environmental attributes:

- _Resource Ownership:_ User must be assigned to the client profile they are attempting to view.
- _Time-of-Day Restrictions:_ Trainees (Article Assistants) can be restricted to system logins during business hours (`08:00 - 20:00`).
- _Tenant Network Boundary:_ Users must connect from an IP address whitelisted by their tenant configuration.

### 6.3 Verification of Tenant Isolation

Multi-tenant security is enforced at both the API and database layers:

1.  **Request context:** Middleware extracts the `tenant_id` from the validated JWT token and writes it to request-scoped execution contexts.
2.  **ORM / DB Query Integration:** Database queries apply filters to isolate data by tenant (e.g., `WHERE tenant_id = context.tenant_id`).
3.  **PostgreSQL Row-Level Security (RLS):** Policies match user session values against target row identifiers, blocking unauthorized access even if code-level checks fail.

---

## 7. Security Auditing (Log Specifications)

All security-relevant actions are logged to the `activity_logs` table. These logs are write-once, tamper-evident (using hash-chaining), and cannot be modified or deleted.

| Audit Category               | Logged Fields                                                                              | Target Alert Threshold                                     |
| :--------------------------- | :----------------------------------------------------------------------------------------- | :--------------------------------------------------------- |
| **Authentication**           | `userId`, `tenantId`, `ipAddress`, `deviceFingerprint`, `mfaType`, `status` (Success/Fail) | 3 failed login attempts on a single user within 5 minutes. |
| **Session Invalidation**     | `userId`, `tenantId`, `revocationReason` (Logout, RTR Breach, Concurrency Limit)           | A session is invalidated due to an RTR breach event.       |
| **MFA Configuration**        | `userId`, `action` (Enabled, Disabled, Reset), `authorizedBy`                              | Any MFA configuration disable/reset event.                 |
| **Permissions Modification** | `modifiedUserId`, `roleAssigned`, `authorizedBy`                                           | Any change to administrative roles.                        |
| **Tenant Settings**          | `tenantId`, `settingKey`, `oldValue`, `newValue`, `authorizedBy`                           | Any modification of IP whitelists.                         |
