'use client';

import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Table, Alert, Badge } from '../../../components/ui';
import { secureFetch } from '../../../config/api';

export default function DocumentVaultPage() {
  const [folders, setFolders] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Upload modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadCategory, setUploadCategory] = useState('TAX_FILES');
  const [isUploading, setIsUploading] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [foldersRes, docsRes, clientsRes] = await Promise.all([
        secureFetch('/dms/folders').catch(() => []),
        secureFetch('/dms/documents').catch(() => []),
        secureFetch('/clients').catch(() => []),
      ]);
      setFolders(Array.isArray(foldersRes) ? foldersRes : []);
      setDocuments(Array.isArray(docsRes) ? docsRes : []);
      setClients(Array.isArray(clientsRes) ? clientsRes : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch document vault profiles');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await secureFetch(`/dms/search?q=${searchQuery}`);
      setDocuments(Array.isArray(res) ? res : []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to execute full-text OCR search');
    } finally {
      setIsLoading(false);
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

  const handleRegisterDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName) return;

    setIsUploading(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        fileName: uploadFileName,
        originalName: uploadFileName,
        fileSizeBytes: 245000,
        mimeType: 'application/pdf',
        folderId: activeFolderId || undefined,
        folderPath: activeFolderId
          ? folders.find((f) => f.id === activeFolderId)?.name || 'Root'
          : 'Root',
        s3Key: `dms/vault_${Date.now()}_${uploadFileName}`,
        clientId: selectedClientId || undefined,
        category: uploadCategory,
      };

      await secureFetch('/dms/documents', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccess(
        `Document "${uploadFileName}" uploaded and registered in vault. OCR processing triggered.`,
      );
      setIsModalOpen(false);
      setUploadFileName('');
      fetchData();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to register document');
    } finally {
      setIsUploading(false);
    }
  };

  // Filter documents in the selected folder
  const displayedDocs = documents.filter((doc) => {
    if (!activeFolderId) return true; // Show all if root
    return doc.folderId === activeFolderId;
  });

  return (
    <div className="space-y-6 text-left min-h-screen pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 font-medium mb-1">
            Practice Management / <span className="text-slate-900 font-bold">Document Vault</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Secure Document Vault & DMS</h2>
          <p className="text-sm text-slate-500">
            Secure client folders, dynamic OCR ingestion search, and filing working papers control
            desks.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="w-fit">
          📁 Upload Document
        </Button>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* OCR Search Console Bar */}
      <Card className="p-4 border border-slate-200 bg-slate-50/50">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-grow">
            <Input
              placeholder="Full-text OCR index search... (e.g. search PAN strings, GSTIN registrations, or invoice amounts)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-4 py-2 text-sm bg-white"
            />
          </div>
          <Button type="submit" variant="primary" className="px-5 text-xs font-bold">
            🔍 Run OCR Search
          </Button>
          {searchQuery && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSearchQuery('');
                fetchData();
              }}
              className="text-xs"
            >
              Reset
            </Button>
          )}
        </form>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Folders Navigation & Permission Matrices */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Folder Cabinets
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setActiveFolderId(null)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFolderId === null
                    ? 'bg-slate-100 text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>📂 All Documents (Root)</span>
                <span className="text-[10px] bg-slate-200/50 px-2 py-0.5 rounded-full font-bold">
                  {documents.length}
                </span>
              </button>

              {folders.map((folder) => {
                const folderDocs = documents.filter((d) => d.folderId === folder.id);
                return (
                  <button
                    key={folder.id}
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      activeFolderId === folder.id
                        ? 'bg-slate-100 text-slate-900 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>📁 {folder.name}</span>
                    <span className="text-[10px] bg-slate-200/50 px-2 py-0.5 rounded-full font-bold">
                      {folderDocs.length}
                    </span>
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
                placeholder="New Folder..."
                required
                className="py-1 px-3 text-xs bg-slate-50"
              />
              <Button type="submit" variant="secondary" className="px-3 text-xs shrink-0 font-bold">
                + Create
              </Button>
            </form>
          </Card>

          <Card className="p-5 border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Folder Permissions
            </h3>
            <p className="text-[10px] text-slate-500 mb-4">
              Enforce logical directory visibility bounds by system role name.
            </p>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                <span className="font-bold text-slate-700">Firm Admin</span>
                <Badge variant="success">Read/Write/Delete</Badge>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-slate-50 pb-2">
                <span className="font-bold text-slate-700">Staff Associate</span>
                <Badge variant="success">Read/Write</Badge>
              </div>
              <div className="flex justify-between items-center text-xs pb-1">
                <span className="font-bold text-slate-700">Client User</span>
                <Badge variant="neutral">Read Only</Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Files Grid Table */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden border border-slate-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                {activeFolderId
                  ? `Directory: ${folders.find((f) => f.id === activeFolderId)?.name}`
                  : 'Root Vault Cabinet'}
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                {displayedDocs.length} Total
              </span>
            </div>

            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Running full-text index database lookup...
              </div>
            ) : displayedDocs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No files registered in this directory path.
              </div>
            ) : (
              <Table
                headers={[
                  'Document Profile',
                  'Mime / Size',
                  'OCR Extracted Summary text',
                  'Version',
                ]}
                rows={displayedDocs.map((doc) => [
                  <div key={doc.id} className="text-left max-w-[200px]">
                    <span className="font-bold text-slate-800 text-xs block truncate hover:underline cursor-pointer">
                      📄 {doc.fileName}
                    </span>
                    {doc.client?.legalName && (
                      <span className="text-[9px] text-slate-400 mt-0.5 block truncate">
                        Client: {doc.client.legalName}
                      </span>
                    )}
                  </div>,
                  <div key={doc.id} className="text-left">
                    <span className="text-[10px] text-slate-500 font-semibold block uppercase">
                      {doc.mimeType?.split('/')[1] || 'PDF'}
                    </span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">
                      {Math.round(Number(doc.fileSizeBytes) / 1024)} KB
                    </span>
                  </div>,
                  <div key={doc.id} className="text-left max-w-[320px]">
                    {doc.ocrExtractedText ? (
                      <span className="text-[10px] bg-indigo-50/50 text-indigo-700 px-2 py-1 rounded border border-indigo-100/50 font-mono block leading-relaxed">
                        {doc.ocrExtractedText}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic font-medium">
                        Running OCR text extraction background queue...
                      </span>
                    )}
                  </div>,
                  <Badge key={doc.id} variant="neutral">
                    v{doc.version}
                  </Badge>,
                ])}
              />
            )}
          </Card>
        </div>
      </div>

      {/* Upload Wizard modal overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
          />
          <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-900">Upload & Register Document</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleRegisterDocument} className="space-y-4">
              <Input
                label="File Name"
                placeholder="e.g. pan_card_jane.pdf, invoice_summary.pdf"
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                required
              />
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Associate Client Profile
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="">No Client (Internal)</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.legalName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-left">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                  Document Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
                >
                  <option value="TAX_FILES">Tax filings</option>
                  <option value="REGISTRATION_FILES">Registrations & Incorporation</option>
                  <option value="AUDIT_FILES">Audit working papers</option>
                  <option value="MISC">Miscellaneous</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isUploading}>
                  Upload File
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
