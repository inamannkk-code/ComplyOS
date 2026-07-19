export interface WidgetDefinition {
  id: string;
  title: string;
  defaultW: number; // grid columns out of 12
  defaultH: number; // height grid units
  minW: number;
  minH: number;
  allowedRoles: string[];
  description: string;
}

export const WIDGETS_REGISTRY: Record<string, WidgetDefinition> = {
  kpi_summary: {
    id: 'kpi_summary',
    title: 'KPI Cards Summary',
    defaultW: 12,
    defaultH: 2,
    minW: 6,
    minH: 2,
    allowedRoles: ['*'],
    description: 'Overview of open jobs, tasks progress, and notices summary.',
  },
  recent_activity: {
    id: 'recent_activity',
    title: 'Recent Activity Feed',
    defaultW: 4,
    defaultH: 4,
    minW: 3,
    minH: 3,
    allowedRoles: ['Super Admin', 'Partner', 'Director', 'Manager', 'Team Lead'],
    description: 'Real-time audit log of security events and master updates.',
  },
  pending_tasks: {
    id: 'pending_tasks',
    title: 'Your Pending Tasks',
    defaultW: 8,
    defaultH: 4,
    minW: 4,
    minH: 3,
    allowedRoles: ['*'],
    description: 'Actionable checklist of tasks assigned directly to the current user.',
  },
  compliance_deadlines: {
    id: 'compliance_deadlines',
    title: 'Filing Compliance Deadlines',
    defaultW: 6,
    defaultH: 4,
    minW: 4,
    minH: 3,
    allowedRoles: ['Super Admin', 'Partner', 'CA', 'Article Assistant'],
    description: 'GST/ITR compliance calendar filing timelines.',
  },
  revenue_summary: {
    id: 'revenue_summary',
    title: 'Firm Revenue Summary',
    defaultW: 6,
    defaultH: 4,
    minW: 4,
    minH: 4,
    allowedRoles: ['Super Admin', 'Partner', 'Accounts'],
    description: 'Analytical chart summarizing invoices status, collections, and billings.',
  },
  team_workload: {
    id: 'team_workload',
    title: 'Team Workload Balance',
    defaultW: 6,
    defaultH: 4,
    minW: 4,
    minH: 3,
    allowedRoles: ['Super Admin', 'Partner', 'Director', 'Manager', 'Team Lead'],
    description: 'Chart displaying job distributions across CA firms teams.',
  },
  quick_actions: {
    id: 'quick_actions',
    title: 'Quick Actions Shortcuts',
    defaultW: 12,
    defaultH: 1,
    minW: 6,
    minH: 1,
    allowedRoles: ['*'],
    description: 'One-click shortcuts to spawn modals (e.g. Add Client, Upload Document).',
  },
};
