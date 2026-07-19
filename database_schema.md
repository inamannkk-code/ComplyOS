# ComplyOS: Enterprise PostgreSQL Schema Specification

## Database Design & Relational Data Model

---

## 1. Schema-Wide Design Patterns

ComplyOS adheres to strict database conventions to ensure tenant isolation, data consistency, auditing, and scalability under high transaction volumes.

- **UUID Primary Keys:** All tables use UUIDv4 for primary keys (`gen_random_uuid()`).
- **Multi-Tenant Isolation:** Every tenant-specific table contains a `tenant_id` column referencing the `tenants` master table. This column is indexed and utilized by PostgreSQL Row-Level Security (RLS) policies.
- **Soft Deletes:** Deletion does not purge records. Instead, it marks the record by writing values to:
  - `deleted_at` (Timestamp with timezone, defaults to `NULL`)
  - `deleted_by` (UUID, referencing `users.id`, defaults to `NULL`)
- **Audit Tracking:** Standard metadata columns are present on all state tables:
  - `created_at` / `updated_at` (Timestamps with timezones, system-managed)
  - `created_by` / `updated_by` (UUID references to `users.id`)
- **Optimistic Locking:** Every table that supports modifications contains a `version` integer column (defaults to `1`). Any update command must increment this version and verify the state:
  `UPDATE table SET version = version + 1 WHERE id = :id AND version = :current_version;`
