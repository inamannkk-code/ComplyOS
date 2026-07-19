# ComplyOS: Individual Module Design Specifications

## Functional & Technical Specification for Core Platform Modules

---

## Group 1: Portal Core & Admin

### Module 1: Dashboard

- **Purpose:** Provides a centralized, role-based overview of metrics, tasks, and system activities.
- **Business Rules:**
  - Partners view firm-wide financial metrics and billing data.
  - Managers view team capacities and filing deadlines.
  - Article Assistants view personal checklists and logs.
  - Clients view document request status and pending invoices.
- **Entities:** `DashboardLayout` (custom widget layouts based on roles).
- **Workflows:**
  1.  _User Authentication:_ Login triggers layout resolution based on user roles.
  2.  _Data Streaming:_ UI retrieves dashboard metrics from Redis.
- **Validation:** Dynamic widget layouts validation to prevent display of restricted fields.
- **Permissions:** View-only access, governed by user roles.
- **Notifications:** Alert notifications for overdue tasks.
- **API Endpoints:**
  - `GET /api/v1/dashboard/metrics` (Retrieves dashboard metrics)
  - `POST /api/v1/dashboard/layout` (Saves custom widget layouts)
- **Database:** `users`, `roles`, `dashboard_layouts`.
- **Future Scope:** Real-time data updates using Socket.io.

---

### Module 2: Settings

- **Purpose:** Manages organization metadata, integrations, and RBAC mappings.
- **Business Rules:**
  - Only Super Admins can alter subscription plan parameters.
  - Partners can adjust billing rate matrices.
- **Entities:** `TenantConfig`, `Role`, `Permission`.
- **Workflows:**
  1.  _Configuration Update:_ Admin edits global settings (e.g., IP whitelist).
  2.  _Invalidation:_ Triggers configuration cache eviction.
- **Validation:** Validates IP CIDR blocks and email structures.
- **Permissions:** Restricted to Super Admin and Partner roles.
- **Notifications:** Email updates sent to administrators when configurations change.
- **API Endpoints:**
  - `GET /api/v1/settings/tenant` (Retrieves tenant settings)
  - `PATCH /api/v1/settings/tenant` (Updates tenant configuration)
- **Database:** `tenants`, `roles`, `permissions`, `role_permissions`.
- **Future Scope:** Dynamic permission changes without requiring user re-authentication.

---

### Module 3: Announcements

- **Purpose:** Allows firm administrators to broadcast news, policies, or down-times.
- **Business Rules:**
  - Announcements can target all users, specific branches, or external clients.
  - Must feature a start and end validity date.
- **Entities:** `Announcement` (title, body, target_audience, starts_at, expires_at).
- **Workflows:**
  1.  _Creation:_ HR or Partner drafts an announcement.
  2.  _Publishing:_ Dispatches alerts to targets at the scheduled start time.
- **Validation:** Expiry date must occur after the start date.
- **Permissions:** Create/Edit: Partner and HR. View: All users.
- **Notifications:** Real-time push notifications sent over WebSockets.
- **API Endpoints:**
  - `POST /api/v1/announcements` (Creates an announcement)
  - `GET /api/v1/announcements/active` (Retrieves active announcements)
- **Database:** `announcements`.
- **Future Scope:** Tracks read receipts for policy update announcements.

---

## Group 2: CRM & Contact Hub

### Module 4: Client Relationship Management (CRM)

- **Purpose:** Manages leads, client accounts, companies, and contact directories.
- **Business Rules:**
  - Clients must pass KYC checks before jobs can be created.
  - Company profiles must link to directors/partners.
- **Entities:** `Lead`, `Client`, `Company`, `Contact`.
- **Workflows:**
  1.  _Lead Intake:_ Sales log leads.
  2.  _Onboarding:_ Convert lead to Client. Auto-generate DMS directories and folders.
  3.  _Verification:_ Call API check (GSTIN, PAN) to auto-verify business details.
- **Validation:** Enforces tax code formats (e.g., PAN, GSTIN format matching).
- **Permissions:** Lead creation allowed by Reception. Client deletion restricted to Partners.
- **Notifications:** WhatsApp alerts sent to clients when their account is activated.
- **API Endpoints:**
  - `POST /api/v1/crm/leads` (Creates a lead)
  - `POST /api/v1/crm/clients/onboard` (Converts lead to client)
  - `GET /api/v1/crm/clients/:id/directors` (Lists company directors)
- **Database:** `clients`, `client_groups`, `client_contacts`.
- **Future Scope:** AI-driven scraping of public registries (e.g., SEC/MCA) for corporate structure parsing.

---

## Group 3: Operations & Delivery

### Module 5: Employees

