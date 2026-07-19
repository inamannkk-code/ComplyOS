# ComplyOS: REST API Specification

## Platform-Wide API Contract & Endpoint Reference

---

## 1. Global API Standards

### 1.1 Base URL & Versioning

All API requests are routed through versioned base endpoints:

- **Base URL:** `https://api.complyos.com/api/v1`
- **Version Scheme:** Major versioning is handled in the URL path (`/v1`). Minor updates are non-breaking and deployed directly.

### 1.2 Headers Reference

- `Authorization: Bearer <JWT_ACCESS_TOKEN>` - Enforces session verification.
- `X-Tenant-ID: <UUID>` - Identifies the routing tenant context. Required for RLS isolation.
- `Idempotency-Key: <UUID>` - Required on mutating actions (`POST`, `PATCH`) to prevent double submissions.
- `Accept-Version: 1.0.0` - Optional minor/patch pinning.

### 1.3 Uniform Envelope Response Format

To ensure API client consistency, all responses return a structured body wrapping the data and pagination metadata.

#### Success Data Response

```json
{
  "data": {
    "id": "clt_9823098402",
    "legalName": "Acme Tax Corp Ltd",
    "is_active": true
  }
}
```

#### Paginated Success Response

```json
{
  "data": [
    {
      "id": "clt_9823098402",
      "legalName": "Acme Tax Corp Ltd"
    }
  ],
  "meta": {
    "totalItems": 142,
    "itemCount": 1,
    "itemsPerPage": 20,
    "totalPages": 8,
    "currentPage": 1
  }
}
```

#### RFC 7807 Error Response

```json
{
  "type": "https://api.complyos.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 400,
  "detail": "The request payload did not pass validation rules.",
  "instance": "/api/v1/crm/clients",
  "code": "VALIDATION_FAILED",
  "invalidParams": [
    {
      "name": "pan",
      "reason": "PAN format must match '^[A-Z]{5}[0-9]{4}[A-Z]{1}$'"
    }
  ]
}
```

### 1.4 Global Query Parameters

- `page` (int, default: 1): Paginated index.
- `limit` (int, default: 20): Total records per response (max: 100).
- `sort` (string): Fields with orders. Syntax: `sort=createdAt:desc,legalName:asc`.
- `filter` (string): Key-value filtering. Syntax: `filter=status:eq:ACTIVE,dueDate:gte:2026-07-24`.

---

## 2. API Endpoint Directory

This section registers the required HTTP verbs and endpoints for all 17 platform modules.

### Group 1: Portal Core & Admin

#### Module 1: Dashboard

- `GET /dashboard/metrics` - Fetch real-time dashboard metrics (e.g. WIP, aging accounts receivable, overdue tasks).
- `POST /dashboard/layout` - Set current user's widget structure config.
- `PUT /dashboard/layout` - Replace widget dashboard layout.
- `PATCH /dashboard/layout` - Modify a single widget's position.
- `DELETE /dashboard/layout` - Reset widget configuration to system default.

#### Module 2: Settings

- `GET /settings/tenant` - Fetch active tenant configuration settings.
- `POST /settings/tenant` - Establish fresh setting credentials.
- `PUT /settings/tenant` - Full replacement of tenant parameters.
- `PATCH /settings/tenant` - Modify a setting field (e.g. update IP Whitelist).
- `DELETE /settings/tenant` - Reset configuration settings to system default.

#### Module 3: Announcements

- `GET /announcements` - Fetch paginated announcements list.
- `POST /announcements` - Publish a new announcement.
- `PUT /announcements/{id}` - Replace announcement details.
- `PATCH /announcements/{id}` - Edit announcement status (e.g., mark as draft).
- `DELETE /announcements/{id}` - Delete announcement.
- `PATCH /announcements/bulk-update` - Set bulk active/inactive status.
- `DELETE /announcements/bulk-delete` - Clear selected announcements.

---

### Group 2: CRM & Contact Hub

#### Module 4: CRM (Leads, Clients, Companies, Contacts)

