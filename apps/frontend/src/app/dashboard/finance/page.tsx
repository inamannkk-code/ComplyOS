'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  PAID: 'success',
  ISSUED: 'warning',
  OVERDUE: 'error',
  CANCELLED: 'neutral',
};

export default function FinancePage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Invoice generator modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [dueDate, setDueDate] = useState('2026-08-11');
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState(10000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [invs, clientList, financeMetrics] = await Promise.all([
        secureFetch('/finance/invoices'),
        secureFetch('/clients'),
        secureFetch('/finance/profitability'),
      ]);
      setInvoices(Array.isArray(invs) ? invs : []);
      setClients(Array.isArray(clientList) ? clientList : []);
      setMetrics(financeMetrics);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch firm financial ledger records');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId || !itemName) {
      setError('Please select a client and enter item name');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        clientId: selectedClientId,
        dueDate,
        items: [
          {
            name: itemName,
            quantity: 1,
            unitPrice: Number(itemPrice),
            taxRatePct: 18, // 18% standard GST
          },
        ],
      };

      await secureFetch('/finance/invoices', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess('Invoice generated successfully with standard 18% GST.');
      setIsModalOpen(false);
      setItemName('');
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create invoice');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Finance & Accounts / <span className="text-slate-900 font-bold">Ledger</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Firm Financials & Invoicing</h2>
          <p className="text-sm text-slate-500">
            Generate client invoices, track collection ratios, and run cash-flow summaries.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="w-fit">
          🧾 Create Invoice
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* BI Stats Overview Widgets */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <Card className="p-5 border border-slate-200">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Gross Billed Revenue
            </span>
            <span className="text-2xl font-bold text-slate-900 font-mono">
              ₹{metrics.totalBilled?.toLocaleString()}
            </span>
            <span className="block text-[9px] text-slate-400 mt-1">Excludes cancelled items</span>
          </Card>
          <Card className="p-5 border border-slate-200">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Cash Collected
            </span>
            <span className="text-2xl font-bold text-emerald-600 font-mono">
              ₹{metrics.totalCollected?.toLocaleString()}
            </span>
            <span className="block text-[9px] text-emerald-500/80 mt-1">Settled payments</span>
          </Card>
          <Card className="p-5 border border-slate-200">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Outstanding Balances
            </span>
            <span className="text-2xl font-bold text-amber-600 font-mono">
              ₹{metrics.totalOutstanding?.toLocaleString()}
            </span>
            <span className="block text-[9px] text-amber-500 mt-1">Awaiting client payment</span>
          </Card>
          <Card className="p-5 border border-slate-200">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Collection Rate
            </span>
            <span className="text-2xl font-bold text-indigo-600 font-mono">
              {metrics.collectionRate}%
            </span>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full"
                style={{ width: `${Math.min(metrics.collectionRate || 0, 100)}%` }}
              />
            </div>
          </Card>
        </div>
      )}

      {/* Receivables Table Grid */}
      <Card className="overflow-hidden border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Receivables Invoice Register
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
            {invoices.length} Invoices
          </span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Retrieving receivables ledger logs...
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No invoices found. Generate a client invoice to start tracking.
          </div>
        ) : (
          <Table
            headers={[
              'Invoice No',
              'Client',
              'GST tax (18%)',
              'Total Invoice',
              'Due Date',
              'Status',
            ]}
            rows={invoices.map((inv) => [
              <span key={inv.id} className="font-mono font-bold text-slate-800 text-xs">
                {inv.invoiceNumber}
              </span>,
              <span key={inv.id} className="font-bold text-slate-700 text-xs">
                {inv.client?.legalName}
              </span>,
              <span key={inv.id} className="font-mono text-slate-500 text-xs">
                ₹{Number(inv.taxTotal).toLocaleString()}
              </span>,
              <span key={inv.id} className="font-mono text-slate-950 font-bold text-xs">
                ₹{Number(inv.total).toLocaleString()}
              </span>,
              <span key={inv.id} className="text-slate-500 font-semibold text-xs">
                {new Date(inv.dueDate).toLocaleDateString()}
              </span>,
              <Badge key={inv.id} variant={STATUS_VARIANTS[inv.status] || 'neutral'}>
                {inv.status}
              </Badge>,
            ])}
          />
        )}
      </Card>

      {/* Invoice Generator Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Generate Billing Invoice</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleGenerateInvoice} className="space-y-4">
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Associate Client Profile
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                  required
                >
                  <option value="">Select client Organization...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.legalName}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Filing Fees / Service Item Name"
                placeholder="e.g. FY 2025-26 GSTR Filing Charges"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                required
              />

              <Input
                label="Base Cost (INR)"
                type="number"
                value={itemPrice}
                onChange={(e) => setItemPrice(Number(e.target.value))}
                required
              />

              <Input
                label="Invoice Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Generate INV
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
