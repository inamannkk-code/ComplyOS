# ComplyOS: Enterprise Practice Management CRM (Operating System) for Chartered Accountant Firms

## Product Blueprint & Technical Architecture Specification

---

## 1. Product Vision & Strategic Positioning

**ComplyOS** is designed as a secure, unified Operating System for Chartered Accountant (CA) and CPA firms. Rather than acting as a simple database of client records, it functions as the central nervous system of the firm, orchestrating complex compliance workflows, automating document collection, eliminating billing leakages, and providing a secure client portal.

### Core Strategic Tenets

- **Zero-Trust Document Lifecycle:** Accountants handle highly sensitive financial and tax documents. ComplyOS enforces end-to-end encryption, multi-factor authentication, and tamper-proof logs at every stage of the document lifecycle.
- **Automated Regulatory SLA Alignment:** Compliance deadlines (GST, VAT, Income Tax, ROC, Corp Tax) are statutory and non-negotiable. The platform integrates a real-time compliance tracker that automatically updates tasks based on government calendars and auto-escalates delays.
- **Zero-Billing Leakage:** By linking the activity timeline, communication logs (emails/chat/calls), and document viewing directly to the timesheet module, the system automatically captures billable hours that are typically lost in manual logging.
- **Unified Client Experience:** A self-service portal enables clients to upload documents, answer queries, track filing statuses, and pay invoices, removing friction and reducing manual email/WhatsApp follow-ups.

### Competitive Matrix

| Dimension          | ComplyOS                                     | Karbon                        | Canopy                  | Salesforce / Dynamics        | Zoho Practice            |
| :----------------- | :------------------------------------------- | :---------------------------- | :---------------------- | :--------------------------- | :----------------------- |
| **Primary Focus**  | Practice Management + Client Portal + DMS    | Workflow & Team Collaboration | Tax DMS & Client Portal | Enterprise Sales & CRM       | Core Accounting Practice |
| **Tax/Audit SOPs** | Deep, out-of-the-box regulatory check-lists  | Generic task lists            | Limited to US Tax       | None (Requires custom build) | Basic workflows          |
| **DMS Security**   | Field-level & document-level KMS encryption  | Folder-level access           | Basic encryption        | Generic cloud storage        | Standard Zoho Drive      |
| **Audit Trails**   | Tamper-proof hash-chained event logs         | Simple activity log           | User action history     | Standard Audit Trail         | Simple edit log          |
| **Client Portal**  | Fully white-labeled, SMS/WhatsApp integrated | Email-driven portal           | Basic web portal        | Complex Community Cloud      | Basic client portal      |

---

## 2. User Personas

### Persona 1: Vikram Mehta (Managing Partner)

- **Role & Scope:** Overall firm profitability, partner equity, high-value client advisory, and legal risk management.
- **Core Goal:** Maximize billable realization rates, reduce aging Work-In-Progress (WIP), and prevent statutory compliance failures across the firm.
- **Frustrations:** Under-reported hours by Article Assistants, lack of real-time pipeline visibility, and client billing disputes due to vague activity logs.

### Persona 2: Sneha Iyer (Tax Practice Director)

- **Role & Scope:** Heading the Indirect Tax Division, managing 5 team leads and 40 Article Assistants.
- **Core Goal:** Deliver 100% compliance filing on time for 600+ corporate clients monthly.
- **Frustrations:** Managing team workloads, tracking filing statuses via Excel sheets, and constant manual client follow-ups for bank statements and invoices.

### Persona 3: Rohan Das (Article Assistant / Trainee)

- **Role & Scope:** Ground-level tax computations, data entry, initial auditing, and client document collection.
- **Core Goal:** Complete assigned audit checklists, log training hours for ICAI/CPA diaries, and raise client queries.
- **Frustrations:** Missing document versions, unclear Standard Operating Procedures (SOPs) for specific tasks, and manual timesheet entry at the end of a 12-hour day.

### Persona 4: Rajesh Shah (Client - SME Business Owner)

- **Role & Scope:** Owner of a mid-sized manufacturing firm utilizing ComplyOS for all tax filings and statutory audits.
- **Core Goal:** Share compliance documents securely, track tax liabilities, and get quick answers to queries without calling the partner.
- **Frustrations:** Constant reminders from different staff members for the same documents, lack of clarity on what tax filings have been completed, and complex billing.

### Persona 5: Sarah Jenkins (External Statutory Auditor)

- **Role & Scope:** Independent auditor auditing one of the firm's corporate clients.
- **Core Goal:** Access and verify client ledgers, signed confirmations, and audit working papers.
- **Frustrations:** Finding supporting evidence, verifying the authenticity of signature timestamps, and managing multiple email threads for documentation requests.

---

## 3. User Roles & Permission Matrix

### System Roles

