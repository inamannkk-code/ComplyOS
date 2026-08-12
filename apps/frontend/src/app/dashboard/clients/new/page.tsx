'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, Button, Input, Select, Alert } from '../../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../../config/api';

export default function CreateClientPage() {
  const router = useRouter();
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [businessType, setBusinessType] = useState('PRIVATE_LTD');
  const [pan, setPan] = useState('');
  const [tan, setTan] = useState('');
  const [gstin, setGstin] = useState('');
  const [cin, setCin] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [stateCode, setStateCode] = useState('27');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalName || !billingAddress || !stateCode) {
      setError('Legal Entity Name, Billing Address, and State Code are required.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        legalName: sanitizeInput(legalName),
        tradeName: sanitizeInput(tradeName) || legalName,
        businessType,
        pan: pan.trim().toUpperCase() || undefined,
        tan: tan.trim().toUpperCase() || undefined,
        gstin: gstin.trim().toUpperCase() || undefined,
        cin: cin.trim().toUpperCase() || undefined,
        billingAddress: sanitizeInput(billingAddress),
        stateCode: sanitizeInput(stateCode),
      };

      const res = await secureFetch('/clients', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Client entity "${res.legalName || legalName}" onboarded successfully.`);
      setTimeout(() => {
        router.push(`/dashboard/clients/${res.id || ''}`);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to onboard client profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link href="/dashboard/clients" className="hover:text-slate-900 transition-colors">
            Clients Directory
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Onboard New Client</span>
        </div>
        <Link
          href="/dashboard/clients"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm"
        >
          &larr; Cancel
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Onboard New Client Organization</h1>
        <p className="text-sm text-slate-500">
          Enter legal entity profile, taxation identification codes (PAN/GSTIN/CIN), and registered
          billing address.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card className="p-6 border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Legal Entity Name *"
              placeholder="e.g. Acme Industries Pvt Ltd"
              value={legalName}
              onChange={(e) => setLegalName(e.target.value)}
              required
            />
            <Input
              label="Trade / Brand Name"
              placeholder="e.g. Acme Tech"
              value={tradeName}
              onChange={(e) => setTradeName(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Corporate Business Entity Type *
            </label>
            <Select
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              options={[
                { value: 'PRIVATE_LTD', label: 'Private Limited Company (Pvt Ltd)' },
                { value: 'PUBLIC_LTD', label: 'Public Limited Company' },
                { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
                { value: 'PROPRIETORSHIP', label: 'Proprietorship Firm' },
                { value: 'PARTNERSHIP', label: 'Partnership Firm' },
                { value: 'TRUST', label: 'Trust / NGO' },
                { value: 'INDIVIDUAL', label: 'Individual Taxpayer' },
              ]}
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Taxation Identification Numbers
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Permanent Account No (PAN)"
                placeholder="ABCDE1234F"
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                maxLength={10}
              />
              <Input
                label="Tax Deduction Account (TAN)"
                placeholder="ABCD12345E"
                value={tan}
                onChange={(e) => setTan(e.target.value)}
                maxLength={10}
              />
              <Input
                label="GST Registration (GSTIN)"
                placeholder="27ABCDE1234F1Z5"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                maxLength={15}
              />
              <Input
                label="Corporate Identity No (CIN)"
                placeholder="U12345MH2026PTC123456"
                value={cin}
                onChange={(e) => setCin(e.target.value)}
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Jurisdiction & Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input
                  label="Registered Billing Address *"
                  placeholder="Suite 402, Business Tower, Mumbai"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  required
                />
              </div>
              <Input
                label="State Jurisdiction Code *"
                placeholder="27 (Maharashtra)"
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Link href="/dashboard/clients">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" isLoading={isLoading}>
              Save & Onboard Client
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
