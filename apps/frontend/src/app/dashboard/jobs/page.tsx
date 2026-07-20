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

interface Workflow {
  id: string;
  name: string;
  description: string;
  triggerType: string;
  status: string;
  definition: {
    nodes: Array<{ id: string; type: string; data: { label: string } }>;
    edges: Array<{ id: string; source: string; target: string }>;
  };
}

export default function JobsQueuePage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  // Modal Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formTrigger, setFormTrigger] = useState('MANUAL');
  const [formStatus, setFormStatus] = useState('ACTIVE');
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchWorkflows = async () => {
    setIsLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams({
        ...(search && { search: sanitizeInput(search) }),
        ...(status && { status }),
      });
      const response = await secureFetch(`/workflows?${queryParams.toString()}`);
      setWorkflows(response || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch process workflows');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, [search, status]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    setIsSaving(true);
    setError('');
    try {
      const payload = {
        name: sanitizeInput(formName),
        description: sanitizeInput(formDesc),
        triggerType: formTrigger,
        status: formStatus,
        definition: {
          nodes: [
            { id: '1', type: 'input', data: { label: 'Reconciliation Started' } },
            { id: '2', type: 'approval', data: { label: 'Partner Verification' } },
          ],
          edges: [{ id: 'e1-2', source: '1', target: '2' }],
        },
      };

      if (editingId) {
        await secureFetch(`/workflows/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await secureFetch('/workflows', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      resetForm();
      fetchWorkflows();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to save workflow template');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (wf: Workflow) => {
    setEditingId(wf.id);
    setFormName(wf.name);
    setFormDesc(wf.description || '');
    setFormTrigger(wf.triggerType);
    setFormStatus(wf.status);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    try {
      await secureFetch(`/workflows/${id}`, {
        method: 'DELETE',
      });
      fetchWorkflows();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to delete workflow template');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormName('');
    setFormDesc('');
    setFormTrigger('MANUAL');
    setFormStatus('ACTIVE');
  };

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Jobs Queue</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Process Workflows</h2>
          <p className="text-sm text-slate-500">
            Coordinate and trigger GST, TDS, and Tax audit pipelines
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + New Workflow Template
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            placeholder="Search pipelines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
          <Button
            variant="secondary"
            onClick={() => {
              setSearch('');
              setStatus('');
            }}
          >
            Reset Filters
          </Button>
        </div>
      </Card>

      {/* Main List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <>
            <SkeletonLoader />
            <SkeletonLoader />
          </>
        ) : workflows.length === 0 ? (
          <div className="col-span-2">
            <EmptyState
              title="No Workflows Registered"
              description="Start by creating a pipeline template or seeding development logs."
            />
          </div>
        ) : (
          workflows.map((wf) => (
            <Card
              key={wf.id}
              className="p-6 flex flex-col justify-between hover:shadow-lg transition-all duration-200"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-slate-900 text-lg">{wf.name}</h3>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      wf.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {wf.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mb-4 line-clamp-2">
                  {wf.description || 'No description provided.'}
                </p>

                {/* Visual Pipeline Node Steps */}
                <div className="flex items-center gap-2 mb-6 overflow-x-auto py-1">
                  {wf.definition?.nodes?.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      <span className="px-2 py-1 bg-slate-50 border border-slate-200 text-xs rounded text-slate-700 font-semibold whitespace-nowrap">
                        {node.data?.label}
                      </span>
                      {idx < (wf.definition?.nodes?.length || 0) - 1 && (
                        <span className="text-slate-400 font-bold">&rarr;</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-auto">
                <span className="text-xs text-slate-400 font-medium">
                  Trigger: {wf.triggerType}
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(wf)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold"
                  >
                    Edit Template
                  </button>
                  <button
                    onClick={() => handleDelete(wf.id)}
                    className="text-xs text-red-600 hover:text-red-700 font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Workflow Template' : 'Create Process Pipeline'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Pipeline / Workflow Name"
                placeholder="e.g. GST GSTR-1 Reconciliation Pipeline"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />

              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Description
                </label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors min-h-[80px]"
                  placeholder="Describe the processes stages..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Trigger Mode
                  </label>
                  <Select
                    value={formTrigger}
                    onChange={(e) => setFormTrigger(e.target.value)}
                    options={[
                      { value: 'MANUAL', label: 'Manual' },
                      { value: 'AUTOMATIC', label: 'Automatic' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Status
                  </label>
                  <Select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    options={[
                      { value: 'ACTIVE', label: 'Active' },
                      { value: 'DRAFT', label: 'Draft' },
                    ]}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  {editingId ? 'Save Changes' : 'Create Template'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
