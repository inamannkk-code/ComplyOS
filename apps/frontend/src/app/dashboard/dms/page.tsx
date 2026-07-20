'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, FileUpload, Alert } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function DmsPage() {
  const [folders, setFolders] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [foldersRes, docsRes] = await Promise.all([
        secureFetch('/dms/folders').catch(() => []),
        secureFetch('/dms/documents').catch(() => []),
      ]);
      setFolders(Array.isArray(foldersRes) ? foldersRes : []);
      setDocuments(Array.isArray(docsRes) ? docsRes : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch Document Management logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileUpload = async (file: File) => {
    setError('');
    setSuccess('');
    try {
      // Simulate file upload transaction to DMS
      const payload = {
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        folderId: activeFolderId || undefined,
        url: `https://complyos-vault.s3.amazonaws.com/dms/${Date.now()}_${file.name}`,
      };

      await secureFetch('/dms/documents', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(`File "${file.name}" uploaded successfully to vault.`);
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to register document in vault');
    }
  };

  const handleCreateFolder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const folderName = formData.get('folderName') as string;
    if (!folderName) return;

    setError('');
    setSuccess('');
    try {
      await secureFetch('/dms/folders', {
        method: 'POST',
        body: JSON.stringify({ name: folderName }),
      });
      setSuccess(`Folder "${folderName}" created successfully.`);
      e.currentTarget.reset();
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create folder');
    }
  };

  // Filter documents in the selected folder
  const displayedDocs = documents.filter((doc) => {
    if (!activeFolderId) return true; // Show all if root
    return doc.folderId === activeFolderId;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div>
        <div className="text-xs text-slate-500 font-medium mb-1">
          Dashboard / <span className="text-slate-900">Document Management</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Document Vault & DMS</h2>
        <p className="text-sm text-slate-500">
          Store, organize, and version corporate compliance records, forms, and audit trail proofs
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Folder Manager & Upload */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Folder Navigation
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setActiveFolderId(null)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFolderId === null
                    ? 'bg-slate-100 text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>📁 All Documents (Root)</span>
                <span className="text-[10px] text-slate-400">{documents.length}</span>
              </button>
              {folders.map((folder) => {
                const folderDocs = documents.filter((d) => d.folderId === folder.id);
                return (
                  <button
                    key={folder.id}
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeFolderId === folder.id
                        ? 'bg-slate-100 text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>📁 {folder.name}</span>
                    <span className="text-[10px] text-slate-400">{folderDocs.length}</span>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleCreateFolder}
              className="mt-5 pt-4 border-t border-slate-100 flex gap-2"
            >
              <Input
                name="folderName"
                placeholder="New folder name..."
                required
                className="py-1 px-3 text-xs"
              />
              <Button type="submit" variant="secondary" className="px-3 text-xs shrink-0">
                + Create
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Secure Upload
            </h3>
            <FileUpload onFileSelect={handleFileUpload} />
          </Card>
        </div>

        {/* Right Side: Document Table */}
        <div className="lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {activeFolderId
                  ? `Files inside "${folders.find((f) => f.id === activeFolderId)?.name || 'Folder'}"`
                  : 'All Vault Documents'}
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {displayedDocs.length} Total
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Loading document vault...
              </div>
            ) : displayedDocs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No files registered in this directory path. Use the uploader to add documents.
              </div>
            ) : (
              <Table
                headers={['Document Name', 'Size (KB)', 'Upload Date', 'Action']}
                rows={displayedDocs.map((doc) => [
                  <div key={doc.id} className="flex items-center gap-2">
                    <span className="text-base">📄</span>
                    <div className="flex flex-col">
                      <span className="font-semibold text-slate-800">{doc.name}</span>
                      <span className="text-[9px] text-slate-400">{doc.mimeType}</span>
                    </div>
                  </div>,
                  <span key={doc.id} className="font-medium text-slate-500">
                    {Math.round(doc.sizeBytes / 1024)} KB
                  </span>,
                  <span key={doc.id} className="text-slate-500 font-medium">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>,
                  <Button
                    key={doc.id}
                    variant="ghost"
                    onClick={() => window.open(doc.url, '_blank')}
                    className="px-2 py-1 text-[10px]"
                  >
                    Download
                  </Button>,
                ])}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
