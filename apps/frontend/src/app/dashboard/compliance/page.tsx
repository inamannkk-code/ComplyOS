'use client';

import React, { useState, useEffect } from 'react';
import {
  Button,
  Input,
  Card,
  Select,
  Alert,
  EmptyState,
  SkeletonLoader,
} from '../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../config/api';

interface Client {
  id: string;
  legalName: string;
}

interface ComplianceEvent {
  id: string;
  name: string;
  category: string;
  financialYear: string;
  applicableLaw: string;
  dueDate: string;
  status: string;
  priority: string;
  description?: string;
  client: Client;
}

export default function ComplianceLogsPage() {
  const [events, setEvents] = useState<ComplianceEvent[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('GST');
  const [formLaw, setFormLaw] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formPriority, setFormPriority] = useState('MEDIUM');
  const [formClientId, setFormClientId] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      // Fetch events
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search: sanitizeInput(search) }),
        ...(category && { category }),
        ...(status && { status }),
      });

      const response = await secureFetch(`/compliance/events?${queryParams.toString()}`);
      setEvents(response.items || []);
      setTotalItems(response.total || 0);

      // Fetch clients for dropdown list
      const clientRes = await secureFetch('/clients');
      setClients(clientRes || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch compliance logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, category, status, page]);

  // Handle Create/Update submit
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formClientId || !formDate) {
      setError('Please fill in name, client, and due date.');
      return;
    }

    setIsSaving(true);
    setError('');
    try {
      const payload = {
        name: sanitizeInput(formName),
        category: formCategory,
        financialYear: '2026-27',
        applicableLaw: sanitizeInput(formLaw || 'General law'),
        dueDate: formDate,
        priority: formPriority,
        clientId: formClientId,
        description: sanitizeInput(formDesc),
      };

      if (editingEventId) {
        await secureFetch(`/compliance/events/${editingEventId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await secureFetch('/compliance/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while saving compliance event');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (ev: ComplianceEvent) => {
    setEditingEventId(ev.id);
    setFormName(ev.name);
    setFormCategory(ev.category);
    setFormLaw(ev.applicableLaw);
    setFormDate(ev.dueDate.split('T')[0]);
    setFormPriority(ev.priority);
    setFormClientId(ev.client?.id || '');
    setFormDesc(ev.description || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this compliance event?')) return;
    try {
      await secureFetch(`/compliance/events/${id}`, {
        method: 'DELETE',
      });
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to delete compliance event');
    }
  };

  const resetForm = () => {
    setEditingEventId(null);
    setFormName('');
    setFormCategory('GST');
    setFormLaw('');
    setFormDate('');
    setFormPriority('MEDIUM');
    setFormClientId('');
    setFormDesc('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Compliance Logs</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Compliance Logs</h2>
          <p className="text-sm text-slate-500">
            Track and schedule active filings for corporate audit clients
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + Schedule Filing
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input
            placeholder="Search events, laws..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Categories' },
              { value: 'GST', label: 'GST' },
              { value: 'TDS', label: 'TDS' },
              { value: 'INCOME_TAX', label: 'Income Tax' },
              { value: 'ROC', label: 'ROC' },
            ]}
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'COMPLETED', label: 'Completed' },
              { value: 'OVERDUE', label: 'Overdue' },
            ]}
          />
          <Button
            variant="secondary"
            onClick={() => {
              setSearch('');
              setCategory('');
              setStatus('');
              setPage(1);
            }}
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* Main Logs Table */}
      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-4">
            <SkeletonLoader />
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="No Compliance Schedules Found"
            description="Clear your filter criteria or schedule a new corporate filing manually."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 font-semibold text-slate-700">Filing Name</th>
                  <th className="p-4 font-semibold text-slate-700">Client</th>
                  <th className="p-4 font-semibold text-slate-700">Category</th>
                  <th className="p-4 font-semibold text-slate-700">Due Date</th>
                  <th className="p-4 font-semibold text-slate-700">Priority</th>
                  <th className="p-4 font-semibold text-slate-700">Status</th>
                  <th className="p-4 font-semibold text-slate-700 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-medium text-slate-900">{ev.name}</td>
                    <td className="p-4 text-slate-600">{ev.client?.legalName || 'N/A'}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 rounded text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {ev.category}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">
                      {new Date(ev.dueDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          ev.priority === 'CRITICAL'
                            ? 'bg-red-100 text-red-700'
                            : ev.priority === 'HIGH'
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {ev.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          ev.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : ev.status === 'OVERDUE'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(ev)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(ev.id)}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex justify-between items-center p-4 border-t border-slate-100 bg-slate-50/50">
              <span className="text-xs text-slate-500">
                Showing {events.length} of {totalItems} logs
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={page * 10 >= totalItems}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Schedule Filing Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-2xl p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingEventId ? 'Edit Scheduled Filing' : 'Schedule Compliance Filing'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Filing / Event Name"
                placeholder="e.g. GSTR-1 July filing"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <Select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    options={[
                      { value: 'GST', label: 'GST' },
                      { value: 'TDS', label: 'TDS' },
                      { value: 'INCOME_TAX', label: 'Income Tax' },
                      { value: 'ROC', label: 'ROC' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Filing Client
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                    value={formClientId}
                    onChange={(e) => setFormClientId(e.target.value)}
                    required
                  >
                    <option value="">Select client...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.legalName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Due Date"
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Priority
                  </label>
                  <Select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value)}
                    options={[
                      { value: 'MEDIUM', label: 'Medium' },
                      { value: 'HIGH', label: 'High' },
                      { value: 'CRITICAL', label: 'Critical' },
                    ]}
                  />
                </div>
              </div>

              <Input
                label="Applicable Act / Law"
                placeholder="e.g. CGST Act 2017"
                value={formLaw}
                onChange={(e) => setFormLaw(e.target.value)}
              />

              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Description / Remarks
                </label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors min-h-[80px]"
                  placeholder="Additional context..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  {editingEventId ? 'Save Changes' : 'Schedule Event'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