- **Purpose:** Manages internal employee directory details, designations, and billing rates.
- **Business Rules:**
  - Every employee must link to a system user account.
  - Billing rates are required to calculate timesheet value.
- **Entities:** `Employee` (code, designation, billing_rate, department).
- **Workflows:**
  1.  _Staff Creation:_ HR registers user profile, assigns roles, and saves billing rates.
  2.  _Deactivation:_ Soft-deletes user profile and cancels pending task assignments.
- **Validation:** Employee code must be unique.
- **Permissions:** Managed by HR and Partner roles.
- **Notifications:** Email onboarding link containing credentials sent to employee.
- **API Endpoints:**
  - `POST /api/v1/employees` (Creates employee profile)
  - `GET /api/v1/employees/:id/capacity` (Checks team workload capacities)
- **Database:** `employees`, `users`, `user_roles`.
- **Future Scope:** Automatic resource allocation adjustments using performance scores.

---

### Module 6: Projects (Jobs)

- **Purpose:** Orchestrates compliance engagements, audits, and projects.
- **Business Rules:**
  - A job must link to a Client and a template.
  - State transitions require verification of required checklists.
- **Entities:** `Job`, `JobTemplate`.
- **Workflows:**
  1.  _Job Generation:_ System auto-creates monthly filings based on due dates.
  2.  _Task Execution:_ Staff complete checklist tasks.
  3.  _Review & Sign-Off:_ Manager signs off, shifting status to approved.
- **Validation:** Prevent closing jobs with incomplete checklists.
- **Permissions:** Job creation: Managers and Partners. Task updates: Assignees.
- **Notifications:** Real-time push alerts sent to Manager when a job is marked for review.
- **API Endpoints:**
  - `POST /api/v1/jobs` (Creates a job card)
  - `PATCH /api/v1/jobs/:id/status` (Transitions job card state)
- **Database:** `jobs`, `job_templates`, `tasks`.
- **Future Scope:** Gantt chart rendering with automated path optimizations.

---

### Module 7: Tasks

- **Purpose:** Manages sub-tasks, checklists, and assignees within jobs.
- **Business Rules:**
  - Tasks can run independently or belong to a parent job.
  - Overdue tasks block project closure.
- **Entities:** `Task`, `ChecklistItem`.
- **Workflows:**
  1.  _Task Assignment:_ Owner assigns task.
  2.  _Execution:_ Trainees update checklist progress.
  3.  _Resolution:_ Checklists marked complete.
- **Validation:** Prevents due dates from extending past parent job deadline.
- **Permissions:** Staff can update assigned tasks.
- **Notifications:** SMS/Email notifications sent when tasks are reassigned.
- **API Endpoints:**
  - `POST /api/v1/tasks` (Creates task)
  - `PUT /api/v1/tasks/:id/checklist` (Updates checklist status)
- **Database:** `tasks`, `checklist_items`.
- **Future Scope:** Standard checklist imports from external standard operating procedure (SOP) files.

---

### Module 8: Calendar & Meetings

- **Purpose:** Manages internal schedules, client meetings, and statutory timelines.
- **Business Rules:**
  - Meetings require title, start time, end time, and invitee list.
  - Compliance deadlines are automatically synced to calendars.
- **Entities:** `CalendarEvent`.
- **Workflows:**
  1.  _Scheduling:_ Event creator sets meeting parameters.
  2.  _Invite Dispatch:_ System checks calendar conflicts and sends invitations.
- **Validation:** Restricts scheduling of past meetings.
- **Permissions:** Create: All employees. Delete: Event owner.
- **Notifications:** Automated calendar invite links sent via email.
- **API Endpoints:**
  - `POST /api/v1/calendar/events` (Schedules meeting)
  - `GET /api/v1/calendar/sync` (Syncs calendars with external clients like Google/Outlook)
- **Database:** `calendar_events`.
- **Future Scope:** Dynamic meeting link creation (Zoom/Teams integrations).

---

## Group 4: Compliance & Notices

### Module 9: Compliance

- **Purpose:** Manages government portal registrations and filing histories.
- **Business Rules:**
  - Stores encrypted access credentials.
  - Acknowledgment receipts must link to final filing logs.
- **Entities:** `ComplianceRegistration`, `FilingHistory`.
- **Workflows:**
  1.  _Account Registration:_ Save client compliance portal details.
  2.  _Filing Submission:_ Complete filing, upload acknowledgment receipt to DMS.
  3.  _Status Archive:_ Log receipt parameters.
- **Validation:** Verifies tax IDs (GSTIN, PAN formats).
- **Permissions:** Access credentials restricted to Partners and Managers.
- **Notifications:** Escalation alerts sent to Partners 48 hours prior to deadline.
- **API Endpoints:**
  - `POST /api/v1/compliance/register` (Registers compliance credential)
  - `GET /api/v1/compliance/filings` (Retrieves filing history)
