'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Card, Button, Input, Table, Badge, Alert } from '../../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../../config/api';

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const clientId = resolvedParams.id;

  const [client, setClient] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'tasks' | 'compliance' | 'documents' | 'invoices' | 'contacts'
  >('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [legalName, setLegalName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchClientDetails = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await secureFetch(`/clients/${clientId}`);
      setClient(data);
      if (data) {
        setLegalName(data.legalName || data.name || '');
        setTradeName(data.tradeName || '');
        setBillingAddress(data.billingAddress || '');
        setStateCode(data.stateCode || '');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load client account profile');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClientDetails();
  }, [clientId]);

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    setError('');
    setSuccess('');
    try {
      await secureFetch(`/clients/${clientId}`, {
        method: 'PUT',
        body: JSON.stringify({
          legalName: sanitizeInput(legalName),
          tradeName: sanitizeInput(tradeName),
          billingAddress: sanitizeInput(billingAddress),
          stateCode,
        }),
      });

      setSuccess('Client account updated successfully.');
      setIsEditModalOpen(false);
      fetchClientDetails();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update client account');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">
        Retrieving organization profile #{clientId}...
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="space-y-4 text-left p-6">
        <Alert variant="error">{error || 'Client account not found.'}</Alert>
        <Link
          href="/dashboard/clients"
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          &larr; Back to Clients Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link href="/dashboard/clients" className="hover:text-slate-900 transition-colors">
            Clients Directory
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">{client.legalName || client.name}</span>
        </div>
        <Link
          href="/dashboard/clients"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm"
        >
          &larr; Back to Directory
        </Link>
      </div>

      {success && <Alert variant="success">{success}</Alert>}

      {/* Header Profile Banner */}
      <Card className="p-6 border border-slate-200 bg-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white font-extrabold text-xl flex items-center justify-center border border-slate-200 shadow-sm shrink-0">
              {(client.legalName || client.name || 'C')[0].toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                  {client.legalName || client.name}
                </h1>
                <Badge variant={client.isActive !== false ? 'success' : 'error'}>
                  {client.isActive !== false ? 'ACTIVE' : 'SUSPENDED'}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium mt-1">
                <span>
                  Structure:{' '}
                  <strong className="text-slate-700">{client.businessType || 'COMPANY'}</strong>
                </span>
                <span>•</span>
                <span>
                  PAN: <strong className="font-mono text-slate-700">{client.pan || 'N/A'}</strong>
                </span>
                <span>•</span>
                <span>
                  GSTIN:{' '}
                  <strong className="font-mono text-slate-700">{client.gstin || 'N/A'}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/dashboard/tasks/new?clientId=${clientId}`}>
              <Button size="sm">+ Create Task</Button>
            </Link>
            <Link href={`/dashboard/clients/${clientId}/edit`}>
              <Button size="sm" variant="secondary">
                ✏️ Edit Profile
              </Button>
            </Link>
            <Button
              size="sm"
              variant="danger"
              onClick={async () => {
                if (
                  window.confirm(
                    `Are you sure you want to archive/delete client "${client.legalName || client.name}"?`,
                  )
                ) {
                  try {
                    await secureFetch(`/clients/${clientId}`, { method: 'DELETE' });
                    setSuccess('Client account archived successfully.');
                    setTimeout(() => (window.location.href = '/dashboard/clients'), 1000);
                  } catch (err: any) {
                    setError(err.message || 'Failed to archive client');
                  }
                }
              }}
            >
              Archive
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-4 mt-6 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'tasks', label: `Tasks (${client.tasks?.length || 0})` },
            { id: 'compliance', label: `Compliance (${client.complianceTasks?.length || 0})` },
            { id: 'documents', label: `Documents (${client.documents?.length || 0})` },
            { id: 'invoices', label: `Invoices (${client.invoices?.length || 0})` },
            { id: 'contacts', label: `Contacts (${client.contacts?.length || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab Panels */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              Taxation & Registration Codes
            </h3>
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-500">Legal Entity Name:</dt>
                <dd className="font-semibold text-slate-900">{client.legalName || client.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Trade / Brand Name:</dt>
                <dd className="font-semibold text-slate-800">{client.tradeName || 'N/A'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Permanent Account No (PAN):</dt>
                <dd className="font-mono font-bold text-slate-800 uppercase">
                  {client.pan || 'N/A'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tax Deduction Account (TAN):</dt>
                <dd className="font-mono font-bold text-slate-800 uppercase">
                  {client.tan || 'N/A'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">GST Registration (GSTIN):</dt>
                <dd className="font-mono font-bold text-slate-800 uppercase">
                  {client.gstin || 'N/A'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Corporate Identity No (CIN):</dt>
                <dd className="font-mono text-slate-700 uppercase">{client.cin || 'N/A'}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-6 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              Billing Address & Workspace Context
            </h3>
            <dl className="space-y-3 text-xs">
              <div>
                <dt className="text-slate-500 mb-1">Billing Street Address:</dt>
                <dd className="font-semibold text-slate-800 leading-relaxed">
                  {client.billingAddress || 'No billing address provided.'}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100">
                <dt className="text-slate-500">State Jurisdiction Code:</dt>
                <dd className="font-semibold text-slate-900">
                  {client.stateCode || '27 (Maharashtra)'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Date Created:</dt>
                <dd className="font-semibold text-slate-700">
                  {new Date(client.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      )}

      {activeTab === 'tasks' && (
        <Card className="overflow-hidden border border-slate-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Associated Tasks
            </h3>
            <Link href="/dashboard/jobs">
              <Button size="sm">+ Create Task</Button>
            </Link>
          </div>
          {!client.tasks || client.tasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No tasks associated with this client.
            </div>
          ) : (
            <Table
              headers={['Task Name', 'Priority', 'Status', 'Due Date']}
              rows={client.tasks.map((t: any) => [
                <span key={t.id} className="font-semibold text-slate-900">
                  {t.title || t.name}
                </span>,
                <Badge key={t.id} variant="neutral">
                  {t.priority || 'NORMAL'}
                </Badge>,
                <Badge key={t.id} variant={t.status === 'COMPLETED' ? 'success' : 'warning'}>
                  {t.status}
                </Badge>,
                <span key={t.id} className="text-slate-500 font-mono">
                  {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'N/A'}
                </span>,
              ])}
            />
          )}
        </Card>
      )}

      {activeTab === 'compliance' && (
        <Card className="overflow-hidden border border-slate-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Statutory Compliance Schedule
            </h3>
            <Link href="/dashboard/compliance">
              <Button size="sm">Manage Compliance</Button>
            </Link>
          </div>
          {!client.complianceTasks || client.complianceTasks.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No statutory compliance items mapped to this client profile.
            </div>
          ) : (
            <Table
              headers={['Filing Requirement', 'Period', 'Due Date', 'Status']}
              rows={client.complianceTasks.map((ct: any) => [
                <span key={ct.id} className="font-semibold text-slate-900">
                  {ct.name || 'Statutory Return'}
                </span>,
                <span key={ct.id} className="font-mono text-slate-600">
                  {ct.filingPeriod || 'Q2 FY26'}
                </span>,
                <span key={ct.id} className="font-mono text-slate-700">
                  {ct.dueDate ? new Date(ct.dueDate).toLocaleDateString() : 'N/A'}
                </span>,
                <Badge key={ct.id} variant={ct.status === 'COMPLETED' ? 'success' : 'warning'}>
                  {ct.status}
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}

      {activeTab === 'documents' && (
        <Card className="overflow-hidden border border-slate-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Vault Documents
            </h3>
            <Link href="/dashboard/documents">
              <Button size="sm">Go to Vault</Button>
            </Link>
          </div>
          {!client.documents || client.documents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No documents uploaded for this client yet.
            </div>
          ) : (
            <Table
              headers={['File Name', 'MIME Type', 'File Size', 'Uploaded Date']}
              rows={client.documents.map((d: any) => [
                <span key={d.id} className="font-semibold text-slate-900 font-mono">
                  {d.fileName || d.originalName}
                </span>,
                <span key={d.id} className="text-slate-500">
                  {d.mimeType || 'PDF'}
                </span>,
                <span key={d.id} className="font-mono text-slate-600">
                  {d.fileSize ? `${Math.round(d.fileSize / 1024)} KB` : 'N/A'}
                </span>,
                <span key={d.id} className="text-slate-500 font-semibold">
                  {new Date(d.createdAt).toLocaleDateString()}
                </span>,
              ])}
            />
          )}
        </Card>
      )}

      {activeTab === 'invoices' && (
        <Card className="overflow-hidden border border-slate-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Financial Invoices & Ledgers
            </h3>
            <Link href="/dashboard/finance">
              <Button size="sm">+ Create Invoice</Button>
            </Link>
          </div>
          {!client.invoices || client.invoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No billing invoices generated for this client profile.
            </div>
          ) : (
            <Table
              headers={['Invoice Number', 'Subtotal', 'GST (18%)', 'Total', 'Status']}
              rows={client.invoices.map((inv: any) => [
                <span key={inv.id} className="font-mono font-bold text-slate-900">
                  {inv.invoiceNumber}
                </span>,
                <span key={inv.id} className="font-mono text-slate-600">
                  ₹{Number(inv.subtotal).toLocaleString()}
                </span>,
                <span key={inv.id} className="font-mono text-slate-500">
                  ₹{Number(inv.taxTotal).toLocaleString()}
                </span>,
                <span key={inv.id} className="font-mono font-bold text-slate-950">
                  ₹{Number(inv.total).toLocaleString()}
                </span>,
                <Badge key={inv.id} variant={inv.status === 'PAID' ? 'success' : 'warning'}>
                  {inv.status}
                </Badge>,
              ])}
            />
          )}
        </Card>
      )}

      {activeTab === 'contacts' && (
        <Card className="overflow-hidden border border-slate-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Client Representative Contacts
            </h3>
          </div>
          {!client.contacts || client.contacts.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No representative contacts linked to this profile.
            </div>
          ) : (
            <Table
              headers={['Name', 'Designation', 'Email', 'Phone']}
              rows={client.contacts.map((cnt: any) => [
                <span key={cnt.id} className="font-bold text-slate-900">
                  {cnt.name || `${cnt.firstName} ${cnt.lastName}`}
                </span>,
                <span key={cnt.id} className="text-slate-600">
                  {cnt.designation || 'Director'}
                </span>,
                <span key={cnt.id} className="font-semibold text-slate-600">
                  {cnt.email}
                </span>,
                <span key={cnt.id} className="font-mono text-slate-600">
                  {cnt.phone || 'N/A'}
                </span>,
              ])}
            />
          )}
        </Card>
      )}

      {/* Edit Client Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsEditModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Edit Client Profile</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateClient} className="space-y-4">
              <Input
                label="Legal Entity Name"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                required
              />

              <Input
                label="Trade / Brand Name"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
              />

              <Input
                label="Registered Billing Address"
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
              />

              <Input
                label="State Jurisdiction Code"
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
              />

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => setIsEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isUpdating}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