1.  **Super Admin:** Global settings, security policies, multi-tenant configs, integrations, system-wide audits.
2.  **Partner:** Access to all clients, firm-level financials, billing rates, engagement letters, and global settings.
3.  **Director:** Department head. Access to all clients in their department, resource scheduling, and workload management.
4.  **Manager:** Handles a portfolio of clients. Assigns tasks, reviews working papers, signs off on tax returns, approves timesheets.
5.  **Team Lead:** Operational lead for specific client projects. Tracks task execution and manages Article Assistants.
6.  **CA (Chartered Accountant):** Expert contributor. Handles complex advisory, signs off audit checklists, resolves queries.
7.  **Article Assistant:** Trainee accountant. Performs routine audit procedures, drafts computations, uploads files.
8.  **Junior Accountant:** Standard full-time team member. Focuses on bookkeeping and draft tax preparations.
9.  **Reception:** Handles couriers, schedules client appointments, registers new leads, and forwards calls.
10. **HR:** Manages team leaves, appraisal logs, article assistant diaries, and stipend payments.
11. **Accounts:** Internal finance manager. Handles payroll, bookkeeping, and reconciliation.
12. **Billing:** Focuses on generating invoices, processing payments, and tracking aging receivables.
13. **Client:** External user. Access restricted strictly to their own entity/group dashboard and files.
14. **Auditor:** External read-only access. Restricted strictly to assigned audit working folders and timelines.

### Permission Matrix (RBAC Model)

| Role            | Firm Finance       | Client Profiles    | DMS / Vault         | SOPs & Jobs        | Tasks & Checklists     | Timesheets            | System Config      | Audit Papers       |
| :-------------- | :----------------- | :----------------- | :------------------ | :----------------- | :--------------------- | :-------------------- | :----------------- | :----------------- |
| **Super Admin** | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im  | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im     | V, C, E, D, Ex, Im    | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im |
| **Partner**     | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im | V, C, E, D, Ex, Im  | V, C, E, D, Ex, Im | V, C, E, D, As, Ex, Im | V, C, E, A, R, Ex, Im | V, C, E            | V, C, E, D, A, R   |
| **Director**    | V, C, E, Ex        | V, C, E, Ex        | V, C, E, Ex         | V, C, E, Ex        | V, C, E, As, Ex        | V, C, E, A, R         | -                  | V, C, E, A, R      |
| **Manager**     | V (Portfolio), C   | V, C, E            | V, C, E, Ex         | V, C, E            | V, C, E, As            | V, C, E, A, R         | -                  | V, C, E, A, R      |
| **Team Lead**   | -                  | V, C, E            | V, C, E             | V, C, E            | V, C, E, As            | V, C, E (Own)         | -                  | V, C, E            |
| **CA**          | -                  | V, E               | V, C, E             | V                  | V, C, E, As            | V, C, E (Own)         | -                  | V, C, E            |
| **Article**     | -                  | V (Assigned)       | V, C, E (Assigned)  | V (Read-Only)      | V, C, E (Assigned)     | V, C, E (Own)         | -                  | V, C, E (Assigned) |
| **Junior Acc**  | -                  | V (Assigned)       | V, C, E (Assigned)  | V (Read-Only)      | V, C, E (Assigned)     | V, C, E (Own)         | -                  | V, C, E (Assigned) |
| **Reception**   | -                  | V (Contacts), C    | -                   | -                  | -                      | V, C, E (Own)         | -                  | -                  |
| **HR**          | V (Payroll)        | -                  | -                   | -                  | -                      | V, A, R (All Leaves)  | -                  | -                  |
| **Accounts**    | V, C, E, Ex, Im    | V (Contacts)       | V (Invoices)        | -                  | V, C, E                | V, C, E (Own)         | -                  | -                  |
| **Billing**     | V, C, E, Ex        | V (Contacts)       | V (Invoices)        | -                  | V, C, E                | V, C, E (Own)         | -                  | -                  |
| **Client**      | V (Own Invoices)   | V, E (Own Info)    | V, C, E (Own Vault) | -                  | V (Assigned Tasks)     | -                     | -                  | -                  |
| **Auditor**     | V (Audited ledger) | V (Read-Only)      | V (Read-Only)       | -                  | V (Read-Only)          | -                     | -                  | V (Read-Only)      |

_Key: V = View, C = Create, E = Edit, D = Delete, A = Approve, R = Reject, Ex = Export, Im = Import, As = Assign_

---

## 5. Complete Module List

### Module 1: Unified CRM & Client Onboarding

- **Purpose:** Manages the entire client lifecycle, corporate family trees, and compliance onboarding requirements.
- **Key Features:**
  - _Corporate Tree Builder:_ Link parent holding companies with subsidiaries, directors, partners, and individual promoters.
  - _Government DB Sync:_ Auto-fetch firm details using API integrations with tax authorities (PAN, TAN, GSTIN, MCA/Corporate Registries).
  - _KYC Compliance Engine:_ Collect, verify, and store Director/Promoter ID proofs, PEP (Politically Exposed Persons) checks, and AML logs.
  - _Engagement Letters & Signatures:_ Generate engagement letters automatically based on templates, with built-in Aadhaar eSign, DocuSign, or digital signatures.

### Module 2: Zero-Trust Document Management System (DMS)

- **Purpose:** Secure, structured storage for all audit working papers, tax filings, and client source documents.
- **Key Features:**
  - _Automatic Folder Structures:_ Workspaces automatically generate standard folder structures (e.g., `/FY 2026-27/Direct Tax/Income Tax Return/Drafts`).
  - _Optical Character Recognition (OCR):_ Extract metadata (invoice amounts, GSTINs, dates) from uploaded bank statements and invoices.
  - _Version Control:_ Maintain a complete log of changes on workpapers, showing who edited which cell or text block.
  - _Secured Share Links:_ Create password-protected links with expiration dates for sharing documents with external stakeholders.

### Module 3: Workflow & Practice Job Card Engine

