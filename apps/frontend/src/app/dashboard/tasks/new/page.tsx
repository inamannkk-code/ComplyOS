'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, Button, Input, Select, Alert } from '../../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../../config/api';

function CreateTaskForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialClientId = searchParams.get('clientId') || '';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [clientId, setClientId] = useState(initialClientId);
  const [dueDate, setDueDate] = useState('');
  const [assigneeId, setAssigneeId] = useState('');

  const [clients, setClients] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clientsRes, contactsRes] = await Promise.all([
          secureFetch('/clients').catch(() => ({ data: [] })),
          secureFetch('/contacts').catch(() => []),
        ]);
        const clientList = Array.isArray(clientsRes?.data)
          ? clientsRes.data
          : Array.isArray(clientsRes)
            ? clientsRes
            : [];
        setClients(clientList);

        const staffList = Array.isArray(contactsRes) ? contactsRes : [];
        setEmployees(staffList);
      } catch (err: any) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) {
      setError('Task Title and Target Due Date are required.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        title: sanitizeInput(title),
        description: sanitizeInput(description) || undefined,
        priority,
        clientId: clientId || undefined,
        assigneeId: assigneeId || undefined,
        dueDate: new Date(dueDate).toISOString(),
        status: 'OPEN',
      };

      const res = await secureFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Task "${res.title || title}" assigned successfully.`);
      setTimeout(() => {
        if (clientId) {
          router.push(`/dashboard/clients/${clientId}`);
        } else {
          router.push('/dashboard/tasks');
        }
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create task record');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link href="/dashboard/tasks" className="hover:text-slate-900 transition-colors">
            Tasks Desk
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">Assign New Task</span>
        </div>
        <Link
          href="/dashboard/tasks"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm"
        >
          &larr; Cancel
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Assign Operational Task</h1>
        <p className="text-sm text-slate-500">
          Define task title, associate client organization, set priority, assign staff associate,
          and pick due date.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card className="p-6 border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Task Title *"
            placeholder="e.g. Reconciliation of GSTR-2B Statement"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Input
            label="Detailed Audit Instructions / Checklist"
            placeholder="Specific filing steps or checklist parameters..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
              Associated Client Organization
            </label>
            <Select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              options={[
                { value: '', label: 'Internal Firm Operation (No Client)' },
                ...clients.map((c) => ({
                  value: c.id,
                  label: `${c.legalName || c.name} (${c.pan || 'Tax ID'})`,
                })),
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                Assigned Staff Associate
              </label>
              <Select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                options={[
                  { value: '', label: 'Unassigned (General Queue)' },
                  ...employees.map((e) => ({
                    value: e.id,
                    label: `${e.firstName || e.name} ${e.lastName || ''} (${e.email})`,
                  })),
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                Task Priority
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                options={[
                  { value: 'LOW', label: 'Low Priority' },
                  { value: 'MEDIUM', label: 'Medium Priority' },
                  { value: 'HIGH', label: 'High Priority' },
                  { value: 'URGENT', label: 'Urgent Priority' },
                ]}
              />
            </div>
          </div>

          <Input
            label="Target Completion Due Date *"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            required
          />

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Link href="/dashboard/tasks">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" isLoading={isLoading}>
              Save & Assign Task
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function CreateTaskPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-xs text-slate-400">Loading Task Form...</div>}
    >
      <CreateTaskForm />
    </Suspense>
  );
}
