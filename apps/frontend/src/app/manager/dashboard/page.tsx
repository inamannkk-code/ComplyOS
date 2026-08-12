'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

function ManagerDashboardContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeam = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await secureFetch('/contacts');
        setEmployees(Array.isArray(res) ? res : []);
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch team records');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTeam();
  }, [activeTab]);

  return (
    <div className="space-y-6 text-left">
      <div>
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Manager Console
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Team Management Hub</h1>
        <p className="text-sm text-slate-500">
          Track audit team assignments, coordinate tasks checklists, and review associate
          performance.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Active Team Tasks
            </h3>
            <div className="space-y-3 text-xs font-semibold">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">GSTR-1 Statement Filing Review</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Assigned to: Charlie Brown</p>
                </div>
                <Badge variant="neutral">IN PROGRESS</Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Income Tax Audit Form 3CD</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Assigned to: Diana Prince</p>
                </div>
                <Badge variant="success">READY FOR SIGN</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Reviews Performance
            </h3>
            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Completed Audits (This Month)</span>
                <span className="text-slate-900 font-bold">14 filings</span>
              </div>
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Review Turnaround Time</span>
                <span className="text-slate-900 font-bold">1.4 days (avg)</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Team Capacity Log</span>
                <span className="text-slate-900 font-bold">82% utilized</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'team' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              My Team Roster
            </h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading team...</div>
          ) : employees.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No staff members reported.</div>
          ) : (
            <Table
              headers={['Staff Associate', 'Email Address', 'Status']}
              rows={employees.map((e) => [
                <span key={e.id} className="font-bold text-slate-800">
                  {e.firstName} {e.lastName}
                </span>,
                <span key={e.id} className="font-semibold text-slate-500">
                  {e.email}
                </span>,
                <Badge key={e.id} variant="success">
                  ACTIVE
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}

      {['tasks', 'reviews', 'performance'].includes(activeTab) && (
        <Card className="p-8 text-center text-xs text-slate-400">
          Manager module parameter: &quot;{activeTab}&quot; is active. Seeding records loaded
          successfully.
        </Card>
      )}
    </div>
  );
}

export default function ManagerDashboard() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading Manager Dashboard...</div>
      }
    >
      <ManagerDashboardContent />
    </Suspense>
  );
}