- **Purpose:** Operates as the core delivery engine, turning standard compliance procedures into interactive job cards.
- **Key Features:**
  - _SOP Template Library:_ Out-of-the-box workflow templates for recurring compliance (e.g., GST-3B Filing, Statutory Audit, Tax Audit).
  - _Job Cards:_ Digital dashboard tracking each compliance task's progress, dependencies, assigned resources, and target milestones.
  - _Dynamic Checklists:_ Enforce step-by-step procedures before a job card can change status (e.g., "Prepare Computation" -> "Reviewer Approval" -> "Filing").

### Module 4: Time Tracking & Resource Scheduler

- **Purpose:** Tracks resource allocation, clock-in hours, billable targets, and training requirements.
- **Key Features:**
  - _Interactive Timers:_ Desktop and mobile-based timers tracking active work on clients, specific job cards, and tasks.
  - _Capacity Planning:_ Visual heatmaps showing team workloads, enabling managers to balance assignments.
  - _ICAI/CPA Diary logger:_ Specific compliance module for Article Assistants to log daily training diaries, training hours, and stipends.

### Module 5: Billing, Invoicing & Practice Accounting

- **Purpose:** Manages invoicing configurations, cash collection, and practice revenue.
- **Key Features:**
  - _Flexible Billing Models:_ Retainers, Fixed-Fee milestones, Time & Material rates (based on user role matrix), and Out-of-pocket expenses.
  - _Work-In-Progress (WIP) Valuation:_ Calculate unbilled hours and WIP value in real-time.
  - _Automated Invoice Dispatch:_ Auto-generate invoices on project milestones or calendar dates, with payment links (Razorpay, Stripe, Bank Transfer).
  - _Accounting System Integration:_ Two-way sync with Tally, QuickBooks, Zoho Books, or Xero.

### Module 6: Statutory Compliance Calendar

- **Purpose:** Automatically tracks national and local compliance due dates, preventing penalty-bearing delays.
- **Key Features:**
  - _Statutory Due Date Feed:_ Automatic updates to the calendar system from government portals for tax and compliance dates.
  - _Pre-emptive Alerts:_ Internal notifications sent to Team Leads 15 days, 5 days, and 24 hours prior to filings.
  - _Automated Client Document Requests:_ System sends SMS, Email, or WhatsApp messages requesting required documents based on upcoming deadlines (e.g., "Requesting bank statements for June GST return").

### Module 7: Audit & Assurance Workspace

- **Purpose:** Workspace for managing statutory audits, internal audits, and assurance engagements.
- **Key Features:**
  - _Audit Planning Matrix:_ Design audit materiality levels, sampling rules, and control risks.
  - _Working Paper (WP) Management:_ Keep auditor notes, draft findings, and final reports connected directly to the client's record.
  - _Auditor Query Portal:_ Dedicated channel where auditors can post questions, and clients can upload clarifications and files.

### Module 8: HR, Stipend & Leave Management

- **Purpose:** Manages human resource allocation, leaves, and stipends.
- **Key Features:**
  - _Leave Tracking & Balances:_ Custom request approvals that automatically check active assignments to prevent project delays.
  - _Stipend Calculator:_ Auto-calculate stipends based on logged hours, exam leaves, and ICAI/CPA regulations.
  - _Employee Appraisals:_ Track target vs. actual billable hours and realization rates.

### Module 9: Communication Hub

- **Purpose:** Consolidation of communications between accountants and clients.
- **Key Features:**
  - _Two-way Email Sync:_ IMAP/Outlook sync, ensuring all client emails are automatically linked to their profile timeline.
  - _Secure Client Chat:_ Chat interface on the client portal with support for threads, voice notes, and document attachments.
  - _WhatsApp Alerts:_ Transactional notifications for invoice links, query updates, and document requests.

### Module 10: Unified Analytics & BI

- **Purpose:** Practice-wide dashboards tracking firm health, realization index, and margins.
- **Key Features:**
  - _Realization Index:_ Analyzes hours spent vs. actual billed revenue to show the profitability of each client and team member.
  - _Aging Receivables & WIP:_ Visual representation of unpaid bills and work-in-progress.
  - _SLA Analytics:_ Statistics on deadline compliance across departments.

### Module 11: Secure Self-Service Client Portal

- **Purpose:** Dedicated client interface for secure collaboration and file exchange.
- **Key Features:**
  - _Client Vault:_ Access to final filed tax returns, tax computations, and audit certificates.
  - _Task Checklist:_ Interactive view of documents/actions requested by the accounting team.
  - _Invoice Payment & Signatures:_ Integrated payment links and signing widgets.

---

## 5. Module Dependency Graph

