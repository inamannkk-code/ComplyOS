'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function SuperAdminDashboard() {
  const [telemetry, setTelemetry] = useState<any | null>(null);
  const [tenants, setTenants] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [tel, tenantList, logs] = await Promise.all([
        secureFetch('/super-admin/telemetry'),
        secureFetch('/super-admin/tenants'),
        secureFetch('/super-admin/audit-logs'),
      ]);
      setTelemetry(tel);
      setTenants(Array.isArray(tenantList) ? tenantList : []);
      setAuditLogs(Array.isArray(logs) ? logs : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch platform configuration settings or telemetry metrics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleTenant = async (id: string, currentStatus: string) => {
    setError('');
    setSuccess('');
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await secureFetch(`/super-admin/tenants/${id}/toggle-flag`, {
        method: 'POST',
        body: JSON.stringify({ status: newStatus }),
      });
      setSuccess(`Tenant account status updated successfully to: ${newStatus}`);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to toggle tenant access status');
    }
  };

  return (
    <div className="space-y-6 text-left min-h-screen p-8 bg-slate-50/50 pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="text-xs text-indigo-600 font-bold uppercase tracking-wider mb-1">
          Super Admin Console
        </div>
        <h2 className="text-2xl font-bold text-slate-900">ComplyOS Telemetry & Health Desk</h2>
        <p className="text-sm text-slate-500">
          Monitor multi-tenant platform load, manage license flags, and inspect global write audit
          trails.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-400">
          Running platform telemetry aggregator diagnostics...
        </div>
      ) : (
        <>
          {/* Telemetry Widgets */}
          {telemetry && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <Card className="p-5 border border-slate-200 bg-white">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Total Tenants
                </span>
                <span className="text-2xl font-bold text-slate-900 font-mono">
                  {telemetry.metrics.totalTenants}
                </span>
                <span className="block text-[9px] text-slate-400 mt-1">Active subscriptions</span>
              </Card>
              <Card className="p-5 border border-slate-200 bg-white">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Platform MRR Forecast
                </span>
                <span className="text-2xl font-bold text-indigo-600 font-mono">
                  ₹{telemetry.metrics.activeMrrEstimate?.toLocaleString()}
                </span>
                <span className="block text-[9px] text-slate-400 mt-1">
                  ₹15k flat monthly estimate
                </span>
              </Card>
              <Card className="p-5 border border-slate-200 bg-white">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  System Memory Load
                </span>
                <span className="text-2xl font-bold text-emerald-600 font-mono">
                  {telemetry.system.heapUsedMb} MB
                </span>
                <span className="block text-[9px] text-slate-400 mt-1">
                  Heap Total: {telemetry.system.heapTotalMb} MB
                </span>
              </Card>
              <Card className="p-5 border border-slate-200 bg-white">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Filing Events Complete
                </span>
                <span className="text-2xl font-bold text-amber-600 font-mono">
                  {telemetry.metrics.totalCompliancesFiled}
                </span>
                <span className="block text-[9px] text-slate-400 mt-1">
                  Aggregated filed returns
                </span>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Tenant Accounts and suspensions */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="overflow-hidden border border-slate-200 bg-white">
                <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Tenant Accounts list
                  </h3>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                    {tenants.length} Tenants
                  </span>
                </div>
                <Table
                  headers={['Tenant Name', 'Subdomain', 'Filing License status', 'Control Action']}
                  rows={tenants.map((tenant) => [
                    <span
                      key={tenant.id}
                      className="font-bold text-slate-800 text-xs text-left block"
                    >
                      {tenant.name}
                    </span>,
                    <span
                      key={tenant.id}
                      className="font-mono text-slate-500 text-xs text-left block"
                    >
                      {tenant.subdomain}.complyos.com
                    </span>,
                    <Badge
                      key={tenant.id}
                      variant={tenant.status === 'ACTIVE' ? 'success' : 'neutral'}
                    >
                      {tenant.status}
                    </Badge>,
                    <Button
                      key={tenant.id}
                      onClick={() => handleToggleTenant(tenant.id, tenant.status)}
                      variant={tenant.status === 'ACTIVE' ? 'secondary' : 'primary'}
                      className="px-2 py-1 text-[10px]"
                    >
                      {tenant.status === 'ACTIVE' ? 'Suspend License' : 'Activate License'}
                    </Button>,
                  ])}
                />
              </Card>
            </div>

            {/* Right Column: Platform Audit Logs Streams */}
            <div className="lg:col-span-1">
              <Card className="overflow-hidden border border-slate-200 bg-white">
                <div className="p-5 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-left">
                    Platform Audit logs
                  </h3>
                  <p className="text-[9px] text-slate-400 text-left mt-0.5 leading-relaxed">
                    Append-only ledger stream detailing transactional writes metadata.
                  </p>
                </div>
                <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 p-4 space-y-3">
                  {auditLogs.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-8">
                      No activity audits captured yet.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="text-left text-[11px] pt-3 pb-1 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-mono bg-indigo-50 border border-indigo-100/50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                            {log.action}
                          </span>
                          <span className="text-[9px] text-slate-400 font-medium">
                            {new Date(log.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="font-semibold text-slate-700 block truncate">
                          {log.resource}
                        </p>
                        {log.user && (
                          <p className="text-[9px] text-slate-400 block font-medium">
                            By: {log.user.firstName} {log.user.lastName} ({log.user.email})
                          </p>
                        )}
                        {log.payloadSnapshot && (
                          <pre className="bg-slate-50 border border-slate-100 rounded p-1.5 font-mono text-[9px] text-slate-500 overflow-x-auto max-w-full">
                            {JSON.stringify(log.payloadSnapshot)}
                          </pre>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
