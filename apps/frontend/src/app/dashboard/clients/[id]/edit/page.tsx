'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, Button, Input, Select, Alert } from '../../../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../../../config/api';

export default function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const clientId = resolvedParams.id;
  const router = useRouter();

  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchClient = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await secureFetch(`/clients/${clientId}`);
        if (data) {
          setLegalName(data.legalName || data.name || '');
          setTradeName(data.tradeName || '');
          setBillingAddress(data.billingAddress || '');
          setStateCode(data.stateCode || '');
          setIsActive(data.isActive !== false);
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Failed to fetch client account profile');
      } finally {
        setIsLoading(false);
      }
    };
    fetchClient();
  }, [clientId]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName || !billingAddress || !stateCode) {
      setError('Legal Entity Name, Billing Address, and State Code are required.');
      return;
    }

    setIsUpdating(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        legalName: sanitizeInput(legalName),
        tradeName: sanitizeInput(tradeName) || legalName,
        billingAddress: sanitizeInput(billingAddress),
        stateCode: sanitizeInput(stateCode),
        isActive,
      };

      await secureFetch(`/clients/${clientId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      setSuccess('Client entity updated successfully.');
      setTimeout(() => {
        router.push(`/dashboard/clients/${clientId}`);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update client account profile');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">
        Loading client profile for editing...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link href="/dashboard/clients" className="hover:text-slate-900 transition-colors">
            Clients Directory
          </Link>
          <span className="text-slate-300">/</span>
          <Link
            href={`/dashboard/clients/${clientId}`}
            className="hover:text-slate-900 transition-colors"
          >
            {legalName}
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Edit Profile</span>
        </div>
        <Link
          href={`/dashboard/clients/${clientId}`}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm"
        >
          &larr; Cancel
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Edit Client Account #{clientId}</h1>
        <p className="text-sm text-slate-500">
          Modify legal entity name, trade name, billing address, and account status.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card className="p-6 border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleUpdate} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Legal Entity Name *"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              required
            />
            <Input
              label="Trade / Brand Name"
              value={tradeName}
              onChange={(e) => setTradeName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Registered Billing Address *"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                required
              />
            </div>
            <Input
              label="State Jurisdiction Code *"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Account Status
            </label>
            <Select
              value={isActive ? 'ACTIVE' : 'SUSPENDED'}
              onChange={(e) => setIsActive(e.target.value === 'ACTIVE')}
              options={[
                { value: 'ACTIVE', label: 'ACTIVE - Account Operational' },
                { value: 'SUSPENDED', label: 'SUSPENDED - Account Locked' },
              ]}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Link href={`/dashboard/clients/${clientId}`}>
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" isLoading={isUpdating}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