- `GET /crm/clients` - List paginated clients.
- `GET /crm/clients/{id}` - Fetch single client account details.
- `POST /crm/clients` - Create a new client account.
- `PUT /crm/clients/{id}` - Replace client parameters.
- `PATCH /crm/clients/{id}` - Partially update client details (e.g., set status).
- `DELETE /crm/clients/{id}` - Soft-delete a client.
- `GET /crm/clients/search` - Full-text search across client records.
- `PATCH /crm/clients/bulk-update` - Set bulk status/tags on client profiles.
- `DELETE /crm/clients/bulk-delete` - Clear selected client accounts.
- `POST /crm/clients/import` - Upload CSV/XLSX file containing client records.
- `GET /crm/clients/export` - Export filtered client records to CSV.
- `GET /crm/leads` - List leads.
- `POST /crm/leads` - Add a new lead.
- `PATCH /crm/leads/bulk-update` - Set bulk status on leads.
- `POST /crm/leads/import` - Bulk upload leads list from CSV/XLSX.
- `GET /crm/leads/export` - Export leads records.
- `GET /crm/clients/{id}/contacts` - List company contacts.
- `POST /crm/clients/{id}/contacts` - Register contact.

---

### Group 3: Operations & Delivery

#### Module 5: Employees

- `GET /employees` - List paginated employee profiles.
- `GET /employees/{id}` - Fetch details of an employee.
- `POST /employees` - Create employee record.
- `PUT /employees/{id}` - Replace employee details.
- `PATCH /employees/{id}` - Edit employee attributes (e.g., update billing rates).
- `DELETE /employees/{id}` - Soft-delete employee.
- `GET /employees/search` - Full-text search employees database.
- `PATCH /employees/bulk-update` - Edit parameters (e.g., branch locations) in bulk.
- `DELETE /employees/bulk-delete` - Soft-delete selected employees.
- `POST /employees/import` - Import staff data from CSV.
- `GET /employees/export` - Export employee metrics to CSV.

#### Module 6: Projects (Jobs)

- `GET /jobs` - List paginated job cards.
- `GET /jobs/{id}` - Fetch single job card status.
- `POST /jobs` - Generate a new job card from workflow template.
- `PUT /jobs/{id}` - Replace job specifications.
- `PATCH /jobs/{id}` - Update job status/assignee.
- `DELETE /jobs/{id}` - Cancel/soft-delete a job card.
- `GET /jobs/search` - Search job profiles.
- `PATCH /jobs/bulk-update` - Bulk transition job card statuses.
- `DELETE /jobs/bulk-delete` - Cancel selected jobs.
- `POST /jobs/import` - Import jobs schedules.
- `GET /jobs/export` - Export active jobs reports.

#### Module 7: Tasks

- `GET /tasks` - List paginated tasks.
- `GET /tasks/{id}` - Fetch task details.
- `POST /tasks` - Add a task.
- `PUT /tasks/{id}` - Replace task details.
- `PATCH /tasks/{id}` - Edit task status/assignee.
- `DELETE /tasks/{id}` - Soft-delete a task.
- `GET /tasks/search` - Search tasks.
- `PATCH /tasks/bulk-update` - Bulk assign tasks or edit deadlines.
- `DELETE /tasks/bulk-delete` - Clear selected tasks.
- `POST /tasks/import` - Import task lists.
- `GET /tasks/export` - Export tasks.

#### Module 8: Calendar & Meetings

- `GET /calendar/events` - Fetch user's scheduled events.
- `GET /calendar/events/{id}` - Retrieve details of a meeting.
- `POST /calendar/events` - Schedule event.
- `PUT /calendar/events/{id}` - Replace meeting details.
- `PATCH /calendar/events/{id}` - Modify meeting time.
- `DELETE /calendar/events/{id}` - Cancel meeting.
- `GET /calendar/events/search` - Search calendar entries.
- `PATCH /calendar/events/bulk-update` - Re-schedule selected meetings.
- `DELETE /calendar/events/bulk-delete` - Cancel selected events.
- `POST /calendar/events/import` - Import events from CSV.
- `GET /calendar/events/export` - Export calendar events.

