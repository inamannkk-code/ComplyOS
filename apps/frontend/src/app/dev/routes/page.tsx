'use client';

import React from 'react';
import Link from 'next/link';

import Image from 'next/image';
import { BRANDING } from '../../../config/branding';

export default function DevRoutesPage() {
  const routesList = [
    {
      category: 'Practice Management Workspace',
      description:
        'Core dashboard portals for client CRM, scheduling, and job task automation logs',
      routes: [
        { path: '/dashboard', name: 'Console Home', icon: '🏠', badge: 'Active' },
        { path: '/dashboard/clients', name: 'Client CRM Directory', icon: '💼', badge: 'Active' },
        { path: '/dashboard/tasks', name: 'Operations Tasks Desk', icon: '⚡', badge: 'Active' },
        {
          path: '/dashboard/jobs',
          name: 'Workflows & Automation',
          icon: '🔄',
          badge: 'Active',
        },
        { path: '/dashboard/billing', name: 'Billing Service Ledger', icon: '🧾', badge: 'Active' },
      ],
    },
    {
      category: 'Compliance & Tax Trackers',
      description: 'Pipelines logs tracking corporate, TDS, and GST returns',
      routes: [
        {
          path: '/dashboard/compliance',
          name: 'Compliance Logs Tracker',
          icon: '📋',
          badge: 'Active',
        },
        {
          path: '/dashboard/calendar',
          name: 'Calendar deadlines Agenda',
          icon: '📅',
          badge: 'Active',
        },
      ],
    },
    {
      category: 'Data & Communications Vault',
      description: 'Document vault upload repositories and client communication channels',
      routes: [
        { path: '/dashboard/dms', name: 'DMS Document Vault', icon: '📁', badge: 'Active' },
        {
          path: '/dashboard/communication',
          name: 'Communication Dispatcher Hub',
          icon: '✉️',
          badge: 'Active',
        },
        { path: '/dashboard/reports', name: 'BI Executive Reports', icon: '📊', badge: 'Active' },
        {
          path: '/dashboard/settings',
          name: 'Firm Settings & Access Configuration',
          icon: '⚙️',
          badge: 'Active',
        },
      ],
    },
    {
      category: 'Authentication & Account Flows',
      description: 'Login portals and secure 2FA challenges',
      routes: [
        { path: '/auth/login', name: 'User Login Screen', icon: '🔑', badge: 'Auth' },
        {
          path: '/auth/forgot-password',
          name: 'Forgot Password Reset Link Request',
          icon: '❓',
          badge: 'Auth',
        },
        {
          path: '/auth/reset-password',
          name: 'Reset Password Input Challenge',
          icon: '🔒',
          badge: 'Auth',
        },
        { path: '/auth/otp', name: 'One-Time Password Input', icon: '🛡️', badge: 'Auth' },
        { path: '/auth/2fa', name: 'Two-Factor Validation Check', icon: '📲', badge: 'Auth' },
      ],
    },
    {
      category: 'Marketing & Legal Pages',
      description: 'Landing interfaces, service agreements, and corporate policies',
      routes: [
        { path: '/', name: 'Marketing Landing Page', icon: '🌐', badge: 'Public' },
        { path: '/about', name: 'About ComplyOS Platform', icon: 'ℹ️', badge: 'Public' },
        { path: '/legal', name: 'Legal Agreements Summary', icon: '⚖️', badge: 'Public' },
        { path: '/license', name: 'License Rights Terms', icon: '📄', badge: 'Public' },
        { path: '/privacy', name: 'Privacy Security Rules', icon: '🛡️', badge: 'Public' },
        { path: '/terms', name: 'Terms of Use Rules', icon: '📝', badge: 'Public' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-left p-6 sm:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="bg-white border border-slate-200/80 p-8 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 shadow-sm bg-white flex items-center justify-center">
              <Image
                src={BRANDING.theme.logoUrl}
                alt={BRANDING.appName}
                width={48}
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{BRANDING.appName}</h1>
                <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Documentation & Route Matrix
                </span>
              </div>
              <p className="text-xs font-semibold text-blue-600 mt-0.5">{BRANDING.tagline}</p>
              <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                {BRANDING.company.attribution}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="w-fit bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            ← Back to Console
          </Link>
        </div>

        {/* Sitemap Table Summary */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Sitemap Route Matrix
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 font-bold text-slate-700">
                <tr>
                  <th className="px-5 py-3 text-left">Route Path</th>
                  <th className="px-5 py-3 text-left">Page Name</th>
                  <th className="px-5 py-3 text-left">Layout Container</th>
                  <th className="px-5 py-3 text-left">Auth Required</th>
                  <th className="px-5 py-3 text-left">Access Roles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {routesList.flatMap((group) =>
                  group.routes.map((route) => (
                    <tr key={route.path} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-3 font-mono text-indigo-600 font-semibold">
                        <Link href={route.path}>{route.path}</Link>
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-800">{route.name}</td>
                      <td className="px-5 py-3">
                        {route.path.startsWith('/dashboard') ? (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                            AppShell Layout
                          </span>
                        ) : (
                          <span className="text-[10px] bg-slate-50 text-slate-400 px-2 py-0.5 rounded-full font-medium">
                            Root Layout
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {route.badge === 'Active' ? (
                          <span className="font-semibold text-emerald-600">Yes (Tenant Setup)</span>
                        ) : route.badge === 'Auth' ? (
                          <span className="font-semibold text-amber-600 font-medium">
                            No (Login Flow)
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-400">No</span>
                        )}
                      </td>
                      <td className="px-5 py-3 font-semibold text-slate-700">
                        {route.path.startsWith('/dashboard')
                          ? 'Admin, Partner, Trainee'
                          : 'Anonymous'}
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Categorized Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {routesList.map((group, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow text-left"
            >
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                {group.category}
              </h3>
              <p className="text-[10px] text-slate-400 mb-4">{group.description}</p>
              <div className="space-y-2">
                {group.routes.map((route) => (
                  <Link
                    key={route.path}
                    href={route.path}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50/50 transition-all text-xs font-semibold text-slate-800"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base shrink-0">{route.icon}</span>
                      <span>{route.name}</span>
                    </div>
                    <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-md font-bold">
                      {route.path}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
