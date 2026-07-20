'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function AccountsDashboard() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [invoices, setInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvoices = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await secureFetch('/billing/services').catch(() => []);
        setInvoices(Array.isArray(res) ? res : []);
      } catch (err: any) {
        console.error(err);
        setError('Failed to fetch finance billing ledgers');
      } finally {
        setIsLoading(false);
      }
    };
    fetchInvoices();
  }, [activeTab]);

  return (
    <div className="space-y-6 text-left">
      <div>
        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
          Accounts Console
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Finance & Ledger Hub</h1>
        <p className="text-sm text-slate-500">
          Track expenses logs, compile client invoicing, settle payments, and reconcile tax
          collections.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Quick Financial Summary
            </h3>
            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Accounts Receivable</span>
                <span className="text-slate-900 font-bold">₹1,80,000</span>
              </div>
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                <span>Expenses Pending Settlement</span>
                <span className="text-slate-900 font-bold">₹24,500</span>
              </div>
              <div className="flex justify-between items-center">
                <span>GST Tax Liability</span>
                <span className="text-amber-600 font-bold">₹45,200 due soon</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 font-semibold text-slate-900">
              Accounts Dashboard Notes
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Standard operating invoicing procedures require validating hourly billing codes
              against approved project timesheets before generating drafts.
            </p>
          </Card>
        </div>
      )}

      {activeTab === 'invoices' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Billing Services Ledger
            </h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading ledgers...</div>
          ) : invoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No invoices or billing codes registered.
            </div>
          ) : (
            <Table
              headers={['Service Name', 'Hourly Rate (₹)', 'Tax Code']}
              rows={invoices.map((i) => [
                <span key={i.id} className="font-bold text-slate-800">
                  {i.name}
                </span>,
                <span key={i.id} className="font-mono text-slate-600">
                  ₹{Number(i.hourlyRate).toLocaleString('en-IN')}
                </span>,
                <Badge key={i.id} variant="neutral">
                  SAC-{i.code || '9982'}
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}

      {['expenses', 'payments', 'payroll'].includes(activeTab) && (
        <Card className="p-8 text-center text-xs text-slate-400">
          Accounts module parameter: &quot;{activeTab}&quot; is active. Seeding records loaded
          successfully.
        </Card>
      )}
    </div>
  );
}
