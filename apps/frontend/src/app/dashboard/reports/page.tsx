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

interface BiReport {
  id: string;
  name: string;
  description: string;
  queryConfig: { category?: string; limit?: number };
  createdAt: string;
}

export default function ReportsHubPage() {
  const [reports, setReports] = useState<BiReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters / Search
  const [search, setSearch] = useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('GST');
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchReports = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await secureFetch('/reporting/reports');
      setReports(response || []);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch custom report templates');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName) return;

    setIsSaving(true);
    setError('');
    try {
      const payload = {
        name: sanitizeInput(formName),
        description: sanitizeInput(formDesc),
        queryConfig: {
          category: formCategory,
          limit: 100,
        },
      };

      if (editingId) {
        await secureFetch(`/reporting/reports/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await secureFetch('/reporting/reports', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setIsModalOpen(false);
      resetForm();
      fetchReports();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to save report template');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (rep: BiReport) => {
    setEditingId(rep.id);
    setFormName(rep.name);
    setFormDesc(rep.description || '');
    setFormCategory(rep.queryConfig?.category || 'GST');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this custom report?')) return;
    try {
      await secureFetch(`/reporting/reports/${id}`, {
        method: 'DELETE',
      });
      fetchReports();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to delete report');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormName('');
    setFormDesc('');
    setFormCategory('GST');
  };

  // Filter local state based on search query
  const filteredReports = reports.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      (r.description && r.description.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Reporting Hub</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Reporting & BI Hub</h2>
          <p className="text-sm text-slate-500">
            Generate executive dashboards and audit trails for compliance verification
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + New Report Query
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {/* Filter / Search bar */}
      <Card className="p-4">
        <div className="max-w-md">
          <Input
            placeholder="Search report definitions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </Card>

      {/* Reports Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {isLoading ? (
          <>
            <SkeletonLoader />
            <SkeletonLoader />
            <SkeletonLoader />
          </>
        ) : filteredReports.length === 0 ? (
          <div className="col-span-3">
            <EmptyState
              title="No Executive Reports Registered"
              description="Compile a new report or verify your search filter queries."
            />
          </div>
        ) : (
          filteredReports.map((rep) => (
            <Card
              key={rep.id}
              className="p-5 flex flex-col justify-between hover:shadow-lg transition-all duration-200"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-900">{rep.name}</h3>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                    {rep.queryConfig?.category || 'General'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 mb-4">
                  {rep.description || 'No description provided.'}
                </p>
              </div>

              <div className="flex justify-between items-center border-t border-slate-100 pt-3 mt-auto">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                  Limit: {rep.queryConfig?.limit || 100}
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(rep)}
                    className="text-xs text-blue-600 hover:text-blue-700 font-bold"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(rep.id)}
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

      {/* Save Report Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded-2xl p-6 shadow-xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingId ? 'Edit Report Query' : 'New Custom Report Query'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Report Title"
                placeholder="e.g. FY 2026-27 GSTR Returns Audit"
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
                  placeholder="Summary of dimensions queried..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Query Dimension
                </label>
                <Select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  options={[
                    { value: 'GST', label: 'GST Filings' },
                    { value: 'TDS', label: 'TDS Returns' },
                    { value: 'INCOME_TAX', label: 'Income Tax Audits' },
                    { value: 'ROC', label: 'ROC filings' },
                  ]}
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  {editingId ? 'Save Changes' : 'Generate Query'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
