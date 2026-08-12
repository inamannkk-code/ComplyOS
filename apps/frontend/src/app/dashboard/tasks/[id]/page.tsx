'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Card, Button, Badge, Alert, Select } from '../../../../components/ui';
import { secureFetch } from '../../../../config/api';

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const taskId = resolvedParams.id;

  const [task, setTask] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [status, setStatus] = useState('OPEN');
  const [priority, setPriority] = useState('MEDIUM');

  const fetchTaskDetails = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await secureFetch(`/tasks/${taskId}`);
      setTask(data);
      if (data) {
        setStatus(data.status || 'OPEN');
        setPriority(data.priority || 'MEDIUM');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load task details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  const handleUpdateStatus = async (newStatus: string) => {
    setIsUpdating(true);
    setError('');
    setSuccess('');
    try {
      await secureFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setStatus(newStatus);
      setSuccess(`Task status transitioned to ${newStatus}`);
      fetchTaskDetails();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update task status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdatePriority = async (newPriority: string) => {
    setIsUpdating(true);
    setError('');
    setSuccess('');
    try {
      await secureFetch(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ priority: newPriority }),
      });
      setPriority(newPriority);
      setSuccess(`Task priority updated to ${newPriority}`);
      fetchTaskDetails();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update task priority');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm(`Are you sure you want to delete task "${task?.title}"?`)) return;
    try {
      await secureFetch(`/tasks/${taskId}`, { method: 'DELETE' });
      setSuccess('Task deleted successfully.');
      setTimeout(() => (window.location.href = '/dashboard/tasks'), 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete task');
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-slate-400">Retrieving task #{taskId}...</div>
    );
  }

  if (error || !task) {
    return (
      <div className="space-y-4 text-left p-6">
        <Alert variant="error">{error || 'Task record not found.'}</Alert>
        <Link
          href="/dashboard/tasks"
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          &larr; Back to Tasks Desk
        </Link>
      </div>
    );
  }

  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';

  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Link href="/dashboard/tasks" className="hover:text-slate-900 transition-colors">
            Tasks Desk
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-bold">{task.title}</span>
        </div>
        <Link
          href="/dashboard/tasks"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white px-3 py-1.5 rounded-lg shadow-sm"
        >
          &larr; Back to Tasks Desk
        </Link>
      </div>

      {success && <Alert variant="success">{success}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      <Card className="p-6 border border-slate-200 bg-white shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
              {isOverdue && <Badge variant="error">OVERDUE</Badge>}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Created on {new Date(task.createdAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="danger" size="sm" onClick={handleDeleteTask}>
              Delete Task
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Execution Overview
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/60">
              {task.description || 'No detailed instructions provided for this task.'}
            </p>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Associated Client Organization:</dt>
                <dd className="font-semibold text-slate-900">
                  {task.client ? (
                    <Link
                      href={`/dashboard/clients/${task.client.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {task.client.legalName || task.client.name}
                    </Link>
                  ) : (
                    'Internal Firm Task'
                  )}
                </dd>
              </div>

              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Assigned Staff Associate:</dt>
                <dd className="font-semibold text-slate-800">
                  {task.assignee
                    ? `${task.assignee.firstName || ''} ${task.assignee.lastName || ''}`.trim() ||
                      task.assignee.email
                    : 'Unassigned'}
                </dd>
              </div>

              <div className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-500">Target Due Date:</dt>
                <dd
                  className={`font-mono font-bold ${isOverdue ? 'text-red-600' : 'text-slate-800'}`}
                >
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4 bg-slate-50/50 p-5 rounded-2xl border border-slate-200/60">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Status & Priority Controls
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Task Execution Status
                </label>
                <Select
                  value={status}
                  onChange={(e) => handleStatusChangeDirect(e.target.value)}
                  disabled={isUpdating}
                  options={[
                    { value: 'OPEN', label: 'OPEN - Pending Action' },
                    { value: 'IN_PROGRESS', label: 'IN PROGRESS - Under Audit' },
                    { value: 'REVIEW', label: 'REVIEW - Partner Verification' },
                    { value: 'COMPLETED', label: 'COMPLETED - Closed' },
                  ]}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Priority Rating
                </label>
                <Select
                  value={priority}
                  onChange={(e) => handlePriorityChangeDirect(e.target.value)}
                  disabled={isUpdating}
                  options={[
                    { value: 'LOW', label: 'LOW Priority' },
                    { value: 'MEDIUM', label: 'MEDIUM Priority' },
                    { value: 'HIGH', label: 'HIGH Priority' },
                    { value: 'URGENT', label: 'URGENT Priority' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );

  function handleStatusChangeDirect(val: string) {
    handleUpdateStatus(val);
  }

  function handlePriorityChangeDirect(val: string) {
    handleUpdatePriority(val);
  }
}
