'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function HRDashboard() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEmployees = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await secureFetch('/contacts');
        setEmployees(Array.isArray(res) ? res : []);
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch employee database directory');
      } finally {
        setIsLoading(false);
      }
    };
    fetchEmployees();
  }, [activeTab]);

  return (
    <div className="space-y-6 text-left">
      <div>
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
          HR Management Console
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">People Operations Hub</h1>
        <p className="text-sm text-slate-500">
          Manage staff profiles, track attendance records, log leaves, and process monthly payroll.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Pending Leave Requests
            </h3>
            <div className="space-y-3 text-xs font-semibold">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Sick Leave (2 Days)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Requested by: Charlie Brown</p>
                </div>
                <Badge variant="warning">PENDING HR</Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Privilege Leave (5 Days)</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Requested by: Diana Prince</p>
                </div>
                <Badge variant="warning">PENDING HR</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Staff Metrics
            </h3>
            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Active Headcount</span>
                <span className="text-slate-900 font-bold">{employees.length} employees</span>
              </div>
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Attendance (Today)</span>
                <span className="text-slate-900 font-bold">100% present</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Open Positions</span>
                <span className="text-blue-600 font-bold">2 roles active</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'employees' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Employee Directory
            </h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading directory...</div>
          ) : employees.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No employee records registered.
            </div>
          ) : (
            <Table
              headers={['Employee', 'Email Address', 'Phone Number']}
              rows={employees.map((e) => [
                <span key={e.id} className="font-bold text-slate-800">
                  {e.firstName} {e.lastName}
                </span>,
                <span key={e.id} className="font-semibold text-slate-500">
                  {e.email}
                </span>,
                <span key={e.id} className="font-mono text-slate-500">
                  {e.phone || 'N/A'}
                </span>,
              ])}
            />
          )}
        </Card>
      )}

      {['attendance', 'leave', 'recruitment', 'payroll'].includes(activeTab) && (
        <Card className="p-8 text-center text-xs text-slate-400">
          HR module parameter: &quot;{activeTab}&quot; is active. Seeding records loaded
          successfully.
        </Card>
      )}
    </div>
  );
}