```mermaid
graph TD
    %% Base CRM & Security Core
    CRM[Module 1: Unified CRM & Onboarding] --> |Provides Client & Group Schema| DMS[Module 2: Zero-Trust DMS]
    CRM --> |Provides Billing Parameters| BILL[Module 5: Billing & Invoicing]
    CRM --> |Provides Job Context| WF[Module 3: Workflow & Job Cards]
    CRM --> |Provides Client Portal Access| PORTAL[Module 11: Client Portal]

    %% Document Management Interactions
    DMS --> |Stores Working Papers| AUDIT[Module 7: Audit Workspace]
    DMS --> |Accesses Client Files| PORTAL
    DMS --> |Supplies Tax Evidence| TAX[Module 6: Compliance Calendar]

    %% Workflows & Tasks
    TAX --> |Auto-triggers compliance| WF
    WF --> |Generates Checklists & Tasks| TASK_ENG[Task Engine]
    TASK_ENG --> |Tracks Resource Allocation| HR[Module 8: HR & Stipends]
    TASK_ENG --> |Feeds Time Tracking| TIME[Module 4: Time & Resource Tracker]

    %% Financials & Timesheets
    TIME --> |Provides Billable Hours| BILL
    TIME --> |Provides Capacity Data| HR
    BILL --> |Generates Bills & Collections| PORTAL
    BILL --> |Syncs Ledgers| LEDGER[External Accounting Sync]

    %% Communications & Analytics
    COMM[Module 9: Communication Hub] --> |Logs Client Interactions| CRM
    COMM --> |Exposes Query Portal| PORTAL

    %% Analytics Consumes Everything
    CRM -.-> BI[Module 10: Analytics & BI]
    BILL -.-> BI
    TIME -.-> BI
    WF -.-> BI
    AUDIT -.-> BI
```

---

## 6. Product Navigation Structure

```
ComplyOS Sidebar Navigation
├── Dashboard (Role-Contextualized UI)
├── Contacts & CRM
│   ├── Client Directory
│   ├── Family / Corporate Groups
│   ├── Leads & Onboarding
│   └── KYC Verification
├── Workflow & Jobs
│   ├── Active Jobs (Kanban & List views)
│   ├── Workflow Templates
│   └── Service Catalog
├── Document Management (DMS)
│   ├── Cabinet View (All Files)
│   ├── Vault Shares (Active Links)
│   └── Pending e-Signatures
├── Timesheets & Clock
│   ├── Track Time (Timer UI)
│   ├── My Timesheets
│   ├── Team Timesheets (Approvals)
│   └── ICAI Article Diaries
├── Billing & Finance
│   ├── Invoices & Receipts
│   ├── WIP Ledger
│   ├── Pricing Models & Retainers
│   └── Expense Claims
├── Compliance Calendar
│   ├── Statutory Calendar Feed
│   ├── Filing Schedule
│   └── Client Document Requests
├── Audit Workspace
│   ├── Active Audits
│   ├── Workpapers
│   └── Auditor Queries
├── Communication Hub
│   ├── Client Portal Chat
│   ├── Shared Inbox (Email sync)
│   └── Broadcast / Campaign Notifications
├── HR & Stipend
│   ├── Leave Applications
│   ├── Capacity & Rosters
│   └── Stipend Ledger
├── Analytics & Reports
│   ├── WIP & Realization Dashboard
│   ├── Team Performance Reports
│   └── Statutory Filing Audit
└── Settings
    ├── Organization Profile
    ├── Security & RBAC Matrix
    ├── API Integrations
    └── Billing Subscriptions
```

### Layout Anatomy

- **Persistent Left Sidebar:** Collapsible navigation tree with icons and dynamic badge counts (e.g., active notifications, pending approvals, overdue tasks).
- **Header Panel:**
  - _Global Omnisearch:_ High-speed OCR-indexed search across clients, documents, tasks, and communications.
  - _Quick Actions (+):_ Quick access to start a timer, create a client, upload a document, draft an invoice, or log a query.
  - _Profile / Notifications Area:_ In-app notification center, theme toggles, and status updates (e.g., "Active / Away").
- **Main Workspace:** Responsive canvas featuring tabbed views, filters, search bars, and action drawers.

---

## 7. Dashboard Structure (Role-Specific)

### 7.1 Partner Dashboard (Executive Insights)

```
+-----------------------------------------------------------------------------------+
|  [Omnisearch]                                                  (Notification) (Profile) |
+-----------------------------------------------------------------------------------+
|  Metrics Bar:                                                                     |
|  [ WIP Valuation: $48,250 ] [ AR: $120,400 ] [ Realization: 84% ] [ Filing SLA: 98% ]  |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Chart 1: Cumulative Monthly Revenue vs Target    |  Widget A: AR Aging Summary  |
|  [========================================]        |  0-30 Days:  $62,000         |
|  [==========================              ]        |  30-60 Days: $38,000         |
|                                                    |  60+ Days:   $20,400         |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Chart 2: Department Profitability (Realization)  |  Widget B: Partner Approvals |
|  Audit:   ======== (89%)                           |  - Eng. Letter (Client X)    |
|  Taxation: ====== (72%)                            |  - Billing Disp (Client Y)   |
|  Corp:    ========== (95%)                         |  - Invoice > $5k (Client Z)  |
+----------------------------------------------------+------------------------------+
```

### 7.2 Manager Dashboard (Workload & SLAs)

```
+-----------------------------------------------------------------------------------+
|  [Omnisearch]                                                  (Notification) (Profile) |
+-----------------------------------------------------------------------------------+
|  Metrics Bar:                                                                     |
|  [ Overdue Jobs: 4 ] [ Active Queries: 18 ] [ Timesheets Pending: 12 ] [ Filing SLA: 92% ] |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Table: Upcoming Filing Deadlines (Next 7 Days)   |  Widget A: Team Capacity     |
|  Client Name   | Service     | Due Date | Status   |  - Rohan Das (Overworked)    |
|  Acme Corp     | GST-3B      | July 24  | Draft    |  - Priya Sharma (Normal)     |
|  Delta Inc     | Income Tax  | July 26  | Review   |  - Amit Singh (Underutil)    |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Table: Pending Approvals Queue                    |  Widget B: Active Queries    |
|  Requested By  | Request Type           | Action   |  - Acme Corp (W-2 Missing)   |
|  Rohan Das     | Timesheet Review       | [App/Rej]|  - Delta Inc (Sign Pending)  |
|  Priya S.      | Working Paper Signoff  | [App/Rej]|  - Apex Ltd (Bank Stmt Query)|
+----------------------------------------------------+------------------------------+
```

