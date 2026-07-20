'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function CommunicationPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formName, setFormName] = useState('');
  const [formChannel, setFormChannel] = useState('EMAIL');
  const [formContent, setFormContent] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [convRes, tempRes] = await Promise.all([
        secureFetch('/communication/conversations').catch(() => []),
        secureFetch('/communication/templates').catch(() => []),
      ]);
      setConversations(Array.isArray(convRes) ? convRes : []);
      setTemplates(Array.isArray(tempRes) ? tempRes : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch communications metrics');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: formName,
        channel: formChannel,
        content: formContent,
        subject: formChannel === 'EMAIL' ? `Alert: ${formName}` : undefined,
      };

      await secureFetch('/communication/templates', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`Communication template "${formName}" created successfully.`);
      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create template');
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormChannel('EMAIL');
    setFormContent('');
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Dashboard / <span className="text-slate-900">Communications</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Communication & Alert Dispatcher</h2>
          <p className="text-sm text-slate-500">
            Dispatch bulk tax reminders, WhatsApp notifications, and automated billing alerts to
            clients.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="w-fit"
        >
          + Add Alert Template
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Template Registry */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Registered Alert Templates
            </h3>
            {isLoading ? (
              <p className="text-xs text-slate-400">Loading templates...</p>
            ) : templates.length === 0 ? (
              <p className="text-xs text-slate-400">No communication templates registered.</p>
            ) : (
              <div className="space-y-3">
                {templates.map((temp) => (
                  <div
                    key={temp.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-xs"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-800">{temp.name}</span>
                      <Badge variant="neutral">{temp.channel}</Badge>
                    </div>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                      {temp.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right column: Conversation logs & simulation */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Outgoing Dispatch Logs
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {conversations.length} Active Dispatches
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading conversations...</div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No dispatch logs available. Dispatch a template reminder to log actions.
              </div>
            ) : (
              <Table
                headers={[
                  'Recipient Account',
                  'Filing Category',
                  'Delivery Channel',
                  'Last Active',
                ]}
                rows={conversations.map((conv) => [
                  <div key={conv.id} className="text-xs">
                    <p className="font-bold text-slate-800">{conv.clientName || 'Acme Client'}</p>
                    <p className="text-[9px] text-slate-400">
                      {conv.clientEmail || 'noreply@client.com'}
                    </p>
                  </div>,
                  <Badge key={conv.id} variant="neutral">
                    {conv.category || 'TAX_ALERT'}
                  </Badge>,
                  <Badge key={conv.id} variant="success">
                    {conv.channel || 'EMAIL'}
                  </Badge>,
                  <span key={conv.id} className="text-slate-500 font-semibold text-xs">
                    {new Date(conv.updatedAt).toLocaleDateString()}
                  </span>,
                ])}
              />
            )}
          </Card>
        </div>
      </div>

      {/* Template Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900">Create Alert Template</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <Input
                label="Template Name (e.g. GSTR_RECON_REMINDER)"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Delivery Channel
                </label>
                <select
                  value={formChannel}
                  onChange={(e) => setFormChannel(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="EMAIL">Email SMTP</option>
                  <option value="WHATSAPP">WhatsApp Cloud API</option>
                  <option value="SMS">Twilio SMS</option>
                </select>
              </div>
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Content Template
                </label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  required
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                  placeholder="Dear {{clientName}}, GSTR filing is due on..."
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Template</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
