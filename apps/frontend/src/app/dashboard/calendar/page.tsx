'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function CalendarPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formTitle, setFormTitle] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('MEETING');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await secureFetch('/calendar/events');
      setEvents(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch schedule events from calendar API');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        title: formTitle,
        description: formDesc || undefined,
        startTime: new Date(formDate).toISOString(),
        endTime: new Date(new Date(formDate).getTime() + 60 * 60 * 1000).toISOString(), // 1 hour later
        category: formCategory,
        status: 'CONFIRMED',
      };

      await secureFetch('/calendar/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Calendar event "${formTitle}" scheduled successfully.`);
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create calendar event');
    }
  };

  const resetForm = () => {
    setFormTitle('');
    setFormDate('');
    setFormDesc('');
    setFormCategory('MEETING');
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Calendar Agenda</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Meetings & Deadlines Agenda</h2>
          <p className="text-sm text-slate-500">
            Coordinate tax audits, client calls, regulatory dates, and internal team meetings.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + Schedule Event
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Overview & Mini Calendar agenda list */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Schedule Overview
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-600">Client Reviews</span>
                <span className="text-xs font-bold text-slate-800">
                  {events.filter((e) => e.category === 'MEETING').length}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-600">Filing Dates</span>
                <span className="text-xs font-bold text-slate-800">
                  {events.filter((e) => e.category === 'FILING').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-600">Task Deadlines</span>
                <span className="text-xs font-bold text-slate-800">
                  {events.filter((e) => e.category === 'TASK_DEADLINE').length}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right column: Dynamic Agenda List */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Upcoming Agenda Events
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {events.length} Events Scheduled
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading agenda events...</div>
            ) : events.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No events scheduled. Use the scheduler button to add meetings or deadlines.
              </div>
            ) : (
              <Table
                headers={['Event Details', 'Category', 'Scheduled Date', 'Status']}
                rows={events.map((event) => [
                  <div key={event.id} className="text-left">
                    <p className="font-semibold text-slate-800 text-xs">{event.title}</p>
                    {event.description && (
                      <p className="text-[10px] text-slate-500 mt-0.5">{event.description}</p>
                    )}
                  </div>,
                  <Badge key={event.id} variant="neutral">
                    {event.category}
                  </Badge>,
                  <span key={event.id} className="text-slate-500 font-semibold text-xs">
                    {new Date(event.startTime).toLocaleString()}
                  </span>,
                  <Badge
                    key={event.id}
                    variant={event.status === 'CONFIRMED' ? 'success' : 'warning'}
                  >
                    {event.status}
                  </Badge>,
                ])}
              />
            )}
          </Card>
        </div>
      </div>

      {/* Scheduler Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900">Schedule Agenda Event</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <Input
                label="Event Title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Date & Time"
                  type="datetime-local"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                />
                <div className="text-left">
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                  >
                    <option value="MEETING">Meeting</option>
                    <option value="FILING">Filing Date</option>
                    <option value="TASK_DEADLINE">Task Deadline</option>
                  </select>
                </div>
              </div>
              <Input
                label="Description / Meeting Link"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
              />
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Event</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