### 7.3 Article Assistant Dashboard (Task Execution)

```
+-----------------------------------------------------------------------------------+
|  [Omnisearch]                                                  (Notification) (Profile) |
+-----------------------------------------------------------------------------------+
|  Active Timer Widget:                                                             |
|  Client: [ Acme Corp ] | Task: [ Bank Audit ]  ( 02:14:15 )  [Stop] [Pause]        |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  List: My Active Checklists                        |  Widget A: Target Tracker    |
|  [ ] Acme Corp - Reconcile GST Invoices            |  Daily Billable: 5.5 / 6.0h  |
|  [ ] Delta Inc - Draft Tax Computation             |  ICAI Diary: Logged (July 19)|
|  [x] Alpha Ltd - Scan Bank Statements              |  Leaves Taken: 4 / 24 Days   |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Widget B: My Calendar & Schedule                  |  Widget C: Queries Assigned  |
|  09:00 - Daily Standup                             |  - Client X: Clarification   |
|  11:00 - Audit Sync (Partner)                      |  - Client Y: Invoice Query   |
+----------------------------------------------------+------------------------------+
```

### 7.4 Client Dashboard (Self-Service)

```
+-----------------------------------------------------------------------------------+
|  [Welcome, Rajesh Shah]                                       (Notification) (Profile) |
+-----------------------------------------------------------------------------------+
|  Metrics Bar:                                                                     |
|  [ Action Required: 3 ] [ Filings Completed: 12 ] [ Unpaid Invoices: $2,400 ]      |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  List: Pending Requests from Accountant            |  Widget A: Active Filings    |
|  [ ] Upload June 2026 Bank Statements              |  - GST-3B (June): Filed [x]  |
|  [ ] eSign Audited Financials FY 2025-26           |  - ITR (FY 25-26): Review [/]|
|  [ ] Clarify ledger mismatch on Transaction #429   |  - TDS (Q1): Scheduled [ ]   |
+----------------------------------------------------+------------------------------+
|                                                    |                              |
|  Widget B: My Secure Cabinet (Quick Access)        |  Widget C: Pay Invoices      |
|  - Filed Income Tax Return FY 24-25.pdf            |  - INV-2026-089: $1,200 [Pay]|
|  - GST Registration Certificate.pdf                 |  - INV-2026-042: $1,200 [Pay]|
+----------------------------------------------------+------------------------------+
```

---

## 8. Notification & Escalation Engine

### Multi-Channel Strategy

ComplyOS routes system alerts through four channels based on user preferences and urgency parameters:

1.  **In-App Websocket Push:** Real-time system changes, comments, and immediate tasks.
2.  **Email (SendGrid/SMTP):** Audit paper reports, invoice summaries, and monthly summaries.
3.  **SMS (Twilio):** Urgent reminders, high-priority notifications, and OTP codes.
4.  **WhatsApp (Meta API):** Invoice delivery, document uploads, and quick queries.

### Notification Event Lifecycle & Delivery Pipeline

```
 [Event Source] (Job Card/Billing/Audit)
      │
      ▼
 [Event Schema Validation]
      │
      ▼
 [Rules Engine] ──(Checks Priority & User Prefs)──► [Dispatch Matrix]
                                                          │
                    ┌─────────────────────────────────────┼─────────────────────────────────────┐
                    ▼                                     ▼                                     ▼
             [In-App Gateway]                      [Email Gateway]                      [WhatsApp Gateway]
             (Websockets/Redis)                    (SendGrid API)                       (Meta Business API)
```

### SLA Escalation Rules Matrix

For regulatory compliance filings, delays can lead to financial penalties and loss of licensure. The engine automates escalations when action items are delayed:

| SLA Level | Triggering Event                              | Timeout                          | Action taken                               | Escalation Path               |
| :-------- | :-------------------------------------------- | :------------------------------- | :----------------------------------------- | :---------------------------- |
| **SLA 1** | Compliance job remains unassigned             | 48 Hours from due date - 15 days | Flag alert on department dashboard         | System to Manager             |
| **SLA 2** | Client fails to upload requested documents    | 7 Days from deadline             | Trigger automated WhatsApp/SMS follow-up   | Client (Auto-retry every 48h) |
| **SLA 3** | Tax computation draft remains in review state | 72 Hours                         | Send direct SMS/Email reminder to reviewer | Manager to Director           |
| **SLA 4** | Filing task not started, approaching deadline | 24 Hours                         | Reassign task, trigger high-priority alert | Director to Partner           |

---

## 9. Activity Timeline & Log Schema

### Architectural Conceptual Model

The Activity Timeline provides a unified, chronological record of every change, document upload, audit trail, comment, and system-triggered action for a client, job, or user profile.