---

### Group 4: Compliance & Notices

#### Module 9: Compliance (GST, ROC, Income Tax, Audit)

- `GET /compliance/filings` - Fetch compliance filing history.
- `GET /compliance/filings/{id}` - Retrieve details of a filing.
- `POST /compliance/filings` - Submit new filing data log.
- `PUT /compliance/filings/{id}` - Replace filing details.
- `PATCH /compliance/filings/{id}` - Update status.
- `DELETE /compliance/filings/{id}` - Invalidate/delete filing log.
- `GET /compliance/filings/search` - Search filing records.
- `PATCH /compliance/filings/bulk-update` - Bulk transition filing status tags.
- `DELETE /compliance/filings/bulk-delete` - Soft-delete selected logs.
- `POST /compliance/filings/import` - Bulk upload filing data logs.
- `GET /compliance/filings/export` - Export filing histories.

#### Module 10: Notices

- `GET /notices` - List regulatory notices.
- `GET /notices/{id}` - Retrieve notice details.
- `POST /notices` - Log new notice.
- `PUT /notices/{id}` - Replace notice details.
- `PATCH /notices/{id}` - Update status.
- `DELETE /notices/{id}` - Delete notice.
- `GET /notices/search` - Search notice database.
- `PATCH /notices/bulk-update` - Bulk transition status updates.
- `DELETE /notices/bulk-delete` - Clear selected notices.
- `POST /notices/import` - Import notices from CSV.
- `GET /notices/export` - Export notices reports.

---

### Group 5: Financials & Billing

#### Module 11: Billing (Invoice, Payments, Expenses)

- `GET /billing/invoices` - List invoices.
- `GET /billing/invoices/{id}` - Retrieve invoice details.
- `POST /billing/invoices` - Generate invoice.
- `PUT /billing/invoices/{id}` - Replace invoice details.
- `PATCH /billing/invoices/{id}` - Modify invoice status.
- `DELETE /billing/invoices/{id}` - Void/soft-delete invoice.
- `GET /billing/invoices/search` - Search invoices database.
- `PATCH /billing/invoices/bulk-update` - Bulk update invoice statuses.
- `DELETE /billing/invoices/bulk-delete` - Soft-delete selected invoices.
- `POST /billing/invoices/import` - Import invoice items data.
- `GET /billing/invoices/export` - Export invoices to CSV.
- `POST /billing/payments` - Record payment.
- `GET /billing/payments` - List payments history.
- `POST /billing/expenses` - Log expense.
- `GET /billing/expenses` - List expenses.

---

### Group 6: Staff & Resources

#### Module 12: HR & Payroll

- **Leave Endpoints:**
  - `GET /hr/leaves` - List leave requests.
  - `GET /hr/leaves/{id}` - Fetch details of a leave request.
  - `POST /hr/leaves` - Submit leave application.
  - `PUT /hr/leaves/{id}` - Replace leave request details.
  - `PATCH /hr/leaves/{id}` - Update status (Approve/Reject).
  - `DELETE /hr/leaves/{id}` - Cancel/delete request.
  - `GET /hr/leaves/search` - Search leaves list.
  - `PATCH /hr/leaves/bulk-update` - Bulk approve/reject selected applications.
  - `DELETE /hr/leaves/bulk-delete` - Clear selected leave entries.
  - `POST /hr/leaves/import` - Import leave allocations.
  - `GET /hr/leaves/export` - Export leaves log.
- **Payroll & Attendance:**
  - `POST /hr/payroll/run` - Trigger payroll calculations for active month.
  - `POST /hr/attendance/clock-in` - Log clock-in.
  - `POST /hr/attendance/clock-out` - Log clock-out.

#### Module 13: Assets

- `GET /assets` - List physical assets.
- `GET /assets/{id}` - Fetch asset details.
- `POST /assets` - Register asset.
- `PUT /assets/{id}` - Replace asset details.
- `PATCH /assets/{id}` - Edit asset details (e.g., update assignment).
- `DELETE /assets/{id}` - Soft-delete asset.
- `GET /assets/search` - Search assets database.
- `PATCH /assets/bulk-update` - Bulk edit statuses or allocations.
- `DELETE /assets/bulk-delete` - Clear selected assets.
- `POST /assets/import` - Import assets database.
- `GET /assets/export` - Export assets log to CSV.

