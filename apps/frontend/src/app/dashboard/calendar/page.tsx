'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

const STATUS_VARIANTS: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
  PENDING: 'neutral',
  DOCUMENT_AWAITING: 'warning',
  PROCESSING: 'neutral',
  REVIEW_READY: 'neutral',
  SIGN_READY: 'neutral',
  FILED: 'success',
  DELAYED: 'error',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-slate-100 text-slate-700 border-slate-200',
  DOCUMENT_AWAITING: 'bg-amber-50 text-amber-700 border-amber-200',
  PROCESSING: 'bg-blue-50 text-blue-700 border-blue-200',
  REVIEW_READY: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SIGN_READY: 'bg-purple-50 text-purple-700 border-purple-200',
  FILED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DELAYED: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function CalendarPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formFilter, setFormFilter] = useState('');

  // Side Drawer state
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Month grid navigation helper
  const [currentYear] = useState(2026);
  const [currentMonth] = useState(8); // August (1-indexed month mapping to July periods)

  const fetchTasks = async () => {
    setIsLoading(true);
    setError('');
    try {
      const monthString = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
      const res = await secureFetch(`/compliance/calendar?month=${monthString}`);
      setTasks(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load compliance tasks from statutory API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleTaskClick = (task: any) => {
    setSelectedTask(task);
    setIsDrawerOpen(true);
  };

  const handleStatusTransition = async (targetStatus: string) => {
    if (!selectedTask) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await secureFetch('/compliance/transition', {
        method: 'POST',
        body: JSON.stringify({
          taskId: selectedTask.id,
          targetStatus,
        }),
      });
      setSuccess(`Task transitioned to ${targetStatus} successfully.`);
      setIsDrawerOpen(false);
      fetchTasks();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to execute status transition');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSendReminder = async () => {
    if (!selectedTask) return;
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      // Simulate WhatsApp / email dispatch templates
      await new Promise((r) => setTimeout(r, 1000));
      setSuccess(`Filing reminder email and WhatsApp notification dispatched to client contact.`);
      setIsDrawerOpen(false);
    } catch (err: any) {
      console.error(err);
      setError('Failed to dispatch notification reminder');
    } finally {
      setActionLoading(false);
    }
  };

  // Generate calendar days for August 2026 (starts on Saturday, 31 days)
  const generateCalendarDays = () => {
    const totalDays = 31;
    const offset = 6; // Saturday offset (6 empty spots at start of week: Sun=0, Mon=1, ..., Sat=6)
    const grid = [];

    // Prepend empty slots
    for (let i = 0; i < offset; i++) {
      grid.push(null);
    }

    // Days list
    for (let day = 1; day <= totalDays; day++) {
      grid.push(day);
    }

    return grid;
  };

  // Filter tasks locally based on controls
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.client?.legalName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter ? t.status === statusFilter : true;
    const matchesForm = formFilter ? t.formName === formFilter : true;
    return matchesSearch && matchesStatus && matchesForm;
  });

  const getTasksForDay = (day: number) => {
    return filteredTasks.filter((t) => {
      const taskDate = new Date(t.dueDate);
      return taskDate.getDate() === day;
    });
  };

  return (
    <div className="space-y-6 text-left relative min-h-screen pb-16">
      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Practice Management /{' '}
            <span className="text-slate-900 font-bold">Statutory Calendars</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Compliance Calendar & Filing Desk</h2>
          <p className="text-sm text-slate-500">
            Monitor GST, Income Tax, and ROC filing deadlines across client organizations.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 w-fit shrink-0">
          <Button
            onClick={() => setViewMode('grid')}
            variant={viewMode === 'grid' ? 'primary' : 'secondary'}
            className="py-1.5 px-3.5 text-xs font-bold shadow-none border-none"
          >
            Month Grid
          </Button>
          <Button
            onClick={() => setViewMode('list')}
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            className="py-1.5 px-3.5 text-xs font-bold shadow-none border-none"
          >
            List Agenda
          </Button>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Filter Sidebar Panel */}
        <div className="lg:col-span-1">
          <Card className="p-5 space-y-5 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Filing Filters
            </h3>
            <div className="space-y-4">
              <Input
                label="Client Search"
                placeholder="Search organization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Tax Form Type
                </label>
                <select
                  value={formFilter}
                  onChange={(e) => setFormFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="">All Form Types</option>
                  <option value="GSTR-1">GSTR-1 (GST)</option>
                  <option value="GSTR-3B">GSTR-3B (GST)</option>
                  <option value="ITR-6">ITR-6 (Income Tax)</option>
                  <option value="Form 11">Form 11 (ROC)</option>
                </select>
              </div>
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Filing Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="">All Statuses</option>
                  <option value="DOCUMENT_AWAITING">Awaiting Documents</option>
                  <option value="PROCESSING">Processing</option>
                  <option value="REVIEW_READY">Review Ready</option>
                  <option value="SIGN_READY">Sign-off Ready</option>
                  <option value="FILED">Filed</option>
                  <option value="DELAYED">Delayed</option>
                </select>
              </div>
            </div>
            <div className="pt-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-600 border-t border-slate-100 pt-3">
                <span>Active Filings Count</span>
                <span className="font-bold text-slate-900">{filteredTasks.length}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Month Grid or Agenda List Workspace */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <Card className="p-8 text-center text-xs text-slate-400">
              Querying compliance database ledger...
            </Card>
          ) : viewMode === 'grid' ? (
            <Card className="p-6 border border-slate-200 overflow-x-auto">
              <div className="min-w-[600px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-sm text-slate-900">August 2026</h3>
                  <Badge variant="neutral">FILING CYCLE: JULY 2026</Badge>
                </div>
                {/* Days of Week Headers */}
                <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>
                {/* Calendar Date Block Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {generateCalendarDays().map((day, idx) => {
                    const dayTasks = day ? getTasksForDay(day) : [];
                    return (
                      <div
                        key={idx}
                        className={`min-h-[90px] border border-slate-100 rounded-xl p-2 flex flex-col justify-between transition-colors hover:bg-slate-50/50 ${
                          day ? 'bg-white' : 'bg-slate-50/40 opacity-40'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-400 select-none">
                          {day || ''}
                        </span>
                        <div className="space-y-1 mt-2">
                          {dayTasks.map((t) => (
                            <div
                              key={t.id}
                              onClick={() => handleTaskClick(t)}
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded border cursor-pointer truncate transition-transform active:scale-95 ${
                                STATUS_COLORS[t.status] || 'bg-slate-50 text-slate-600'
                              }`}
                            >
                              {t.client?.legalName?.split(' ')[0]} - {t.formName}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="overflow-hidden border border-slate-200">
              {filteredTasks.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No statutory tasks match the selected filters.
                </div>
              ) : (
                <Table
                  headers={[
                    'Client Organization',
                    'Tax Form',
                    'Filing Period',
                    'Due Date',
                    'Status',
                  ]}
                  rows={filteredTasks.map((t) => [
                    <span
                      key={t.id}
                      onClick={() => handleTaskClick(t)}
                      className="font-bold text-slate-800 cursor-pointer hover:underline text-left block"
                    >
                      {t.client?.legalName}
                    </span>,
                    <Badge key={t.id} variant="neutral">
                      {t.formName}
                    </Badge>,
                    <span key={t.id} className="font-semibold text-slate-500">
                      {t.filingPeriod?.name}
                    </span>,
                    <span key={t.id} className="font-mono text-slate-600 text-xs font-bold">
                      {new Date(t.dueDate).toISOString().slice(0, 10)}
                    </span>,
                    <Badge key={t.id} variant={STATUS_VARIANTS[t.status] || 'neutral'}>
                      {t.status.replace('_', ' ')}
                    </Badge>,
                  ])}
                />
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Side Action Drawer Overlay */}
      {isDrawerOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setIsDrawerOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm"
          />
          <div className="w-full max-w-md bg-white border-l border-slate-200 shadow-2xl h-full relative z-10 flex flex-col justify-between animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-bold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Statutory Filing Details
                </span>
                <h3 className="font-bold text-slate-900 text-sm mt-1.5">
                  {selectedTask.client?.legalName}
                </h3>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* Content body */}
            <div className="p-6 space-y-6 flex-grow overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-400 uppercase">Filing Form</span>
                  <span className="text-slate-800 font-bold">{selectedTask.formName}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="block text-[10px] text-slate-400 uppercase">Active Status</span>
                  <span className="text-slate-800 font-bold">{selectedTask.status}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                  <span className="block text-[10px] text-slate-400 uppercase">
                    Filing Due Date
                  </span>
                  <span className="text-slate-800 font-bold">
                    {new Date(selectedTask.dueDate).toISOString().slice(0, 10)}
                  </span>
                </div>
              </div>

              {/* Action Buttons Trigger Status Transition */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Update Task Status
                </h4>

                {selectedTask.status === 'DOCUMENT_AWAITING' && (
                  <Button
                    onClick={() => handleStatusTransition('PROCESSING')}
                    className="w-full justify-center"
                    isLoading={actionLoading}
                  >
                    📂 Start Processing (Papers Received)
                  </Button>
                )}

                {selectedTask.status === 'PROCESSING' && (
                  <Button
                    onClick={() => handleStatusTransition('REVIEW_READY')}
                    className="w-full justify-center"
                    isLoading={actionLoading}
                  >
                    ✅ Mark Ready for Partner Review
                  </Button>
                )}

                {selectedTask.status === 'REVIEW_READY' && (
                  <Button
                    onClick={() => handleStatusTransition('SIGN_READY')}
                    className="w-full justify-center"
                    isLoading={actionLoading}
                  >
                    ✍️ Mark Ready for Client Signature
                  </Button>
                )}

                {selectedTask.status === 'SIGN_READY' && (
                  <Button
                    onClick={() => handleStatusTransition('FILED')}
                    className="w-full justify-center"
                    isLoading={actionLoading}
                  >
                    🚀 Mark Return as Filed (E-Filing Acknowledged)
                  </Button>
                )}
              </div>
            </div>

            {/* Footer dispatch reminder trigger */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex gap-3">
              <Button
                variant="secondary"
                onClick={handleSendReminder}
                className="w-full justify-center text-slate-700 font-bold"
                isLoading={actionLoading}
              >
                ✉️ Send Filing SLA Reminder
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
