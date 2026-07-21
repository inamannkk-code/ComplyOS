'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

const CONNECTOR_METADATA: Record<string, { logo: string; description: string }> = {
  TALLY: {
    logo: '📊',
    description:
      'Export sales vouchers ledger records into standard Tally XML/JSON format structures.',
  },
  ZOHO_BOOKS: {
    logo: '🧾',
    description:
      'Synchronize customer profiles, invoices, and payment receipts with Zoho Books Cloud ledger.',
  },
  RAZORPAY: {
    logo: '💳',
    description: 'Razorpay Gateway webhook connector to handle auto-reconciliations on payments.',
  },
  WHATSAPP_BIZ: {
    logo: '💬',
    description:
      'Broadcast reminders and templates alerts to client contacts directly on WhatsApp.',
  },
};

export default function IntegrationsPage() {
  const [configs, setConfigs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await secureFetch('/integrations/configs');
      setConfigs(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch connector configuration states');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggle = async (id: string, currentStatus: boolean) => {
    setError('');
    setSuccess('');
    try {
      await secureFetch(`/integrations/configs/${id}/toggle`, {
        method: 'POST',
        body: JSON.stringify({ isActive: !currentStatus }),
      });
      setSuccess(`Connector status updated successfully.`);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update connector configuration');
    }
  };

  const handleTallyExport = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await secureFetch('/integrations/tally/export');
      // Simulate file download by dumping to UI logs
      console.log('Tally XML Export:', res);
      setSuccess(
        'Successfully generated Tally XML Vouchers sync dump. Dump logged in browser console.',
      );
    } catch (err: any) {
      console.error(err);
      setError('Failed to export Tally XML ledger');
    }
  };

  return (
    <div className="space-y-6 text-left min-h-screen pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="text-xs text-slate-500 font-medium mb-1">
          Settings / <span className="text-slate-900 font-bold">Integrations</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Integrations Gateway Hub</h2>
        <p className="text-sm text-slate-500">
          Activate third-party connectors, download ledger voucher formats, and edit API webhooks.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {isLoading ? (
        <div className="p-8 text-center text-xs text-slate-400">
          Loading active firm connector settings...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {configs.map((config) => {
            const meta = CONNECTOR_METADATA[config.serviceName] || {
              logo: '🔌',
              description: 'Manage connector keys.',
            };
            return (
              <Card
                key={config.id}
                className="p-5 border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-3xl">{meta.logo}</span>
                    <Badge variant={config.isActive ? 'success' : 'neutral'}>
                      {config.isActive ? 'Connected' : 'Inactive'}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{config.serviceName}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-6">{meta.description}</p>
                </div>
                <div className="flex gap-3 border-t border-slate-100 pt-4 mt-auto">
                  <Button
                    onClick={() => handleToggle(config.id, config.isActive)}
                    variant={config.isActive ? 'secondary' : 'primary'}
                    className="text-xs font-bold w-full justify-center"
                  >
                    {config.isActive ? '🔌 Disconnect' : '⚡ Connect'}
                  </Button>
                  {config.serviceName === 'TALLY' && (
                    <Button
                      onClick={handleTallyExport}
                      variant="ghost"
                      className="text-xs font-bold text-indigo-600 w-full justify-center border border-indigo-100"
                    >
                      📤 Export XML
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
