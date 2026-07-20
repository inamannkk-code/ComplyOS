'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import InteractiveLogo from '../interactive-logo';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const pathname = usePathname();

  const menuGroups = [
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
                    Craact CA Firm
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium mt-0.5">
                    Primary Tenant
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
              JD
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 leading-none">John Doe</span>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5">
                Partner Administrator
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
