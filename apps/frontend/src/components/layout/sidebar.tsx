'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import InteractiveLogo from '../interactive-logo';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

import { useState, useEffect } from 'react';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const getMenuForRole = (role: string | null) => {
  switch (role) {
    case 'Super Admin':
      return [
        {
          title: 'System Administration',
          items: [
            { name: 'Tenant Management', path: '/super-admin/dashboard?tab=tenants', icon: '🏢' },
            { name: 'Subscriptions', path: '/super-admin/dashboard?tab=subs', icon: '💳' },
            { name: 'Licenses', path: '/super-admin/dashboard?tab=licenses', icon: '🔑' },
            { name: 'Organizations', path: '/super-admin/dashboard?tab=orgs', icon: '🏛️' },
          ],
        },
        {
          title: 'Telemetry & Logs',
          items: [
            { name: 'System Health', path: '/super-admin/dashboard?tab=health', icon: '💚' },
            { name: 'Audit Logs', path: '/super-admin/dashboard?tab=audit', icon: '📝' },
            { name: 'Support', path: '/super-admin/dashboard?tab=support', icon: '💬' },
            { name: 'Settings', path: '/super-admin/dashboard?tab=settings', icon: '⚙️' },
          ],
        },
      ];

    case 'Firm Admin':
      return [
        {
          title: 'Practice Management',
          items: [
            { name: 'Dashboard', path: '/admin/dashboard', icon: '🏠' },
            { name: 'Clients', path: '/admin/dashboard?tab=clients', icon: '💼' },
            { name: 'Employees', path: '/admin/dashboard?tab=employees', icon: '👥' },
          ],
        },
        {
          title: 'Operations',
          items: [
            { name: 'Compliance', path: '/admin/dashboard?tab=compliance', icon: '📋' },
            { name: 'Filing Workflows', path: '/dashboard/workflows', icon: '🔄' },
            { name: 'Tasks', path: '/admin/dashboard?tab=tasks', icon: '⚡' },
            { name: 'Documents', path: '/admin/dashboard?tab=documents', icon: '📁' },
            { name: 'Reports', path: '/admin/dashboard?tab=reports', icon: '📊' },
          ],
        },
        {
          title: 'Firm Controls',
          items: [
            { name: 'HR', path: '/admin/dashboard?tab=hr', icon: '👥' },
            { name: 'Finance', path: '/admin/dashboard?tab=finance', icon: '🧾' },
            { name: 'Settings', path: '/admin/dashboard?tab=settings', icon: '⚙️' },
          ],
        },
      ];

    case 'Partner':
      return [
        {
          title: 'Partner Panel',
          items: [
            { name: 'Dashboard', path: '/partner/dashboard', icon: '🏠' },
            { name: 'Clients', path: '/partner/dashboard?tab=clients', icon: '💼' },
            { name: 'Approvals', path: '/partner/dashboard?tab=approvals', icon: '✅' },
          ],
        },
        {
          title: 'Information',
          items: [
            { name: 'Compliance', path: '/partner/dashboard?tab=compliance', icon: '📋' },
            { name: 'Filing Workflows', path: '/dashboard/workflows', icon: '🔄' },
            { name: 'Documents', path: '/partner/dashboard?tab=documents', icon: '📁' },
            { name: 'Reports', path: '/partner/dashboard?tab=reports', icon: '📊' },
          ],
        },
      ];

    case 'Manager':
      return [
        {
          title: 'Management Portals',
          items: [
            { name: 'Dashboard', path: '/manager/dashboard', icon: '🏠' },
            { name: 'My Team', path: '/manager/dashboard?tab=team', icon: '👥' },
            { name: 'Filing Workflows', path: '/dashboard/workflows', icon: '🔄' },
            { name: 'Tasks', path: '/manager/dashboard?tab=tasks', icon: '⚡' },
          ],
        },
        {
          title: 'Performance & Reviews',
          items: [
            { name: 'Reviews', path: '/manager/dashboard?tab=reviews', icon: '📝' },
            { name: 'Performance', path: '/manager/dashboard?tab=performance', icon: '📊' },
          ],
        },
      ];

    case 'Staff':
      return [
        {
          title: 'Staff Portal',
          items: [
            { name: 'Dashboard', path: '/staff/dashboard', icon: '🏠' },
            { name: 'My Tasks', path: '/staff/dashboard?tab=tasks', icon: '⚡' },
            { name: 'Filing Workflows', path: '/dashboard/workflows', icon: '🔄' },
            { name: 'My Clients', path: '/staff/dashboard?tab=clients', icon: '💼' },
          ],
        },
        {
          title: 'Timesheets & Files',
          items: [
            { name: 'Attendance', path: '/staff/dashboard?tab=attendance', icon: '📅' },
            { name: 'Leave', path: '/staff/dashboard?tab=leave', icon: '🚪' },
            { name: 'Documents', path: '/staff/dashboard?tab=documents', icon: '📁' },
          ],
        },
      ];

    case 'HR':
      return [
        {
          title: 'Human Resources',
          items: [
            { name: 'Dashboard', path: '/hr/dashboard', icon: '🏠' },
            { name: 'Employees', path: '/hr/dashboard?tab=employees', icon: '👥' },
          ],
        },
        {
          title: 'Tracking & Payouts',
          items: [
            { name: 'Attendance', path: '/hr/dashboard?tab=attendance', icon: '📅' },
            { name: 'Leave', path: '/hr/dashboard?tab=leave', icon: '🚪' },
            { name: 'Recruitment', path: '/hr/dashboard?tab=recruitment', icon: '🤝' },
            { name: 'Payroll', path: '/hr/dashboard?tab=payroll', icon: '🧾' },
          ],
        },
      ];

    case 'Accounts':
      return [
        {
          title: 'Finance & Ledger',
          items: [
            { name: 'Dashboard', path: '/accounts/dashboard', icon: '🏠' },
            { name: 'Expenses', path: '/accounts/dashboard?tab=expenses', icon: '💸' },
            { name: 'Invoices', path: '/accounts/dashboard?tab=invoices', icon: '🧾' },
            { name: 'Payments', path: '/accounts/dashboard?tab=payments', icon: '💳' },
            { name: 'Payroll', path: '/accounts/dashboard?tab=payroll', icon: '📊' },
          ],
        },
      ];

    case 'Client':
      return [
        {
          title: 'Client Console',
          items: [
            { name: 'Dashboard', path: '/client/dashboard', icon: '🏠' },
            { name: 'My Compliance', path: '/client/dashboard?tab=compliance', icon: '📋' },
            { name: 'Documents', path: '/client/dashboard?tab=documents', icon: '📁' },
          ],
        },
        {
          title: 'Receipts & Help',
          items: [
            { name: 'Invoices', path: '/client/dashboard?tab=invoices', icon: '🧾' },
            { name: 'Payments', path: '/client/dashboard?tab=payments', icon: '💳' },
            { name: 'Support', path: '/client/dashboard?tab=support', icon: '💬' },
          ],
        },
      ];

    default:
      // Practice Management fallback for legacy routes
      return [
        {
          title: 'Practice Management',
          items: [
            { name: 'Console Home', path: '/dashboard', icon: '🏠' },
            { name: 'Jobs Queue', path: '/dashboard/jobs', icon: '⚡' },
            { name: 'Billing Ledger', path: '/dashboard/billing', icon: '🧾' },
          ],
        },
        {
          title: 'Compliance & Tax',
          items: [
            { name: 'Compliance Logs', path: '/dashboard/compliance', icon: '📋' },
            { name: 'Calendar Agenda', path: '/dashboard/calendar', icon: '📅' },
          ],
        },
        {
          title: 'Data & Communication',
          items: [
            { name: 'Document Vault', path: '/dashboard/dms', icon: '📁' },
            { name: 'Communication Hub', path: '/dashboard/communication', icon: '✉️' },
            { name: 'Reporting Hub', path: '/dashboard/reports', icon: '📊' },
            { name: 'Firm Settings', path: '/dashboard/settings', icon: '⚙️' },
          ],
        },
      ];
  }
};

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();
  const [role, setRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setRole(localStorage.getItem('user-role'));
      setUserName(localStorage.getItem('user-name') || 'John Doe');
    }
  }, []);

  const menuGroups = getMenuForRole(role);

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm lg:hidden transition-all duration-300"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col flex-grow h-0">
          {/* Header Branding */}
          <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between shrink-0">
            <InteractiveLogo />
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-slate-500 hover:text-slate-700 font-semibold"
            >
              ✕
            </button>
          </div>

          {/* Org Selector */}
          <div className="p-4 border-b border-slate-55 shrink-0">
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 px-3.5 py-2 rounded-lg cursor-pointer hover:bg-slate-100/60 transition-colors">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                  C
                </span>
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-slate-800 leading-none">
                    {role === 'Super Admin' ? 'Platform Management' : 'ABC & Co. CAs'}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium mt-0.5">
                    {role || 'System'} Tenant
                  </span>
                </div>
              </div>
              <span className="text-slate-400 text-xs">▼</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-5 flex-grow overflow-y-auto">
            {menuGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <span className="block px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 text-left">
                  {group.title}
                </span>
                {group.items.map((item) => {
                  const isActive = pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      href={item.path}
                      className={`flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                        isActive
                          ? 'bg-slate-100 text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-base">{item.icon}</span>
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* User Workspace Info */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
              {userName
                ?.split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase() || 'U'}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 leading-none">{userName}</span>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5">
                {role || 'System Account'}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