### JSON Database Event Schema (PostgreSQL JSONB Structure)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "ActivityTimelineLogEvent",
  "type": "object",
  "required": [
    "eventId",
    "timestamp",
    "actor",
    "action",
    "entityType",
    "entityId",
    "tenantId",
    "payloadVersion",
    "hash"
  ],
  "properties": {
    "eventId": { "type": "string", "format": "uuid" },
    "timestamp": { "type": "string", "format": "date-time" },
    "actor": {
      "type": "object",
      "required": ["userId", "role", "ipAddress", "userAgent"],
      "properties": {
        "userId": { "type": "string", "format": "uuid" },
        "role": { "type": "string" },
        "ipAddress": { "type": "string", "format": "ipv4" },
        "userAgent": { "type": "string" }
      }
    },
    "action": {
      "type": "string",
      "enum": [
        "CREATE",
        "UPDATE",
        "DELETE",
        "VIEW",
        "UPLOAD",
        "DOWNLOAD",
        "ESIGN",
        "APPROVE",
        "REJECT",
        "QUERY_RAISED",
        "STATE_TRANSITION"
      ]
    },
    "entityType": {
      "type": "string",
      "enum": ["CLIENT", "DOCUMENT", "TASK", "INVOICE", "USER", "COMPLIANCE_JOB", "AUDIT_PAPER"]
    },
    "entityId": { "type": "string", "format": "uuid" },
    "tenantId": { "type": "string", "format": "uuid" },
    "payloadVersion": { "type": "integer" },
    "changes": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["field", "oldValue", "newValue"],
        "properties": {
          "field": { "type": "string" },
          "oldValue": { "type": ["string", "number", "boolean", "null", "object"] },
          "newValue": { "type": ["string", "number", "boolean", "null", "object"] }
        }
      }
    },
    "metadata": {
      "type": "object",
      "properties": {
        "geolocation": { "type": "string" },
        "deviceFingerprint": { "type": "string" },
        "executionTimeMs": { "type": "integer" }
      }
    },
    "hash": {
      "type": "string",
      "description": "Cryptographic signature chaining this event to the previous event hash"
    }
  }
}
```

---

## 10. Audit Logs & Security Trails

### Regulatory Compliance Frameworks

ComplyOS adheres to strict global auditing frameworks:

- **SOC 2 Type II Compliance:** Ensures logging of all authorization edits, security profile alterations, user access logs, and tenant policy overrides.
- **ISO 27001:** Enforces continuous logging of access points, IP addresses, failed logins, and database queries containing PII.
- **GDPR / HIPAA:** Supports full tracking of user data views. Allows complete, permanent deletion of specific logs while preserving the financial ledger's integrity.

### Cryptographic Chaining of Event Logs (Tamper-Evidence Architecture)

To prevent database administrators or malicious actors from editing audit trails, ComplyOS chains events cryptographically:

```
 Event Log N-1
 ├─ eventId: UUID
 ├─ data: JSON
 └─ hash: SHA256(eventId + data + previousHash)
      │
      └─► Concat & Hash into Next Block ──────────┐
                                                  ▼
                                             Event Log N
                                             ├─ eventId: UUID
                                             ├─ data: JSON
                                             └─ hash: SHA256(eventId + data + hash_N-1)
```

If any historical record is altered, the chain breaks at that node. The system performs nightly verification runs across the audit database, alerting the security operations center of any mismatches.

### Archival Policy & Hot/Cold Tiering

- **0–90 Days (Hot Storage):** Log data is kept in PostgreSQL databases, indexed, and available for immediate timeline views.
- **91–365 Days (Warm Storage):** Data is compressed and moved to Amazon Redshift or Elasticsearch (AWS OpenSearch) for reporting.
- **1–7 Years (Cold Storage):** Log packets are exported into Parquet format, encrypted, and stored in AWS S3 Glacier with object-lock configurations to prevent accidental deletion.

---

## 11. Workflow Engine

### Core State Machine Design

The Workflow Engine is designed as a strict directed graph representing the lifecycle of practice deliverables (jobs). Workflows transition through predefined states based on triggers, rules, and approvals.

```mermaid
stateDiagram-v2
    [*] --> Draft : Create Job
    Draft --> Scheduled : Add Due Date
    Scheduled --> In_Progress : Start Timer / Manual Move
    In_Progress --> Client_Pending : Client Query Raised
    Client_Pending --> In_Progress : Client Document Uploaded
    In_Progress --> In_Review : Checklist Complete
    In_Review --> Approved : Manager Signs Off
    In_Review --> In_Progress : Review Rejected (Return to Staff)
    Approved --> Filed : Partner Uploads Ack Receipt
    Filed --> [*] : Close Job Card
