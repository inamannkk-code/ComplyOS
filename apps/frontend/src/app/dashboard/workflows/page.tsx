'use client';

import React, { useState, useEffect } from 'react';
import { Card, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

const COLUMNS = [
  { id: 'DOCUMENT_AWAITING', title: 'Awaiting Docs', color: 'border-amber-200 bg-amber-50/20' },
  { id: 'PROCESSING', title: 'Processing', color: 'border-blue-200 bg-blue-50/20' },
  { id: 'REVIEW_READY', title: 'Review Room', color: 'border-indigo-200 bg-indigo-50/20' },
  { id: 'SIGN_READY', title: 'Sign-off Pending', color: 'border-purple-200 bg-purple-50/20' },
  { id: 'FILED', title: 'Filed (Complete)', color: 'border-emerald-200 bg-emerald-50/20' },
];

export default function WorkflowsPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTasks = async () => {
    setIsLoading(true);
    setError('');
    try {
      // Fetch August 2026 filings (our demo seeded tasks)
      const res = await secureFetch('/compliance/calendar?month=2026-08');
      setTasks(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch active workflows from db');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    if (task.status === targetStatus) return;

    setError('');
    setSuccess('');

    try {
      // Call state machine transition API
      await secureFetch('/compliance/transition', {
        method: 'POST',
        body: JSON.stringify({
          taskId,
          targetStatus,
        }),
      });

      setSuccess(
        `Filing transition for ${task.client?.legalName} updated to ${targetStatus} successfully.`,
      );
      fetchTasks();
    } catch (err: any) {
      console.error(err);
      setError(err.message || `Status transition not permitted by strict state sequence.`);
    }
  };

  const getDaysLeft = (dueDateStr: string) => {
    const dueDate = new Date(dueDateStr);
    const today = new Date('2026-08-01'); // Fixed current simulation date
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16">
      {/* Header */}
      <div>
        <div className="text-xs text-slate-500 font-medium mb-1">
          Practice Management / <span className="text-slate-900 font-bold">Filing Workflows</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Workflows Kanban Console</h2>
        <p className="text-sm text-slate-500">
          Drag and drop compliance filings to transition statuses under strict multi-tenant audit
          verification rules.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {isLoading ? (
        <Card className="p-8 text-center text-xs text-slate-400">
          Querying workflow stages data...
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto min-h-[500px]">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`border rounded-2xl p-4 flex flex-col gap-3 min-w-[200px] transition-colors ${col.color}`}
              >
                <div className="flex justify-between items-center border-b border-slate-200/50 pb-2">
                  <h4 className="font-bold text-xs text-slate-900 tracking-wide uppercase">
                    {col.title}
                  </h4>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex-grow space-y-3">
                  {columnTasks.length === 0 ? (
                    <div className="text-[10px] text-slate-400 text-center py-6 select-none">
                      Drag tasks here
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const daysLeft = getDaysLeft(task.dueDate);
                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing transition-all space-y-2.5 hover:-translate-y-0.5"
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded font-bold border border-slate-100">
                              {task.formName}
                            </span>
                            <span
                              className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                                daysLeft <= 10
                                  ? 'bg-rose-50 text-rose-600 border border-rose-100'
                                  : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              }`}
                            >
                              {daysLeft} days left
                            </span>
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-800 text-[11px] leading-tight">
                              {task.client?.legalName}
                            </h5>
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t border-slate-100/50 text-[10px]">
                            <span className="text-slate-400 font-semibold">August Filing</span>
                            <div className="w-5 h-5 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-[8px]">
                              JD
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
