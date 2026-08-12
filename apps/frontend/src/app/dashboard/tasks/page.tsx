'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Card, Button, Input, Table, Badge, Alert, Select } from '../../../components/ui';
import { secureFetch, sanitizeInput } from '../../../config/api';

function TasksContent() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [clients, setClients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  // Create Task Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [clientId, setClientId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      let query = `/tasks?page=1&limit=50`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) query += `&status=${encodeURIComponent(statusFilter)}`;
      if (priorityFilter) query += `&priority=${encodeURIComponent(priorityFilter)}`;

      const [tasksRes, clientsRes] = await Promise.all([
        secureFetch(query).catch(() => ({ data: [] })),
        secureFetch('/clients').catch(() => ({ data: [] })),
      ]);

      const taskList = Array.isArray(tasksRes?.data)
        ? tasksRes.data
        : Array.isArray(tasksRes)
          ? tasksRes
          : [];
      setTasks(taskList);
      setTotalItems(tasksRes?.meta?.totalItems || taskList.length);

      const clientList = Array.isArray(clientsRes?.data)
        ? clientsRes.data
        : Array.isArray(clientsRes)
          ? clientsRes
          : [];
      setClients(clientList);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch task matrix');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, statusFilter, priorityFilter]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setError('Task Title is required');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        title: sanitizeInput(title),
        description: sanitizeInput(description) || undefined,
        priority,
        clientId: clientId || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        status: 'OPEN',
      };

      await secureFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Task "${title}" created successfully.`);
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create task record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await secureFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setSuccess(`Task status updated to ${newStatus}`);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update task status');
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('MEDIUM');
    setClientId('');
    setDueDate('');
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Operations / <span className="text-slate-900 font-bold">Tasks Control Desk</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Firm Operations Tasks</h1>
          <p className="text-sm text-slate-500">
            Assign staff work items, prioritize filing deliverables, and track progress deadlines.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="w-fit">
          + Create New Task
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search by task title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-44">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'OPEN', label: 'Open' },
                  { value: 'IN_PROGRESS', label: 'In Progress' },
                  { value: 'REVIEW', label: 'In Review' },
                  { value: 'COMPLETED', label: 'Completed' },
                ]}
              />
            </div>
            <div className="w-full sm:w-44">
              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                options={[
                  { value: '', label: 'All Priorities' },
                  { value: 'LOW', label: 'Low Priority' },
                  { value: 'MEDIUM', label: 'Medium Priority' },
                  { value: 'HIGH', label: 'High Priority' },
                  { value: 'URGENT', label: 'Urgent' },
                ]}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Task List Table */}
      <Card className="overflow-hidden border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Operational Work Matrix
          </h3>
          <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
            {totalItems} Tasks
          </span>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading task records...</div>
        ) : tasks.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No tasks match your filters. Click &quot;+ Create New Task&quot; to assign work.
          </div>
        ) : (
          <Table
            headers={[
              'Task Details',
              'Client Organization',
              'Priority',
              'Due Date',
              'Status Action',
            ]}
            rows={tasks.map((t) => [
              <div key={t.id} className="flex flex-col text-left">
                <Link
                  href={`/dashboard/tasks/${t.id}`}
                  className="font-bold text-slate-900 hover:text-blue-600 transition-colors text-sm"
                >
                  {t.title || t.name}
                </Link>
                {t.description && (
                  <span className="text-[11px] text-slate-500 font-medium truncate max-w-xs">
                    {t.description}
                  </span>
                )}
              </div>,
              t.client ? (
                <Link
                  key={t.id}
                  href={`/dashboard/clients/${t.client.id}`}
                  className="font-semibold text-xs text-blue-600 hover:underline"
                >
                  {t.client.legalName || t.client.name}
                </Link>
              ) : (
                <span key={t.id} className="text-xs text-slate-400">
                  Firm Internal
                </span>
              ),
              <Badge
                key={t.id}
                variant={t.priority === 'URGENT' || t.priority === 'HIGH' ? 'warning' : 'neutral'}
              >
                {t.priority || 'MEDIUM'}
              </Badge>,
              <span key={t.id} className="font-mono text-xs text-slate-600">
                {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'No Due Date'}
              </span>,
              <select
                key={t.id}
                value={t.status || 'OPEN'}
                onChange={(e) => handleStatusChange(t.id, e.target.value)}
                className="text-xs font-bold bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-2 py-1 focus:outline-none"
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="REVIEW">REVIEW</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>,
            ])}
          />
        )}
      </Card>

      {/* Modal to Create Task */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200 text-left">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Assign New Operational Task</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <Input
                label="Task Title"
                placeholder="e.g. Audit GST Returns Statement"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <Input
                label="Description / Instructions"
                placeholder="Details of audit checklist..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Client Organization (Optional)
                </label>
                <Select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  options={[
                    { value: '', label: 'Internal Firm Task (No Client)' },
                    ...clients.map((c) => ({
                      value: c.id,
                      label: c.legalName || c.name,
                    })),
                  ]}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Priority
                  </label>
                  <Select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    options={[
                      { value: 'LOW', label: 'Low' },
                      { value: 'MEDIUM', label: 'Medium' },
                      { value: 'HIGH', label: 'High' },
                      { value: 'URGENT', label: 'Urgent' },
                    ]}
                  />
                </div>

                <Input
                  label="Target Due Date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isSubmitting}>
                  Save Task
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TasksPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-400">Loading Tasks Module...</div>
      }
    >
      <TasksContent />
    </Suspense>
  );
}
