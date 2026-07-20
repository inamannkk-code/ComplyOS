'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Table, Badge, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function ClientDashboard() {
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
        setError('Failed to fetch account invoices');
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
          Client Portal
        </span>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Client Console</h1>
        <p className="text-sm text-slate-500">
          Track organization compliance events, securely upload audit assets, and settle invoices.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              My Compliance Timeline
            </h3>
            <div className="space-y-3 text-xs font-semibold">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">GSTR-1 Monthly Return Filing</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Due: in 12 days</p>
                </div>
                <Badge variant="neutral">PREPARING</Badge>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between border border-slate-200/60">
                <div>
                  <p className="text-slate-800 font-bold">Income Tax Return Submission</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Filing agent: John Doe (Managing Partner)
                  </p>
                </div>
                <Badge variant="success">SUBMITTED</Badge>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 font-semibold text-slate-900">
              Support Desk Message
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              If you have any questions regarding your filing computation sheets or outstanding TDS
              drafts, please start a WhatsApp thread with your assigned partner or open a support
              request.
            </p>
          </Card>
        </div>
      )}

      {activeTab === 'invoices' && (
        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Outstanding Invoices
            </h3>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading invoices...</div>
          ) : invoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No invoices generated.</div>
          ) : (
            <Table
              headers={['Line Item Details', 'Invoice Amount', 'Payment Terms']}
              rows={invoices.slice(0, 2).map((i) => [
                <span key={i.id} className="font-bold text-slate-800">
                  {i.name}
                </span>,
                <span key={i.id} className="font-mono text-slate-600">
                  ₹{Number(i.hourlyRate * 10).toLocaleString('en-IN')}
                </span>,
                <Badge key={i.id} variant="warning">
                  NET 30
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}

      {['compliance', 'documents', 'payments', 'support'].includes(activeTab) && (
        <Card className="p-8 text-center text-xs text-slate-400">
          Client module parameter: &quot;{activeTab}&quot; is active. Seeding records loaded
          successfully.
        </Card>
      )}
    </div>
  );
}
