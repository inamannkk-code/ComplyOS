'use client';

import React, { useState } from 'react';
import { DashboardGrid } from '../../components/dashboard/dashboard-grid';

export default function DashboardPage() {
  const [layout, setLayout] = useState<any[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'completed'>('all');

  const handleReload = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const renderSkeleton = () => (
    <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm animate-pulse space-y-4">
      <div className="flex justify-between items-center">
        <div className="h-4 w-28 bg-slate-200 rounded-md" />
        <div className="h-6 w-12 bg-slate-100 rounded-full" />
      </div>
      <div className="h-8 w-20 bg-slate-200 rounded-md" />
      <div className="h-3 w-full bg-slate-100 rounded-md" />
      <div className="h-3 w-2/3 bg-slate-100 rounded-md" />
    </div>
  );

  const renderEmptyState = (message: string) => (
    <div className="flex flex-col items-center justify-center py-12 px-4 bg-white border border-slate-200/85 rounded-2xl text-center">
      <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 text-2xl mb-4 select-none">
        📂
      </div>
      <h3 className="text-sm font-bold text-slate-900">No records found</h3>
      <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
        {message || 'Try adjusting your filters or search terms to locate specific filings logs.'}
      </p>
      <button
        onClick={() => setIsEmpty(false)}
        className="mt-4 px-3.5 py-1.5 bg-slate-950 text-white text-xs font-semibold rounded-lg hover:bg-slate-900 active:scale-95 transition-all"
      >
        Clear Filters
      </button>
    </div>
  );

  const renderWidget = (id: string) => {
    if (isLoading) {
      return renderSkeleton();
    }

    switch (id) {
      case 'kpi_summary':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 w-full">
            {/* Active Clients */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Active Corporate Clients
                </span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  +12%
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">148</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Multi-tenant accounts securely isolated
                </p>
              </div>
            </div>

            {/* Pending Filings */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Pending Filings
                </span>
                <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  23 Alert
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">08</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  GSTR-1 and GSTR-3B filings next 24h
                </p>
              </div>
            </div>

            {/* Monthly Invoiced Collections */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Monthly Billing
                </span>
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  88% Target
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">₹24.5L</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Retainer and transactional collections
                </p>
              </div>
            </div>

            {/* Automation SLA Success Rate */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Automation SLA
                </span>
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Optimal
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">99.8%</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Webhook task pipelines performance
                </p>
              </div>
            </div>
          </div>
        );

      case 'compliance_deadlines':
        return (
          <div className="bg-white border border-slate-200/85 p-6 rounded-2xl shadow-sm text-left h-full flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Filing Compliance Deadlines</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                  Upcoming
                </span>
              </h3>
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold text-slate-700">GSTR-1 Q2 Return</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    Jul 11 (Completed)
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    <span className="text-xs font-bold text-slate-800">GSTR-3B Monthly Return</span>
                  </div>
                  <span className="text-[10px] text-amber-600 font-bold">
                    Jul 20 (Action Needed)
                  </span>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xs w-2 h-2 rounded-full bg-slate-300" />
                    <span className="text-xs font-semibold text-slate-600">
                      TDS Payment Challan
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold">Jul 30 (Pending)</span>
                </div>
              </div>
            </div>
            <button className="w-full text-center text-xs font-semibold text-blue-600 hover:text-blue-700 mt-4 border-t border-slate-100 pt-3 hover:underline">
              View filing calendar &rarr;
            </button>
          </div>
        );

      case 'recent_activity':
        return (
          <div className="bg-white border border-slate-200/85 p-6 rounded-2xl shadow-sm text-left h-full flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-4">Activity Timeline</h3>
              {isEmpty ? (
                renderEmptyState('No activities logged in the specified period.')
              ) : (
                <div className="relative border-l border-slate-100 pl-4 ml-2 space-y-4">
                  <div className="relative">
                    <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                    <span className="text-[10px] text-slate-400 font-semibold">10 mins ago</span>
                    <p className="text-xs font-bold text-slate-800 mt-0.5">GSTR-3B Auto-drafted</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Automated workflow successfully fetched JSON logs.
                    </p>
                  </div>
                  <div className="relative">
                    <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-300 ring-4 ring-white" />
                    <span className="text-[10px] text-slate-400 font-semibold">1 hour ago</span>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5">
                      Prisma DB Migration
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Firm database schema updated to v1.0.4.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <button className="w-full text-center text-xs font-semibold text-blue-600 hover:text-blue-700 mt-4 border-t border-slate-100 pt-3 hover:underline">
              View audit log records &rarr;
            </button>
          </div>
        );

      case 'pending_tasks':
        return (
          <div className="bg-white border border-slate-200/85 p-6 rounded-2xl shadow-sm text-left h-full flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Interactive Analytics & Filings
                </h3>
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded ${
                      activeTab === 'all'
                        ? 'bg-white text-slate-800 shadow-xs'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setActiveTab('pending')}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded ${
                      activeTab === 'pending'
                        ? 'bg-white text-slate-800 shadow-xs'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Pending
                  </button>
                </div>
              </div>

              <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 mb-4 flex items-center justify-center">
                <svg className="w-full h-32" viewBox="0 0 400 120">
                  <path
                    d="M 10 100 Q 80 40, 150 70 T 290 20 T 390 50"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="150" cy="70" r="5" fill="#2563eb" className="animate-ping" />
                  <circle cx="150" cy="70" r="4.5" fill="#2563eb" />
                  <line
                    x1="10"
                    y1="110"
                    x2="390"
                    y2="110"
                    stroke="#cbd5e1"
                    strokeWidth="1"
                    strokeDasharray="4"
                  />
                  <text x="10" y="118" fill="#94a3b8" fontSize="8px" fontWeight="bold">
                    JAN
                  </text>
                  <text x="140" y="118" fill="#94a3b8" fontSize="8px" fontWeight="bold">
                    MAR
                  </text>
                  <text x="280" y="118" fill="#94a3b8" fontSize="8px" fontWeight="bold">
                    MAY
                  </text>
                  <text x="370" y="118" fill="#94a3b8" fontSize="8px" fontWeight="bold">
                    JUL
                  </text>
                </svg>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                      <th className="py-2">Client Name</th>
                      <th className="py-2">Filing Return</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-2.5 font-bold text-slate-800">Acme CA Firm</td>
                      <td className="py-2.5 text-slate-500 font-medium">GST GSTR-1</td>
                      <td className="py-2.5 text-right font-bold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded-md inline-block mt-1">
                        Success
                      </td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-2.5 font-bold text-slate-800">Delta Corp</td>
                      <td className="py-2.5 text-slate-500 font-medium">Income Tax (ITR)</td>
                      <td className="py-2.5 text-right font-bold text-amber-600 bg-amber-50/50 px-2 py-0.5 rounded-md inline-block mt-1">
                        In Review
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl text-slate-700 text-xs">
            Widget: {id}
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Compliance Console</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time status updates and filings progress across your clients.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleReload}
            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 active:scale-95 transition-all text-xs font-semibold text-slate-700 rounded-lg shadow-sm"
          >
            Reload Metrics
          </button>
          <button
            onClick={() => setIsEmpty(!isEmpty)}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-900 active:scale-95 transition-all text-xs font-semibold text-white rounded-lg shadow-sm"
          >
            {isEmpty ? 'Restore Activity' : 'Mock Empty State'}
          </button>
        </div>
      </div>

      <DashboardGrid
        userRole="Super Admin"
        initialLayout={layout}
        onSaveLayout={(newLayout) => setLayout(newLayout)}
        renderWidget={renderWidget}
      />
    </div>
  );
}