- **Database:** `compliance_registrations`, `filing_history`.
- **Future Scope:** Automatic filing validation using direct Government API calls.

---

### Module 10: Notices

- **Purpose:** Tracks official notices received from tax and regulatory authorities.
- **Business Rules:**
  - Notices must specify issuing authority and reply deadlines.
  - Must link to client files in the DMS.
- **Entities:** `RegulatoryNotice` (authority, reference_number, date_received, response_due_date, status).
- **Workflows:**
  1.  _Intake:_ Notice uploaded and assigned to CA.
  2.  _Drafting:_ Draft reply prepared and sent to partner for sign-off.
  3.  _Submission:_ Upload response copy, update status to resolved.
- **Validation:** Response due date must be set to a future date.
- **Permissions:** Upload Notice: Reception/All. Edit/Respond: CAs and Partners.
- **Notifications:** Notice upload triggers email notifications sent to client.
- **API Endpoints:**
  - `POST /api/v1/notices` (Logs regulatory notice)
  - `PATCH /api/v1/notices/:id/assign` (Assigns notice responder)
- **Database:** `regulatory_notices` (or `jobs` with specialized templates), `attachments`.
- **Future Scope:** Machine-learning notices parser to auto-extract reference numbers and deadlines.

---

## Group 5: Financials & Billing

### Module 11: Billing & Practice Accounting

- **Purpose:** Manages time tracking, invoices, payments, and out-of-pocket expenses.
- **Business Rules:**
  - Invoices require line item details, pricing, and tax details (CGST/SGST/IGST).
  - Billed timesheets are locked from modifications.
- **Entities:** `Timesheet`, `Invoice`, `InvoiceItem`, `Payment`, `Expense`.
- **Workflows:**
  1.  _Time Logging:_ Employee logs hours spent.
  2.  _Invoice Dispatch:_ System compiles WIP hours, generates invoice, sends payment links.
  3.  _Reconciliation:_ Mark payment complete upon transaction settlement.
- **Validation:** Enforces positive invoice totals.
- **Permissions:** Deletions restricted to Partners.
- **Notifications:** WhatsApp invoicing messages containing payment links sent to clients.
- **API Endpoints:**
  - `POST /api/v1/billing/invoices` (Generates invoice)
  - `POST /api/v1/billing/payments` (Records payment receipt)
- **Database:** `timesheets`, `invoices`, `invoice_items`, `payments`.
- **Future Scope:** Instant invoice settlement using direct bank API links.

---

## Group 6: Staff & Resources

### Module 12: HR & Payroll

- **Purpose:** Manages payroll calculations, attendance tracking, and leave policies.
- **Business Rules:**
  - Payslip records require validation of active leaves and timesheet logs.
  - Leave approval requires manager authorization.
- **Entities:** `Payslip`, `LeaveRequest`, `AttendanceLog`.
- **Workflows:**
  1.  _Leave Approval:_ Employee submits request, manager reviews.
  2.  _Payroll Execution:_ System processes timesheets, calculates deductions, and generates payslips.
- **Validation:** Enforces maximum limit of approved leaves.
- **Permissions:** Edit/Approve: HR and Partners. View: Employee (own records).
- **Notifications:** Alerts sent to manager when new leave requests are submitted.
- **API Endpoints:**
  - `POST /api/v1/hr/leaves` (Submits leave request)
  - `POST /api/v1/hr/payroll/run` (Executes monthly payroll cycle)
- **Database:** `leave_requests`, `attendance_logs`, `payslips`.
- **Future Scope:** Direct banking integrations for automatic stipend transfers.

---

### Module 13: Assets

- **Purpose:** Tracks firm equipment assigned to employees (laptops, tokens, security keys).
- **Business Rules:**
  - Assets require serial codes, purchase dates, and status fields.
  - Assigned assets must link to an active employee.
- **Entities:** `Asset` (name, serial_number, type, assigned_to_employee_id, status).
- **Workflows:**
  1.  _Acquisition:_ Log purchase parameters.
  2.  _Assignment:_ Allocate asset to employee.
  3.  _Recovery:_ Reclaim asset, update status to inventory.
- **Validation:** Serial number must be unique.
- **Permissions:** Managed by HR and Admins.
- **Notifications:** Confirmation email containing asset details sent to employee upon assignment.
- **API Endpoints:**
  - `POST /api/v1/assets` (Adds asset)
  - `PATCH /api/v1/assets/:id/assign` (Assigns asset)
- **Database:** `assets`.
- **Future Scope:** Tracks asset depreciation automatically using legal asset lifetimes.

---

## Group 7: Communications & Assets