```

### JSON Workflow Definition Schema (Example)

```json
{
  "workflowTemplateId": "wft-gst-3b-filing-v2",
  "name": "GST-3B Filing Workflow",
  "version": 2,
  "triggerType": "CALENDAR_STATUTORY",
  "states": {
    "DRAFT": {
      "allowedTransitions": ["SCHEDULED"]
    },
    "SCHEDULED": {
      "allowedTransitions": ["IN_PROGRESS"]
    },
    "IN_PROGRESS": {
      "allowedTransitions": ["CLIENT_PENDING", "IN_REVIEW"],
      "entryActions": ["START_WORKFLOW_TIMER"],
      "exitActions": ["VALIDATE_CHECKLIST_ITEMS"]
    },
    "CLIENT_PENDING": {
      "allowedTransitions": ["IN_PROGRESS"],
      "entryActions": ["SEND_CLIENT_DOC_REQUEST_WHATSAPP"],
      "exitActions": ["RESOLVE_CLIENT_QUERY_TICKET"]
    },
    "IN_REVIEW": {
      "allowedTransitions": ["APPROVED", "IN_PROGRESS"],
      "entryActions": ["ASSIGN_TO_MANAGER", "PAUSE_WORKFLOW_TIMER"]
    },
    "APPROVED": {
      "allowedTransitions": ["FILED"],
      "entryActions": ["LOCK_TAX_COMPUTATION"]
    },
    "FILED": {
      "allowedTransitions": [],
      "entryActions": ["STOP_WORKFLOW_TIMER", "GENERATE_INVOICE_TRIGGER"]
    }
  }
}
```

---

## 12. Approval Engine

### Approval Workflows

- **Sequential Approval:** The proposal/report moves linearly through a chain of actors (e.g., Article Assistant -> Manager -> Partner).
- **Parallel Approval:** Multiple parties must approve simultaneously before the status transitions (e.g., Tax Audit Report must be signed off by both the Tax Partner and the Corporate Partner).
- **Weighted Consensus Approval:** Approval requires a majority vote or weighted consensus from a panel of directors/partners.

### Rule-Based Routing Matrix

```mermaid
graph TD
    Request[Approval Requested] --> Check_Value{Evaluate Value}
    Check_Value -->|Value <= $5,000| Route_Manager[Route to Portfolio Manager]
    Check_Value -->|Value > $5,000| Route_Partner[Route to Lead Partner]

    Route_Manager --> Check_OutOffice1{Is Manager OOO?}
    Check_OutOffice1 -->|No| Manager_Approve[Manager Decides]
    Check_OutOffice1 -->|Yes| Auto_Delegate1[Delegate to Department Director]

    Route_Partner --> Check_OutOffice2{Is Partner OOO?}
    Check_OutOffice2 -->|No| Partner_Approve[Partner Decides]
    Check_OutOffice2 -->|Yes| Auto_Delegate2[Delegate to Alternate Partner]
```

### Delegation Rules & Escalations

- **Out of Office (OOO) Delegation:** Users can set temporary delegation profiles. During their set absence, all approval requests are auto-forwarded to the delegated recipient.
- **Approval Timeouts:** If an approval task remains unacted upon for 48 hours, the system auto-escalates it to the user's supervisor or triggers the alternate approval path.

---

## 13. Task Engine

### Data Model & Task Relationships

The Task Engine manages the division of workflows into actionable items. Tasks support hierarchy, tracking progress from parent jobs down to checklist elements.

```
 Compliance Job Card (Parent Workflow Instance)
   ├── Task A: Document Collection (Assignee: Article Assistant)
   │     ├── Checklist Item 1: Download bank ledger PDF
   │     └── Checklist Item 2: Download credit card statement PDF
   └── Task B: GST Reconciliation (Assignee: CA)
         └── Dependency: Finish-to-Start (Task B cannot start until Task A is Complete)
```

### Task Recurrence Engine

Checklists are generated dynamically based on statutory dates or custom recurring rules.

```
[Trigger Date Calculation]
       │
       ▼
[Find Template Rules] ──(Evaluate Recurrence Rule)──► [Calculate Target Dates]
                                                            │
       ┌────────────────────────────────────────────────────┴────────────────────────────────────────────────────┐
       ▼                                                                                                         ▼
[Static Rule (e.g. GST-3B)]                                                                      [Dynamic Target Dates]
"Repeat monthly on day 20"                                                                       "Due Date = Filing Deadline - 5 days"
                                                                                                 "Target Work = Filing Deadline - 15 days"
```

---

## 14. Reminder Engine

### System Architecture

The Reminder Engine is built for scale, separating reminder generation from delivery channels. It processes thousands of reminders daily using a queue-based scheduling architecture.

```
 [Scheduler Service] (Crontab Checker / Dynamic Event Trigger)
         │
         ▼
 [Reminder Queue] (Redis BullMQ / RabbitMQ)
         │
         ▼
 [Reminder Processor Service] (Validates if Task is still incomplete)
         │
         ▼
 [Notification Dispatcher] ──► [Routes to Email / SMS / In-App / WhatsApp]
```

### Auto-Reminders with Dynamic Escaped Frequency

Client reminders for document requests adjust automatically based on the proximity of filing deadlines:

```
 Days to Deadline:
 30 Days               15 Days            5 Days           1 Day
 ───●─────────────────────●─────────────────●────────────────●───► Deadline
    │                     │                 │                │
    ▼                     ▼                 ▼                ▼
 Monthly Digest        Weekly Email      Daily WhatsApp    Hourly SMS &
 Email                 Reminder          & SMS Alerts      Direct Phone Call
```

---

## 15. Security & Compliance Strategy

### Network Security

- **API Security:** All external traffic is routed through Cloudflare Web Application Firewall (WAF) to protect against DDoS attacks, SQL injection, and cross-site scripting (XSS).
- **Virtual Private Cloud (VPC):** Internal microservices are isolated within a private subnet, communicating via encrypted gRPC calls. No database port is exposed to the internet.

### Identity & Access Management (IAM)

- **Single Sign-On (SSO):** Integration with Microsoft Entra ID (Azure AD), Okta, and Google Workspace.
- **Multi-Factor Authentication (MFA):** Mandatory MFA for all internal users using Authenticator Apps (TOTP) or hardware keys (FIDO2).

### Encryption Framework

- **Data-in-Transit:** Enforced TLS 1.3 encryption across all client-server communication.
- **Data-at-Rest:** AES-256 block-level encryption for databases and object storage.
- **Field-Level Encryption (Envelope Encryption):** Highly sensitive values (e.g., TAX IDs, Bank Account Numbers, Identity Proof numbers) are encrypted in the application layer before reaching database drivers, utilizing AWS KMS keys.

```
 Plaintext Field (e.g. "PAN: ABXXX1234X")
      │
      ▼
 [Application Layer] ◄─── Decrypts/Encrypts with unique Data Key (DEK)
      │
      ├─► DEK is encrypted using Master Key (KEK) via AWS KMS
      │
      ▼
 Ciphertext (Stored in Database)
