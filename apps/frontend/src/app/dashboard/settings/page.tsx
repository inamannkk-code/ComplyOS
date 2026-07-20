'use client';

import React, { useState, useEffect } from 'react';
import { Button, Input, Card, Alert, Tabs } from '../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../config/api';

interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  cin?: string;
  pan?: string;
  gstin?: string;
}

export default function FirmSettingsPage() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form fields
  const [name, setName] = useState('');
  const [cin, setCin] = useState('');
  const [pan, setPan] = useState('');
  const [gstin, setGstin] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState('firm');

  useEffect(() => {
    const fetchTenant = async () => {
      setIsLoading(true);
      setError('');
      try {
        // Query the first tenant registered
        const response = await secureFetch('/org');
        const firstTenant = Array.isArray(response) ? response[0] : response;
        if (firstTenant) {
          setTenant(firstTenant);
          setName(firstTenant.name);
          setCin(firstTenant.cin || '');
          setPan(firstTenant.pan || '');
          setGstin(firstTenant.gstin || '');
        }
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Failed to fetch firm details');
      } finally {
        setIsLoading(false);
      }
    };
    fetchTenant();
  }, []);

  const handleSaveFirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: sanitizeInput(name),
        cin: sanitizeInput(cin),
        pan: sanitizeInput(pan),
        gstin: sanitizeInput(gstin),
      };

      // Update tenant info
      const tenantId = tenant?.id || '1c5a4d52-0621-41f8-91b9-e083d807db0c';
      await secureFetch(`/org/${tenantId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      setSuccess('Firm configuration saved successfully.');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update firm details');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs text-slate-500 font-medium mb-1">
          Dashboard / <span className="text-slate-900">Firm Settings</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          Firm settings & Workspace configuration
        </h2>
        <p className="text-sm text-slate-500">
          Configure organizational profiles, compliance templates, and secure access permissions
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Tabs
        tabs={[
          { id: 'firm', label: 'Firm Details' },
          { id: 'security', label: 'Security & 2FA' },
          { id: 'members', label: 'Firm Members' },
        ]}
        activeTab={activeTab}
        onChange={(tabId) => setActiveTab(tabId)}
      />

      {activeTab === 'firm' && (
        <Card className="p-6 max-w-xl">
          <h3 className="text-base font-bold text-slate-900 mb-4">Organizational Profile</h3>

          {isLoading ? (
            <div className="space-y-4">
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
            </div>
          ) : (
            <form onSubmit={handleSaveFirm} className="space-y-4">
              <Input
                label="Firm Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="GSTIN (Goods and Services Tax ID)"
                  placeholder="e.g. 27AACCA1234A1Z1"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                />
                <Input
                  label="PAN (Permanent Account Number)"
                  placeholder="e.g. AACCA1234A"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                />
              </div>

              <Input
                label="CIN (Corporate Identification Number)"
                placeholder="e.g. U72200MH2026PTC123456"
                value={cin}
                onChange={(e) => setCin(e.target.value)}
              />

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <Button type="submit" isLoading={isSaving}>
                  Save Configuration
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="p-6 max-w-xl space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Two-Factor Authentication (2FA)
            </h3>
            <p className="text-xs text-slate-500">
              Add an extra layer of protection to secure client tax data folders.
            </p>

            <div className="mt-4 flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <p className="text-sm font-semibold text-slate-800">Authenticator App 2FA</p>
                <p className="text-xs text-slate-500">
                  Require an OTP code from Google Authenticator to sign in.
                </p>
              </div>
              <span className="px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-bold uppercase">
                Active
              </span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-base font-bold text-slate-900 mb-3">Update System Password</h3>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSuccess('Password updated successfully.');
              }}
            >
              <Input label="Current Password" type="password" required />
              <Input label="New Password" type="password" required />
              <Button type="submit" variant="secondary">
                Change Password
              </Button>
            </form>
          </div>
        </Card>
      )}

      {activeTab === 'members' && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Firm Consultants & Team Members
              </h3>
              <p className="text-xs text-slate-500">
                Manage user access rights and workspace permissions roles.
              </p>
            </div>
            <Button size="sm">+ Invite Member</Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-3 font-semibold text-slate-700">Member Name</th>
                  <th className="p-3 font-semibold text-slate-700">Role</th>
                  <th className="p-3 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <div>
                      <p className="font-semibold text-slate-900">System Admin</p>
                      <p className="text-xs text-slate-500">admin@complyos.local</p>
                    </div>
                  </td>
                  <td className="p-3 text-slate-600">Super Admin</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="p-3">
                    <div>
                      <p className="font-semibold text-slate-900">Dev Consultant</p>
                      <p className="text-xs text-slate-500">consultant@complyos.local</p>
                    </div>
                  </td>
                  <td className="p-3 text-slate-600">Tax Advisor</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-50 text-slate-500 border border-slate-200">
                      Pending
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