### Module 14: Helpdesk

- **Purpose:** Ticket tracking for internal user and external client requests.
- **Business Rules:**
  - Tickets require category, priority, and assignee parameters.
  - First response SLAs are monitored by the system.
- **Entities:** `Ticket`, `TicketMessage`.
- **Workflows:**
  1.  _Ticket Intake:_ User files ticket.
  2.  _Routing:_ Support agent assigned.
  3.  _Resolution:_ Ticket marked complete, sending survey link.
- **Validation:** Restricts re-opening tickets closed for over 30 days.
- **Permissions:** Clients can create tickets. Agent updates are restricted to internal staff.
- **Notifications:** Email updates sent on new comments.
- **API Endpoints:**
  - `POST /api/v1/helpdesk/tickets` (Files a support ticket)
  - `POST /api/v1/helpdesk/tickets/:id/messages` (Appends comment)
- **Database:** `tickets`, `ticket_messages`.
- **Future Scope:** AI auto-routing system mapping tickets based on historical patterns.

---

### Module 15: Chat

- **Purpose:** Instant messaging engine for teams and client portals.
- **Business Rules:**
  - Users can chat inside assigned workspace channels or direct threads.
  - External clients can only chat with assigned team members.
- **Entities:** `ChatRoom`, `ChatMessage`, `ChatParticipant`.
- **Workflows:**
  1.  _Handshake:_ Establish socket connection.
  2.  _Message Dispatch:_ Save message to DB, push payload to recipient sockets.
- **Validation:** Text payloads capped at 4000 characters.
- **Permissions:** Read access limited to participants in the chat room.
- **Notifications:** Push notifications sent for offline users.
- **API Endpoints:**
  - `POST /api/v1/chat/rooms` (Creates chat room)
  - `GET /api/v1/chat/rooms/:id/messages` (Retrieves message history)
- **Database:** `chat_rooms`, `chat_messages`, `chat_participants`.
- **Future Scope:** Real-time transcriptions for voice messages.

---

### Module 16: Knowledge Base

- **Purpose:** Repository for SOP guides, tax references, and internal training.
- **Business Rules:**
  - Articles require category tagging and search indices.
  - Drafts require Manager approval before publishing.
- **Entities:** `KbArticle`, `KbCategory`.
- **Workflows:**
  1.  _Drafting:_ Author writes article.
  2.  _Publishing:_ Approval triggers indexing run.
- **Validation:** Requires non-empty article titles.
- **Permissions:** Editing: Managers and Partners. View: All employees.
- **Notifications:** Notifications sent to staff when new policy updates are published.
- **API Endpoints:**
  - `POST /api/v1/kb/articles` (Creates draft article)
  - `GET /api/v1/kb/search` (Executes article search)
- **Database:** `kb_articles`, `kb_categories`.
- **Future Scope:** Generative AI answer system utilizing KB articles as context.

---

### Module 17: Templates

- **Purpose:** Central management of documents, engagement letters, and email templates.
- **Business Rules:**
  - Must use structured variables for dynamic data merging (e.g., `{{client_name}}`).
- **Entities:** `DocumentTemplate` (name, content, parameters_list, version).
- **Workflows:**
  1.  _Upload:_ System admin registers templates.
  2.  _Assembly:_ Merges client records with template structure to generate PDFs.
- **Validation:** Verifies matching tags in variable mapping logic.
- **Permissions:** System Admin edits. Staff use templates.
- **Notifications:** Logging of updates to core legal templates.
- **API Endpoints:**
  - `POST /api/v1/templates` (Saves template)
  - `POST /api/v1/templates/:id/merge` (Generates merged file output)
- **Database:** `document_templates`.
- **Future Scope:** Dynamic signature placement integration.

---

## Group 8: Reports & Analytics

### Module 18: Reports & Analytics

- **Purpose:** System-wide reports containing practice metrics, AR aging details, and filing SLAs.
- **Business Rules:**
  - Data updates are cached to prevent excessive DB reads.
  - Financial exports require permission validations.
- **Entities:** Analytical read-only views.
- **Workflows:**
  1.  _Query Submission:_ User submits parameters.
  2.  _Data Compilation:_ System queries read replicas or compiles reports from cache blocks.
- **Validation:** Restricts date ranges to prevent memory allocation overruns.
- **Permissions:** Managers and Partners can export reports.
- **Notifications:** Alert sent to partner when large data exports are executed.
- **API Endpoints:**
  - `GET /api/v1/reports/aging` (Retrieves AR aging report)
  - `GET /api/v1/reports/realization` (Retrieves realization indexes)
- **Database:** Accesses all operational tables (read-only).
- **Future Scope:** Automatic scheduling of reports delivery (weekly/monthly).