```

### Row-Level Security (RLS)

PostgreSQL Row-Level Security ensures that tenant users only see records corresponding to their assigned client accounts or teams.

```sql
-- Enable Row Level Security on the Client Accounts table
ALTER TABLE client_accounts ENABLE ROW LEVEL SECURITY;

-- Define policy for client visibility based on user tenant and assignments
CREATE POLICY tenant_isolation_policy ON client_accounts
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id')
           AND (is_partner_or_admin(current_setting('app.current_user_role'))
                OR id IN (SELECT client_id FROM client_assignments WHERE user_id = current_setting('app.current_user_id'))));
```

---

## 16. Scalability & Technical Architecture Strategy

### Technical Stack Recommendations

- **Frontend:** Next.js (React) for the web application, TailwindCSS for layout styling, and Radix UI primitives for accessibility.
- **Backend:** Go (Golang) for fast microservices (Auth, Timesheet, Notifications) and Python (FastAPI) for OCR processing pipelines.
- **Databases:** PostgreSQL (primary application DB), Redis (distributed caching, session store, and task queues).
- **Storage:** AWS S3 with KMS envelope encryption (document storage) and Elasticsearch/Meilisearch (global search and OCR indexing).
- **Event Broker:** Apache Kafka or RabbitMQ for handling asynchronous system events.

### System Deployment Architecture Diagram

```mermaid
graph TD
    %% Internet Entry
    User[Client / Accountant Browser] --> |HTTPS / WSS| CF[Cloudflare WAF / CDN]
    CF --> |Traffic Routing| ALB[AWS Application Load Balancer]

    %% API Gateways
    ALB --> |Route REST / WebSockets| GW[API Gateway & Auth Service]

    %% Private Subnets
    subgraph VPC [AWS Virtual Private Cloud]
        GW --> |Internal RPC| MS_CORE[Go: Core CRM & Job Service]
        GW --> |Internal RPC| MS_BILL[Go: Billing Service]
        GW --> |Internal RPC| MS_OCR[Python: OCR & DMS Service]

        %% Database Cluster
        MS_CORE --> DB_PG[PostgreSQL Main - Write]
        DB_PG --> DB_RO[PostgreSQL Read Replicas]

        %% Redis Caching & Queue
        MS_CORE --> REDIS[Redis Cache / Queue]
        MS_BILL --> REDIS

        %% Event Broker
        MS_CORE --> KAFKA[Apache Kafka Event Bus]
        KAFKA --> WORKER_NOTIF[Notification Worker]
        KAFKA --> WORKER_OCR[OCR Document Worker]

        %% Storage and Indexing
        WORKER_OCR --> S3[AWS S3 Secure Buckets]
        WORKER_OCR --> ES[Elasticsearch Indexer]
    end

    %% External Gateways
    WORKER_NOTIF --> EXT_NOTIF[WhatsApp / SMS / SendGrid Gateways]
    MS_BILL --> EXT_PAY[Stripe / Razorpay Gateways]
```

### Multi-Tenancy Architecture

ComplyOS uses a **hybrid multi-tenancy model**:

- **Shared Database with Row-Level Security (Standard Tier):** Medium-sized accounting firms share database resources, isolated dynamically via PostgreSQL RLS policies.
- **Schema Isolation (Enterprise Tier):** Enterprise-grade firms have a dedicated PostgreSQL database schema, isolated on the database level to ensure data segregation.
- **Dedicated Database Instances (Custom Cloud Tier):** Large national banking/auditing networks deploy isolated container databases running on dedicated AWS RDS instances.

### Caching Strategy

- _Database query cache:_ Cache standard read-heavy data (e.g., user profiles, permission states, and client directory listings) in Redis with an eviction policy.
- _Write-through caching:_ Client settings and workflow rules are loaded into Redis memory blocks during login initialization, decreasing DB read load.

---

## 17. Future Expansion & Roadmap

### 17.1 AI Document Auto-Classification

- **Feature:** Automates document management by auto-classifying incoming files.
- **Mechanism:** Deep learning networks scan client uploads, automatically categorizing files into folders (e.g., tax notices, payroll registers, bank records) and extracting key data parameters (total values, tax amounts) for accounting reconciliation.

### 17.2 Government Portal Automation (RPAs)

- **Feature:** Direct filing reconciliation.
- **Mechanism:** Automates tax reconciliation by deploying secure RPA agents that extract GSTIN and income tax data, comparing values in ComplyOS with public records.

### 17.3 Developer API & Integration Ecosystem

- **Feature:** Open API ecosystem.
- **Mechanism:** Develop REST/GraphQL APIs and webhooks, allowing third-party tools to interact with CRM profiles, upload files, read timesheets, and synchronize invoices.
