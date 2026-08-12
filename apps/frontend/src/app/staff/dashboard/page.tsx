'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

function StaffDashboardContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClients = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await secureFetch('/clients');
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setClients(list);
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch assigned client profiles');
      } finally {
        setIsLoading(false);
      }
    };
    fetchClients();
  }, [activeTab]);

  return (
    <div className="space-y-6 text-left">
      <div>
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Staff Console
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Associate Workspace</h1>
        <p className="text-sm text-slate-500">
          Coordinate client filings, update task checklists, and manage timesheets/leaves.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              My Action Items
            </h3>
            <div className="space-y-3 text-xs font-semibold">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Upload Form 16 Tax Statement</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Due: Tomorrow</p>
                </div>
                <Badge variant="warning">URGENT</Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Prepare GSTR-3B Computation Excel</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Due: in 3 days</p>
                </div>
                <Badge variant="neutral">TO-DO</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Timesheet Log
            </h3>
            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Working Hours (This Week)</span>
                <span className="text-slate-900 font-bold">38.5 hours</span>
              </div>
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Assigned Projects</span>
                <span className="text-slate-900 font-bold">5 accounts</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Pending Approvals</span>
                <span className="text-amber-600 font-bold">2 signoffs pending</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'clients' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              My Clients Portfolio
            </h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading clients...</div>
          ) : clients.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No clients assigned to your desk.
            </div>
          ) : (
            <Table
              headers={['Client name', 'Subdomain', 'Status']}
              rows={clients.map((c) => [
                <Link
                  key={c.id}
                  href={`/dashboard/clients/${c.id}`}
                  className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
                >
                  {c.legalName || c.name}
                </Link>,
                <span key={c.id} className="font-mono text-slate-500">
                  {c.subdomain || 'N/A'}
                </span>,
                <Badge key={c.id} variant="success">
                  ACTIVE
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}
    </div>
  );
}

export default function StaffDashboard() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading Staff Dashboard...</div>
      }
    >
      <StaffDashboardContent />
    </Suspense>
  );
}
