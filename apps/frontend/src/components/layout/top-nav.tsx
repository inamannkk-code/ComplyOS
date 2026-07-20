'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface TopNavProps {
  onMenuClick: () => void;
}

export default function TopNav({ onMenuClick }: TopNavProps) {
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifications = [
    { id: 1, text: 'GSTR-3B filings generated for Q2', time: '10m ago', unread: true },
    { id: 2, text: 'Prisma DB migration finished successfully', time: '1h ago', unread: false },
    { id: 3, text: 'Audit trail validation completed', time: '4h ago', unread: false },
  ];

  return (
    <header className="h-16 border-b border-slate-200 bg-white sticky top-0 z-30 flex items-center justify-between px-6">
      {/* Left side: Hamburger (mobile) + Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
        >
          ☰
        </button>

        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 select-none">
          <span>Firm Workspace</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800">Compliance Console</span>
        </nav>
      </div>

      {/* Middle: Search Bar (Notion/Linear style) */}
      <div className="hidden md:flex items-center w-80 max-w-sm">
        <div className="relative w-full">
          <input
            type="text"
            className="w-full bg-slate-55 border border-slate-200/80 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-300 focus:bg-white transition-colors"
            placeholder="Search docs, logs, tasks...  /"
          />
          <span className="absolute left-3 top-2 text-slate-400 text-xs">🔍</span>
          <span className="absolute right-2.5 top-1.5 bg-slate-200/50 border border-slate-200/80 text-[10px] text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">
            ⌘K
          </span>
        </div>
      </div>

      {/* Right side: Notifications + User profile */}
      <div className="flex items-center gap-3">
        {/* Notifications Icon with unread badge */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors relative"
          >
            🔔
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Notifications</span>
                <span className="text-[10px] text-blue-600 font-semibold cursor-pointer hover:underline">
                  Mark all as read
                </span>
              </div>
              <div className="divide-y divide-slate-50 max-h-60 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 hover:bg-slate-50/50 cursor-pointer flex gap-3 text-left"
                  >
                    <span className="text-sm mt-0.5">⚡</span>
                    <div className="flex-grow">
                      <p
                        className={`text-xs ${n.unread ? 'font-bold text-slate-900' : 'text-slate-600'}`}
                      >
                        {n.text}
                      </p>
                      <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">
                        {n.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center border border-slate-200 shadow-sm hover:opacity-90 transition-opacity"
          >
            JD
          </button>

          {/* User Menu Dropdown Panel */}
          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="px-4 py-2.5 border-b border-slate-100 text-left">
                <p className="text-xs font-bold text-slate-800">John Doe</p>
                <p className="text-[10px] text-slate-500 font-semibold">john.doe@craact.com</p>
              </div>
              <div className="py-1">
                <button
                  onClick={() => router.push('/')}
                  className="w-full text-left px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 font-semibold"
                >
                  Firm Dashboard
                </button>
                <button className="w-full text-left px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 font-semibold">
                  Billing Accounts
                </button>
                <button
                  onClick={() => router.push('/auth/login')}
                  className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-semibold border-t border-slate-100"
                >
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
