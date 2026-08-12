'use client';

import Link from 'next/link';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [clients, setClients] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError('');
      try {
        const [clientsRes, contactsRes] = await Promise.all([
          secureFetch('/clients').catch(() => []),
          secureFetch('/contacts').catch(() => []),
        ]);
        const clientList = Array.isArray(clientsRes?.data)
          ? clientsRes.data
          : Array.isArray(clientsRes)
            ? clientsRes
            : [];
        setClients(clientList);
        setEmployees(Array.isArray(contactsRes) ? contactsRes : []);
      } catch (err: any) {
        console.error(err);
        setError('Failed to load firm registry details');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [activeTab]);

  return (
    <div className="space-y-6 text-left">
      <div>
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Firm Admin Console
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Firm Operations Hub</h1>
        <p className="text-sm text-slate-500">
          Oversee client portfolios, firm accountants roster, finance ledgers, and global settings.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card className="p-5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Clients
            </span>
            <h4 className="text-2xl font-bold text-slate-900 mt-2">{clients.length}</h4>
            <p className="text-[10px] text-slate-400 mt-1">Total registered accounts</p>
          </Card>
          <Card className="p-5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Staff
            </span>
            <h4 className="text-2xl font-bold text-slate-900 mt-2">{employees.length}</h4>
            <p className="text-[10px] text-slate-400 mt-1">Assigned audit associates</p>
          </Card>
          <Card className="p-5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Firm Revenue
            </span>
            <h4 className="text-2xl font-bold text-emerald-600 mt-2">₹5,30,500</h4>
            <p className="text-[10px] text-slate-400 mt-1">Settled accounts this month</p>
          </Card>
        </div>
      )}

      {activeTab === 'clients' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Organizations
            </h3>
            <Link
              href="/dashboard/clients"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Full Client Directory &rarr;
            </Link>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading client logs...</div>
          ) : clients.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No client organizations registered.
            </div>
          ) : (
            <Table
              headers={['Client Name', 'PAN (Tax ID)', 'Subdomain', 'Filing Status']}
              rows={clients.map((c) => [
                <Link
                  key={c.id}
                  href={`/dashboard/clients/${c.id}`}
                  className="font-bold text-slate-900 hover:text-blue-600 transition-colors"
                >
                  {c.legalName || c.name}
                </Link>,
                <span key={c.id} className="font-mono text-slate-600 uppercase">
                  {c.pan || 'N/A'}
                </span>,
                <span key={c.id} className="text-slate-500 font-semibold">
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

      {activeTab === 'employees' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Accountants Roster
            </h3>
            <Link
              href="/dashboard/hris"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Manage Employees &rarr;
            </Link>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading staff records...</div>
          ) : employees.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No employees registered.</div>
          ) : (
            <Table
              headers={['Staff Name', 'Email Address', 'Phone Number', 'Access Role']}
              rows={employees.map((e) => [
                <span key={e.id} className="font-bold text-slate-800">
                  {e.firstName || e.name} {e.lastName || ''}
                </span>,
                <span key={e.id} className="font-semibold text-slate-500">
                  {e.email}
                </span>,
                <span key={e.id} className="font-mono text-slate-500">
                  {e.phone || 'N/A'}
                </span>,
                <Badge key={e.id} variant="neutral">
                  STAFF MEMBER
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading Admin Dashboard...</div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
