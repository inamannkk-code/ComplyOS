'use client';

import React, { useState, useEffect } from 'react';
import { DashboardGrid } from '../../components/dashboard/dashboard-grid';
import { secureFetch } from '../../config/api';
import { Alert } from '../../components/ui';

export default function DashboardPage() {
  const [layout, setLayout] = useState<any[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Real stats metrics
  const [stats, setStats] = useState({
    activeClients: 0,
    pendingFilings: 0,
    activeWorkflows: 0,
    customReports: 0,
  });

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError('');
    try {
      // 1. Fetch layout configuration
      let fetchedLayout = [];
      try {
        const layoutRes = await secureFetch('/dashboard/layout');
        fetchedLayout = layoutRes.layout || [];
      } catch (e) {
        console.warn('No custom dashboard layout found, using default layout: ', e);
        fetchedLayout = [
          'kpi_summary',
          'compliance_status',
          'filing_deadlines',
          'activity_timeline',
        ];
      }
      setLayout(fetchedLayout);

      // 2. Fetch real counts for KPIs
      const [clientsRes, tasksRes, complianceRes, workflows] = await Promise.all([
        secureFetch('/clients').catch(() => ({ data: [] })),
        secureFetch('/tasks').catch(() => ({ data: [] })),
        secureFetch('/compliance/calendar').catch(() => []),
        secureFetch('/workflows').catch(() => []),
      ]);

      const clientList = Array.isArray(clientsRes?.data)
        ? clientsRes.data
        : Array.isArray(clientsRes)
          ? clientsRes
          : [];
      const taskList = Array.isArray(tasksRes?.data)
        ? tasksRes.data
        : Array.isArray(tasksRes)
          ? tasksRes
          : [];

      setStats({
        activeClients:
          clientList.filter((c: any) => c.isActive !== false).length || clientList.length,
        pendingFilings: Array.isArray(complianceRes)
          ? complianceRes.filter((c: any) => c.status !== 'FILED').length
          : 0,
        activeWorkflows:
          taskList.filter((t: any) => t.status !== 'COMPLETED').length ||
          (Array.isArray(workflows) ? workflows.length : 0),
        customReports: taskList.filter((t: any) => t.status === 'COMPLETED').length,
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while loading dashboard metrics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleSaveLayout = async (newLayout: any[]) => {
    try {
      setLayout(newLayout);
      await secureFetch('/dashboard/layout', {
        method: 'POST',
        body: JSON.stringify({ layout: newLayout }),
      });
    } catch (err: any) {
      console.error(err);
      setError('Failed to save custom layout settings to backend');
    }
  };

  const handleReload = () => {
    fetchDashboardData();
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
                  Active Clients
                </span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Isolated
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">{stats.activeClients}</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Multi-tenant organizational entities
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
                  Action Required
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">{stats.pendingFilings}</h4>
                <p className="text-[10px] text-slate-400 mt-1">Active compliance dates tracked</p>
              </div>
            </div>

            {/* Active Workflows */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Active Pipelines
                </span>
                <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Running
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">{stats.activeWorkflows}</h4>
                <p className="text-[10px] text-slate-400 mt-1">GST and IT audit process maps</p>
              </div>
            </div>

            {/* Custom BI Reports */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  BI Queries
                </span>
                <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Templates
                </span>
              </div>
              <div className="mt-4 text-left">
                <h4 className="text-2xl font-bold text-slate-900">{stats.customReports}</h4>
                <p className="text-[10px] text-slate-400 mt-1">Saved executive summaries</p>
              </div>
            </div>
          </div>
        );

      case 'compliance_status':
        return (
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm h-full hover:shadow-md transition-shadow">
            <h3 className="text-sm font-bold text-slate-900 mb-4 text-left">
              Filing Pipelines Coverage
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>GST Returns (GSTR-1/3B)</span>
                  <span>88%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                    style={{ width: '88%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>Corporate Audits</span>
                  <span>64%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: '64%' }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1.5">
                  <span>TDS Quarterly Filings</span>
                  <span>95%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: '95%' }}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'filing_deadlines':
        return (
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm h-full hover:shadow-md transition-shadow">
            <h3 className="text-sm font-bold text-slate-900 mb-4 text-left">Upcoming Deadlines</h3>
            <div className="space-y-3.5 text-left">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                <div className="flex-grow">
                  <p className="text-xs font-bold text-slate-800">Q1 TDS statement (Form 26Q)</p>
                  <p className="text-[10px] text-slate-400 font-medium">Due: 31 July 2026</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />
                <div className="flex-grow">
                  <p className="text-xs font-bold text-slate-800">GSTR-1 Monthly Return</p>
                  <p className="text-[10px] text-slate-400 font-medium">Due: 11 Aug 2026</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <div className="flex-grow">
                  <p className="text-xs font-bold text-slate-800">GSTR-3B Consolidated Return</p>
                  <p className="text-[10px] text-slate-400 font-medium">Due: 20 Aug 2026</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'activity_timeline':
        return (
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm h-full hover:shadow-md transition-shadow">
            <h3 className="text-sm font-bold text-slate-900 mb-4 text-left">
              Filing Activities Logs
            </h3>
            <div className="space-y-4 text-left">
              <div className="relative pl-5 border-l border-slate-100 pb-2">
                <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-emerald-500" />
                <p className="text-xs font-bold text-slate-800">ITR-6 Completed Successfully</p>
                <p className="text-[10px] text-slate-400 font-medium">
                  Craact Tech Solutions LLP • 2h ago
                </p>
              </div>
              <div className="relative pl-5 border-l border-slate-100">
                <span className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-blue-500" />
                <p className="text-xs font-bold text-slate-800">GSTR-1 Reconciliation Started</p>
                <p className="text-[10px] text-slate-400 font-medium">Acme Corp India • 5h ago</p>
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
      {/* Title */}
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
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Renders when layout is fetched and populated */}
      {layout !== null && (
        <DashboardGrid
          key={JSON.stringify(layout) + JSON.stringify(stats)}
          userRole="Super Admin"
          initialLayout={layout}
          onSaveLayout={handleSaveLayout}
          renderWidget={renderWidget}
        />
      )}
    </div>
  );
}
