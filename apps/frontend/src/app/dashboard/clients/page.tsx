'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Card, Button, Input, Table, Badge, Alert, Select } from '../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../config/api';

function ClientsContent() {
  const [clients, setClients] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [businessTypeFilter, setBusinessTypeFilter] = useState('');

  // Create Client Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [businessType, setBusinessType] = useState('PRIVATE_LIMITED');
  const [pan, setPan] = useState('');
  const [gstin, setGstin] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [stateCode, setStateCode] = useState('27');

  const fetchClients = async () => {
    setIsLoading(true);
    setError('');
    try {
      let query = `/clients?page=1&limit=50`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (businessTypeFilter) query += `&businessType=${encodeURIComponent(businessTypeFilter)}`;

      const res = await secureFetch(query);
      if (res && Array.isArray(res.data)) {
        setClients(res.data);
        setTotalItems(res.meta?.totalItems || res.data.length);
      } else if (Array.isArray(res)) {
        setClients(res);
        setTotalItems(res.length);
      } else {
        setClients([]);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch client directory');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [search, businessTypeFilter]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName) {
      setError('Legal Entity Name is required');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        legalName: sanitizeInput(legalName),
        tradeName: sanitizeInput(tradeName) || legalName,
        businessType,
        pan: pan.toUpperCase() || undefined,
        gstin: gstin.toUpperCase() || undefined,
        billingAddress: sanitizeInput(billingAddress) || undefined,
        stateCode: stateCode || undefined,
      };

      await secureFetch('/clients', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Client "${legalName}" onboarded successfully.`);
      setIsModalOpen(false);
      resetForm();
      fetchClients();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create client account');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setLegalName('');
    setTradeName('');
    setBusinessType('PRIVATE_LIMITED');
    setPan('');
    setGstin('');
    setBillingAddress('');
    setStateCode('27');
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            CRM Console / <span className="text-slate-900 font-bold">Clients Directory</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Client Organizations Directory</h1>
          <p className="text-sm text-slate-500">
            Manage tax profiles, legal entities, compliance mapping, and corporate contacts.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="w-fit">
          + Onboard New Client
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Filter and Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by name, PAN, or GSTIN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-60">
            <Select
              value={businessTypeFilter}
              onChange={(e) => setBusinessTypeFilter(e.target.value)}
              options={[
                { value: '', label: 'All Business Entity Types' },
                { value: 'PRIVATE_LIMITED', label: 'Private Limited (Pvt Ltd)' },
                { value: 'LLP', label: 'Limited Liability Partnership' },
                { value: 'PROPRIETORSHIP', label: 'Proprietorship' },
                { value: 'PARTNERSHIP', label: 'Partnership Firm' },
                { value: 'TRUST', label: 'Trust / NGO' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Clients Register Table */}
      <Card className="overflow-hidden border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Registered Clients Matrix
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
            {totalItems} Organizations
          </span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Retrieving client profiles...
          </div>
        ) : clients.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No client accounts match your filters. Onboard a client to get started.
          </div>
        ) : (
          <Table
            headers={[
              'Legal Entity Name',
              'Entity Type',
              'PAN Number',
              'GSTIN',
              'Status',
              'Actions',
            ]}
            rows={clients.map((c) => [
              <div key={c.id} className="flex flex-col text-left">
                <Link
                  href={`/dashboard/clients/${c.id}`}
                  className="font-bold text-slate-900 hover:text-blue-600 transition-colors text-sm"
                >
                  {c.legalName || c.name}
                </Link>
                {c.tradeName && c.tradeName !== c.legalName && (
                  <span className="text-[10px] text-slate-400 font-medium">
                    Trade: {c.tradeName}
                  </span>
                )}
              </div>,
              <Badge key={c.id} variant="neutral">
                {c.businessType || 'COMPANY'}
              </Badge>,
              <span key={c.id} className="font-mono text-xs font-bold text-slate-700 uppercase">
                {c.pan || 'N/A'}
              </span>,
              <span key={c.id} className="font-mono text-xs text-slate-600 uppercase">
                {c.gstin || 'N/A'}
              </span>,
              <Badge key={c.id} variant={c.isActive !== false ? 'success' : 'error'}>
                {c.isActive !== false ? 'ACTIVE' : 'SUSPENDED'}
              </Badge>,
              <Link
                key={c.id}
                href={`/dashboard/clients/${c.id}`}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                View Profile &rarr;
              </Link>,
            ])}
          />
        )}
      </Card>

      {/* Onboard Client Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-lg relative z-10 animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Onboard New Client Entity</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-4">
              <Input
                label="Legal Entity Name"
                placeholder="e.g. Acme Industries Pvt Ltd"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Trade / Brand Name"
                  placeholder="e.g. Acme Tech"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Entity Structure
                  </label>
                  <Select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    options={[
                      { value: 'PRIVATE_LIMITED', label: 'Private Limited' },
                      { value: 'LLP', label: 'LLP' },
                      { value: 'PROPRIETORSHIP', label: 'Proprietorship' },
                      { value: 'PARTNERSHIP', label: 'Partnership' },
                      { value: 'TRUST', label: 'Trust / NGO' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="PAN Number (10 Alphanumeric)"
                  placeholder="ABCDE1234F"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  maxLength={10}
                />
                <Input
                  label="GSTIN (15 Alphanumeric)"
                  placeholder="27ABCDE1234F1Z5"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  maxLength={15}
                />
              </div>

              <Input
                label="Registered Billing Address"
                placeholder="Suite 402, Business Tower, Mumbai"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
              />

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Save Client
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading Clients Module...</div>
      }
    >
      <ClientsContent />
    </Suspense>
  );
}