- **Normalization (3NF):** High normalization prevents data redundancy. Flat tables (e.g., invoice lines, tax rates, contact cards) are separated from header logs.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    TENANTS ||--o{ USERS : owns
    TENANTS ||--o{ CLIENTS : isolates
    TENANTS ||--o{ INVOICES : bills
    TENANTS ||--o{ JOBS : tracks

    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigns
    ROLES ||--o{ ROLE_PERMISSIONS : maps
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines

    USERS ||--|| EMPLOYEES : detailed-by
    CLIENTS ||--o{ CLIENT_CONTACTS : contains

    CLIENTS ||--o{ JOBS : assigned-to
    JOBS ||--o{ TASKS : divides
    TASKS ||--o{ CHECKLIST_ITEMS : detail
    TASKS ||--o{ REMINDERS : triggers

    CLIENTS ||--o{ INVOICES : billed-to
    INVOICES ||--o{ INVOICE_ITEMS : lists
    INVOICES ||--o{ PAYMENTS : clears

    CLIENTS ||--o{ DOCUMENTS : owns
    DOCUMENTS ||--o{ ATTACHMENTS : links

    USERS ||--o{ TIMESHEETS : logs
    JOBS ||--o{ TIMESHEETS : referenced-by
```

---

## 3. Detailed Table Dictionary

### 3.1 Core System & Identity Tables

#### Table: `tenants`

Master tenant definition for multi-tenant isolation.

- `id` UUID (Primary Key)
- `name` VARCHAR(255) (Not Null)
- `subdomain` VARCHAR(100) (Unique, Not Null)
- `status` VARCHAR(50) (Active, Suspended, Cancelled)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- `updated_at` TIMESTAMPTZ (Not Null, Default now())

#### Table: `users`

Global system users (Employees, Partners, Clients).

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Nullable for multi-tenant admins)
- `email` VARCHAR(255) (Unique, Not Null)
- `password_hash` VARCHAR(255) (Not Null)
- `first_name` VARCHAR(100) (Not Null)
- `last_name` VARCHAR(100) (Not Null)
- `phone` VARCHAR(30)
- `status` VARCHAR(50) (Active, Suspended, Pending)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- `deleted_by` UUID (Foreign Key -> `users.id`, Null)
- _Indexes:_
  - `idx_users_tenant_email` B-Tree (`tenant_id`, `email`)
  - `idx_users_deleted_at` B-Tree (`deleted_at`) WHERE `deleted_at` IS NULL

#### Table: `employees`

Extended details for internal practice staff.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `user_id` UUID (Foreign Key -> `users.id`, Unique, Not Null)
- `employee_code` VARCHAR(50) (Unique, Not Null)
- `designation` VARCHAR(100) (Not Null)
- `department` VARCHAR(100) (Not Null)
- `hourly_billing_rate` NUMERIC(12,2) (Not Null)
- `stipend_rate` NUMERIC(12,2) (Null - for articles)
- `date_of_joining` DATE (Not Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- `deleted_by` UUID (Foreign Key -> `users.id`, Null)
- _Indexes:_
  - `idx_employees_user_id` B-Tree (`user_id`)
  - `idx_employees_code` B-Tree (`tenant_id`, `employee_code`)

---

### 3.2 Security, RBAC & Session Tables

#### Table: `roles`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `name` VARCHAR(100) (Not Null)
- `description` TEXT
- `is_system` BOOLEAN (Default FALSE)
- _Indexes:_
  - `idx_roles_tenant_name` B-Tree (`tenant_id`, `name`) Unique

#### Table: `permissions`

Global static list of granular application actions (System Level).

- `id` UUID (Primary Key)
- `code` VARCHAR(100) (Unique, Not Null) (e.g., `invoice:create`, `dms:delete`)
- `description` TEXT (Not Null)

#### Table: `role_permissions`

- `role_id` UUID (Foreign Key -> `roles.id`, Primary Key Part 1)
- `permission_id` UUID (Foreign Key -> `permissions.id`, Primary Key Part 2)

#### Table: `user_roles`

- `user_id` UUID (Foreign Key -> `users.id`, Primary Key Part 1)
- `role_id` UUID (Foreign Key -> `roles.id`, Primary Key Part 2)

#### Table: `user_sessions`

Active user login instances.

- `id` UUID (Primary Key)
- `user_id` UUID (Foreign Key -> `users.id`, Not Null)
- `ip_address` VARCHAR(45) (Not Null)
- `user_agent` TEXT
- `expires_at` TIMESTAMPTZ (Not Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_sessions_user_expires` B-Tree (`user_id`, `expires_at`)

#### Table: `refresh_tokens`

- `id` UUID (Primary Key)
- `user_id` UUID (Foreign Key -> `users.id`, Not Null)
- `token_hash` VARCHAR(255) (Unique, Not Null)
- `is_revoked` BOOLEAN (Default FALSE)
- `expires_at` TIMESTAMPTZ (Not Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())

#### Table: `api_keys`

Keys for external integrations (e.g., API syncing).

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `user_id` UUID (Foreign Key -> `users.id`, Not Null)
- `name` VARCHAR(100) (Not Null)
- `key_hash` VARCHAR(255) (Unique, Not Null)
- `scopes` TEXT[] (Not Null)
- `expires_at` TIMESTAMPTZ (Null)
- `is_active` BOOLEAN (Default TRUE)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)

---

### 3.3 CRM & Client Tables

#### Table: `client_groups`

Aggregates related business accounts (e.g., conglomerate structures or family assets).

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `name` VARCHAR(255) (Not Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)

#### Table: `clients`

Primary account entries.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `client_group_id` UUID (Foreign Key -> `client_groups.id`, Null)
- `legal_name` VARCHAR(255) (Not Null)
- `trade_name` VARCHAR(255)
- `business_type` VARCHAR(100) (Not Null) (e.g., Sole Proprietorship, LLP, Pvt Ltd)
- `pan` VARCHAR(10) (Unique, Null)
- `tan` VARCHAR(10) (Unique, Null)
- `cin` VARCHAR(21) (Unique, Null)
- `billing_address` TEXT (Not Null)
- `state_code` VARCHAR(2) (Not Null) (GST location code)
- `is_active` BOOLEAN (Default TRUE)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- `deleted_by` UUID (Foreign Key -> `users.id`, Null)
- _Indexes:_
  - `idx_clients_tenant_group` B-Tree (`tenant_id`, `client_group_id`)
  - `idx_clients_pan` B-Tree (`pan`)
  - `idx_clients_deleted` B-Tree (`deleted_at`) WHERE `deleted_at` IS NULL

#### Table: `client_contacts`

- `id` UUID (Primary Key)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `first_name` VARCHAR(100) (Not Null)
- `last_name` VARCHAR(100) (Not Null)
- `email` VARCHAR(255) (Not Null)
- `phone` VARCHAR(30)
- `is_primary` BOOLEAN (Default FALSE)
- `created_at` TIMESTAMPTZ (Not Null)
- `updated_at` TIMESTAMPTZ (Not Null)
- `deleted_at` TIMESTAMPTZ (Null)

---

### 3.4 DMS & Attachment Tables

#### Table: `documents`

Resource logging for files stored in AWS S3 or other storage providers.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `client_id` UUID (Foreign Key -> `clients.id`, Null) (System files have null)
- `folder_path` TEXT (Not Null) (Logical directory hierarchy)
- `file_name` VARCHAR(255) (Not Null)
- `file_size_bytes` BIGINT (Not Null)
- `mime_type` VARCHAR(100) (Not Null)
- `s3_key` VARCHAR(512) (Unique, Not Null)
- `ocr_extracted_text` TEXT (Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- _Indexes:_
  - `idx_docs_tenant_client_path` B-Tree (`tenant_id`, `client_id`, `folder_path`)

#### Table: `attachments`

Polymorphic mapping table to connect documents to other database entities.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `document_id` UUID (Foreign Key -> `documents.id`, Not Null)
- `entity_type` VARCHAR(100) (Not Null) (e.g., `invoice`, `task`, `working_paper`)
- `entity_id` UUID (Not Null) (Polymorphic ID matching the target table ID)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_attachments_polymorphic` B-Tree (`tenant_id`, `entity_type`, `entity_id`)

---

### 3.5 Workflows, Tasks, Calendar & Reminders

#### Table: `job_templates`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `title` VARCHAR(255) (Not Null)
- `service_type` VARCHAR(100) (Not Null) (e.g., `GST_FILING`, `STATUTORY_AUDIT`)
- `definition_json` JSONB (Not Null) (Defines steps and checklist templates)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `deleted_at` TIMESTAMPTZ (Null)

#### Table: `jobs`

Active instances of workflows.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `job_template_id` UUID (Foreign Key -> `job_templates.id`, Not Null)
- `status` VARCHAR(50) (Not Null) (e.g., `DRAFT`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`)
- `due_date` DATE (Not Null)
- `manager_id` UUID (Foreign Key -> `users.id`, Not Null)
- `assignee_id` UUID (Foreign Key -> `users.id`, Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- _Indexes:_
  - `idx_jobs_tenant_status` B-Tree (`tenant_id`, `status`)
  - `idx_jobs_client_due` B-Tree (`client_id`, `due_date`)

#### Table: `tasks`

Work units split out of active jobs.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `job_id` UUID (Foreign Key -> `jobs.id`, Not Null)
- `parent_task_id` UUID (Foreign Key -> `tasks.id`, Null) (For sub-task nesting)
- `title` VARCHAR(255) (Not Null)
- `status` VARCHAR(50) (Not Null) (e.g., `TODO`, `IN_PROGRESS`, `DONE`)
- `due_date` DATE (Not Null)
- `assignee_id` UUID (Foreign Key -> `users.id`, Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `updated_at` TIMESTAMPTZ (Not Null)
- `deleted_at` TIMESTAMPTZ (Null)
- _Indexes:_
  - `idx_tasks_job_id` B-Tree (`job_id`)
  - `idx_tasks_assignee` B-Tree (`assignee_id`, `status`)

#### Table: `checklist_items`

Granular validation steps inside tasks.

- `id` UUID (Primary Key)
- `task_id` UUID (Foreign Key -> `tasks.id`, Not Null)
- `title` TEXT (Not Null)
- `is_completed` BOOLEAN (Default FALSE)
- `completed_at` TIMESTAMPTZ (Null)
- `completed_by` UUID (Foreign Key -> `users.id`, Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())

#### Table: `calendar_events`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `title` VARCHAR(255) (Not Null)
- `description` TEXT
- `start_time` TIMESTAMPTZ (Not Null)
- `end_time` TIMESTAMPTZ (Not Null)
- `job_id` UUID (Foreign Key -> `jobs.id`, Null)
- `created_by` UUID (Foreign Key -> `users.id`, Not Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_calendar_time` B-Tree (`tenant_id`, `start_time`, `end_time`)

#### Table: `reminders`

Event engine alerts.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `entity_type` VARCHAR(100) (Not Null) (e.g., `task`, `job`, `invoice`)
- `entity_id` UUID (Not Null)
- `trigger_at` TIMESTAMPTZ (Not Null)
- `status` VARCHAR(50) (Default `PENDING`) (e.g., `PENDING`, `DISPATCHED`, `MUTED`)
- `channel` VARCHAR(50) (Not Null) (e.g., `EMAIL`, `WHATSAPP`, `SMS`)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_reminders_trigger` B-Tree (`trigger_at`, `status`)

---

### 3.6 Timesheet, Billing & Payments

#### Table: `timesheets`

Work time tracking entries.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `user_id` UUID (Foreign Key -> `users.id`, Not Null)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `job_id` UUID (Foreign Key -> `jobs.id`, Null)
- `task_id` UUID (Foreign Key -> `tasks.id`, Null)
- `work_date` DATE (Not Null)
- `duration_minutes` INT (Not Null)
- `description` TEXT (Not Null)
- `billing_status` VARCHAR(50) (Not Null) (e.g., `UNBILLED`, `BILLED`, `NON_BILLABLE`)
- `applied_hourly_rate` NUMERIC(12,2) (Not Null)
- `invoice_id` UUID (Null) (Populated once timesheet is billed)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `updated_at` TIMESTAMPTZ (Not Null)
- `deleted_at` TIMESTAMPTZ (Null)
- _Indexes:_
  - `idx_timesheets_user_date` B-Tree (`user_id`, `work_date`)
  - `idx_timesheets_client_billing` B-Tree (`client_id`, `billing_status`)

#### Table: `invoices`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `invoice_number` VARCHAR(100) (Unique, Not Null)
- `status` VARCHAR(50) (Not Null) (e.g., `DRAFT`, `SENT`, `PAID`, `VOID`, `OVERDUE`)
- `issue_date` DATE (Not Null)
- `due_date` DATE (Not Null)
- `subtotal` NUMERIC(12,2) (Not Null)
- `tax_total` NUMERIC(12,2) (Not Null)
- `total` NUMERIC(12,2) (Not Null)
- `balance_due` NUMERIC(12,2) (Not Null)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null)
- `created_by` UUID (Foreign Key -> `users.id`)
- `updated_at` TIMESTAMPTZ (Not Null)
- `updated_by` UUID (Foreign Key -> `users.id`)
- `deleted_at` TIMESTAMPTZ (Null)
- _Indexes:_
  - `idx_invoices_client_status` B-Tree (`client_id`, `status`)
  - `idx_invoices_due` B-Tree (`due_date`)

#### Table: `invoice_items`

Details for individual line items on invoices.

- `id` UUID (Primary Key)
- `invoice_id` UUID (Foreign Key -> `invoices.id`, Not Null)
- `description` TEXT (Not Null)
- `hsn_sac` VARCHAR(20) (Null) (Harmonized System Nomenclature / Service Accounting Code)
- `quantity` NUMERIC(12,2) (Not Null, Default 1)
- `unit_price` NUMERIC(12,2) (Not Null)
- `tax_rate_pct` NUMERIC(5,2) (Not Null) (e.g., 18.00)
- `cgst` NUMERIC(12,2) (Not Null, Default 0) (Central GST)
- `sgst` NUMERIC(12,2) (Not Null, Default 0) (State GST)
- `igst` NUMERIC(12,2) (Not Null, Default 0) (Integrated GST)
- `total_amount` NUMERIC(12,2) (Not Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())

#### Table: `payments`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `invoice_id` UUID (Foreign Key -> `invoices.id`, Not Null)
- `amount` NUMERIC(12,2) (Not Null)
- `payment_date` TIMESTAMPTZ (Not Null)
- `payment_method` VARCHAR(100) (Not Null) (e.g., `BANK_TRANSFER`, `CREDIT_CARD`, `UPI`)
- `transaction_reference` VARCHAR(255)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- `created_by` UUID (Foreign Key -> `users.id`)
- _Indexes:_
  - `idx_payments_invoice` B-Tree (`invoice_id`)

---

### 3.7 Regulatory Compliance Register Tables

#### Table: `compliance_registrations`

Credentials and registration details for government compliance portals.

- `id` UUID (Primary Key)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `authority_type` VARCHAR(50) (Not Null) (e.g., `GSTN`, `INCOME_TAX`, `TDS`, `ROC`)
- `registration_number` VARCHAR(100) (Not Null) (GSTIN, PAN, TAN, or CIN)
- `portal_username` VARCHAR(100) (Not Null)
- `portal_password_encrypted` TEXT (Not Null) (Symmetric application-level encryption)
- `registered_address` TEXT
- `status` VARCHAR(50) (Default `ACTIVE`)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- `updated_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_compliance_reg_lookup` B-Tree (`client_id`, `authority_type`) Unique

#### Table: `filing_history`

History of filings submitted to government portals.

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `client_id` UUID (Foreign Key -> `clients.id`, Not Null)
- `compliance_type` VARCHAR(50) (Not Null) (e.g., `GSTR-3B`, `ITR-6`, `TDS-26Q`, `ROC-AOC4`)
- `filing_period` VARCHAR(50) (Not Null) (e.g., `2026-06`, `FY-2025-26`)
- `filing_date` DATE (Not Null)
- `acknowledgment_number` VARCHAR(100) (Unique, Not Null)
- `document_id` UUID (Foreign Key -> `documents.id`) (Link to final receipt/PDF)
- `tax_paid_amount` NUMERIC(12,2) (Default 0)
- `status` VARCHAR(50) (Not Null) (e.g., `FILED`, `REJECTED`)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_filings_lookup` B-Tree (`client_id`, `compliance_type`, `filing_period`)

---

### 3.8 Logs, Notifications & Webhook Tables

#### Table: `notifications`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `user_id` UUID (Foreign Key -> `users.id`, Not Null)
- `title` VARCHAR(255) (Not Null)
- `message` TEXT (Not Null)
- `status` VARCHAR(50) (Default `UNREAD`) (e.g., `UNREAD`, `READ`, `ARCHIVED`)
- `read_at` TIMESTAMPTZ (Null)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_notifications_user_unread` B-Tree (`user_id`) WHERE `status` = 'UNREAD'

#### Table: `webhook_endpoints`

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Not Null)
- `target_url` TEXT (Not Null)
- `secret` VARCHAR(255) (Not Null)
- `subscribed_events` VARCHAR(100)[] (Not Null) (e.g., `{'invoice.paid', 'job.completed'}`)
- `is_active` BOOLEAN (Default TRUE)
- `version` INT (Not Null, Default 1)
- `created_at` TIMESTAMPTZ (Not Null, Default now())

#### Table: `webhook_logs`

Delivery attempts for webhook events.

- `id` UUID (Primary Key)
- `webhook_endpoint_id` UUID (Foreign Key -> `webhook_endpoints.id`, Not Null)
- `event_type` VARCHAR(100) (Not Null)
- `payload` JSONB (Not Null)
- `http_status` INT (Null)
- `response_body` TEXT
- `attempt_number` INT (Default 1)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_webhook_logs_endpoint` B-Tree (`webhook_endpoint_id`, `created_at`)

#### Table: `activity_logs`

Security audit trail (chained events referenced in application).

- `id` UUID (Primary Key)
- `tenant_id` UUID (Foreign Key -> `tenants.id`, Nullable for system-wide logs)
- `user_id` UUID (Foreign Key -> `users.id`, Nullable if system-triggered)
- `action` VARCHAR(100) (Not Null) (e.g., `USER_LOGIN`, `DOCUMENT_DOWNLOAD`)
- `entity_type` VARCHAR(100) (Not Null)
- `entity_id` UUID (Not Null)
- `previous_state` JSONB (Null)
- `new_state` JSONB (Null)
- `ip_address` VARCHAR(45) (Not Null)
- `user_agent` TEXT
- `log_hash` VARCHAR(64) (Not Null) (SHA-256 hash connecting to prior log entry)
- `created_at` TIMESTAMPTZ (Not Null, Default now())
- _Indexes:_
  - `idx_activity_tenant_entity` B-Tree (`tenant_id`, `entity_type`, `entity_id`)
  - `idx_activity_created` B-Tree (`created_at`)

---

## 4. Migration & Schema Creation Sequence

To avoid foreign key dependency errors during setup, migrations must be executed in this order:

### Phase 1: Core System & Identity

1.  `tenants`
2.  `users`
3.  `employees` (depends on `users`, `tenants`)
4.  `user_sessions` (depends on `users`)
5.  `refresh_tokens` (depends on `users`)

### Phase 2: Security & Permissions

6.  `roles` (depends on `tenants`)
7.  `permissions`
8.  `role_permissions` (depends on `roles`, `permissions`)
9.  `user_roles` (depends on `users`, `roles`)
10. `api_keys` (depends on `tenants`, `users`)

### Phase 3: Client & CRM

11. `client_groups` (depends on `tenants`)
12. `clients` (depends on `tenants`, `client_groups`)
13. `client_contacts` (depends on `clients`)

### Phase 4: DMS & Storage

14. `documents` (depends on `tenants`, `clients`)
15. `attachments` (depends on `tenants`, `documents`)

### Phase 5: Workflow, Calendar, & Tasks

16. `job_templates` (depends on `tenants`)
17. `jobs` (depends on `tenants`, `clients`, `job_templates`, `users`)
18. `tasks` (depends on `tenants`, `jobs`, `users`)
19. `checklist_items` (depends on `tasks`, `users`)
20. `calendar_events` (depends on `tenants`, `jobs`, `users`)

### Phase 6: Financials, Billing, & Compliance

21. `invoices` (depends on `tenants`, `clients`)
22. `invoice_items` (depends on `invoices`)
23. `payments` (depends on `tenants`, `invoices`, `users`)
24. `timesheets` (depends on `tenants`, `users`, `clients`, `jobs`, `tasks`, `invoices`)
25. `compliance_registrations` (depends on `clients`)
26. `filing_history` (depends on `tenants`, `clients`, `documents`)

### Phase 7: Logs & Dispatch

27. `notifications` (depends on `tenants`, `users`)
28. `webhook_endpoints` (depends on `tenants`)
29. `webhook_logs` (depends on `webhook_endpoints`)
30. `activity_logs` (depends on `tenants`, `users`)
31. `reminders` (depends on `tenants`)