---

### Group 7: Communications & Assets

#### Module 14: Helpdesk

- `GET /helpdesk/tickets` - List tickets.
- `GET /helpdesk/tickets/{id}` - Fetch ticket status.
- `POST /helpdesk/tickets` - File a support ticket.
- `PUT /helpdesk/tickets/{id}` - Replace ticket details.
- `PATCH /helpdesk/tickets/{id}` - Update status (e.g. resolve).
- `DELETE /helpdesk/tickets/{id}` - Soft-delete ticket.
- `GET /helpdesk/tickets/search` - Search tickets database.
- `PATCH /helpdesk/tickets/bulk-update` - Bulk assign or close tickets.
- `DELETE /helpdesk/tickets/bulk-delete` - Clear selected tickets.
- `POST /helpdesk/tickets/import` - Import tickets.
- `GET /helpdesk/tickets/export` - Export tickets reports.
- `POST /helpdesk/tickets/{id}/messages` - Append message comment to ticket.

#### Module 15: Chat

- `GET /chat/rooms` - Fetch user's chat channels.
- `GET /chat/rooms/{id}` - Retrieve channel details.
- `POST /chat/rooms` - Create channel.
- `PUT /chat/rooms/{id}` - Replace room parameter details.
- `PATCH /chat/rooms/{id}` - Edit details (e.g., room name).
- `DELETE /chat/rooms/{id}` - Close/delete room.
- `GET /chat/rooms/search` - Search rooms list.
- `PATCH /chat/rooms/bulk-update` - Bulk archive chat rooms.
- `DELETE /chat/rooms/bulk-delete` - Delete selected rooms.
- `GET /chat/rooms/{id}/messages` - Retrieve message history.

#### Module 16: Knowledge Base

- `GET /kb/articles` - List articles.
- `GET /kb/articles/{id}` - Retrieve article body.
- `POST /kb/articles` - Publish article.
- `PUT /kb/articles/{id}` - Replace article details.
- `PATCH /kb/articles/{id}` - Edit article status.
- `DELETE /kb/articles/{id}` - Delete article.
- `GET /kb/search` - Search articles database.
- `PATCH /kb/articles/bulk-update` - Bulk transition draft statuses.
- `DELETE /kb/articles/bulk-delete` - Clear selected articles.
- `POST /kb/articles/import` - Import articles.
- `GET /kb/articles/export` - Export articles to CSV.

#### Module 17: Templates

- `GET /templates` - List templates.
- `GET /templates/{id}` - Retrieve template details.
- `POST /templates` - Create template.
- `PUT /templates/{id}` - Replace template details.
- `PATCH /templates/{id}` - Edit template parameter variables.
- `DELETE /templates/{id}` - Delete template.
- `GET /templates/search` - Search templates database.
- `PATCH /templates/bulk-update` - Bulk assign tag values.
- `DELETE /templates/bulk-delete` - Clear selected templates.
- `POST /templates/import` - Import templates database.
- `GET /templates/export` - Export templates data.
- `POST /templates/{id}/merge` - Merge variables and export document.

---

### Group 8: Reports & Analytics

#### Module 18: Reports & Analytics

- `GET /reports/aging` - Fetch accounts receivable aging report.
- `GET /reports/realization` - Fetch hours utilization and realization reports.
- `POST /reports` - Cache analytical configurations.
- `PUT /reports/{id}` - Replace parameters.
- `PATCH /reports/{id}` - Edit name.
- `DELETE /reports/{id}` - Invalidate/delete analytical query.
- `GET /reports/search` - Search reports lists.
- `PATCH /reports/bulk-update` - Bulk tag reports configurations.
- `DELETE /reports/bulk-delete` - Clear selected reports configurations.
- `GET /reports/export` - Export data queries to PDF/CSV.
