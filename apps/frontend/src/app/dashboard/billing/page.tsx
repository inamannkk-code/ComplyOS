'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function BillingPage() {
  const [billingServices, setBillingServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formRate, setFormRate] = useState('');
  const [formType, setFormType] = useState('FIXED');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await secureFetch('/billing/services');
      setBillingServices(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch firm billing ledger services');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: formName,
        code: formCode.toUpperCase(),
        billingType: formType,
        defaultRate: parseFloat(formRate),
      };

      await secureFetch('/billing/services', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Billing service template "${formName}" created successfully.`);
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to register billing service template');
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormCode('');
    setFormRate('');
    setFormType('FIXED');
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Billing Ledger</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Invoices & Service Ledgers</h2>
          <p className="text-sm text-slate-500">
            Manage professional CA rates, service invoices, billing schedules, and client receipts.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + Add Billing Code
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Outstanding
          </span>
          <h4 className="text-2xl font-bold text-slate-900 mt-2">₹1,42,500</h4>
          <p className="text-[10px] text-slate-400 mt-1">Pending payments from GSTR audit logs</p>
        </Card>
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Collected (Mtd)
          </span>
          <h4 className="text-2xl font-bold text-emerald-600 mt-2">₹3,88,000</h4>
          <p className="text-[10px] text-slate-400 mt-1">Settled invoices since July 1st</p>
        </Card>
        <Card className="p-5">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Payment Rate
          </span>
          <h4 className="text-2xl font-bold text-slate-900 mt-2">94.2%</h4>
          <p className="text-[10px] text-slate-400 mt-1">Receipt success performance metric</p>
        </Card>
      </div>

      {/* Main Billing Table */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Billing Services Registry
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
            {billingServices.length} Active Templates
          </span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading ledger data...</div>
        ) : billingServices.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No service codes registered. Register a billing template code to start tracking
            timesheets.
          </div>
        ) : (
          <Table
            headers={['Service Code', 'Description', 'Billing Type', 'Default Rate', 'Status']}
            rows={billingServices.map((service) => [
              <span key={service.id} className="font-mono text-xs font-bold text-slate-900">
                {service.code}
              </span>,
              <span key={service.id} className="font-semibold text-slate-800">
                {service.name}
              </span>,
              <Badge key={service.id} variant="neutral">
                {service.billingType}
              </Badge>,
              <span key={service.id} className="font-bold text-slate-800">
                ₹{service.defaultRate.toLocaleString('en-IN')}
              </span>,
              <Badge key={service.id} variant="success">
                ACTIVE
              </Badge>,
            ])}
          />
        )}
      </Card>

      {/* Billing Code Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900">Register Billing Code</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateService} className="space-y-4">
              <Input
                label="Billing Code (e.g. TAX_AUDIT)"
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                required
              />
              <Input
                label="Description"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Default Rate (₹)"
                  type="number"
                  value={formRate}
                  onChange={(e) => setFormRate(e.target.value)}
                  required
                />
                <div className="text-left">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Billing Type
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                  >
                    <option value="FIXED">Fixed Price</option>
                    <option value="HOURLY">Hourly Rate</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Billing Code</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
