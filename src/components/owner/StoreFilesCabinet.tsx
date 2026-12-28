import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  Lock,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import type { StoreDocumentFolder, StoreDocumentRecord } from '../../types';

interface StoreFilesCabinetProps {
  documents: StoreDocumentRecord[];
  onCreateDocument: (
    docData: Omit<StoreDocumentRecord, 'id' | 'ownerId' | 'createdAtLabel'>
  ) => Promise<void>;
  onUpdateDocument: (
    docId: string,
    patch: Partial<
      Pick<
        StoreDocumentRecord,
        | 'title'
        | 'folder'
        | 'referenceNumber'
        | 'expirationDate'
        | 'status'
        | 'notes'
        | 'sharedWithStaff'
      >
    >
  ) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
}

const FOLDERS: StoreDocumentFolder[] = [
  'Formation & Legal',
  'Tax & IRS/MO',
  'Payroll & Employee Files',
  'Wholesale Invoices',
  'Insurance & Leases',
  'Store Receipts & Banking',
  'SOPs & Training',
];

export const StoreFilesCabinet: React.FC<StoreFilesCabinetProps> = ({
  documents,
  onCreateDocument,
  onUpdateDocument,
  onDeleteDocument,
}) => {
  const [folderFilter, setFolderFilter] = useState<'All' | StoreDocumentFolder>('All');
  const [search, setSearch] = useState('');

  // New file state
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState<StoreDocumentFolder>('Formation & Legal');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [expirationDate, setExpirationDate] = useState('2027-12-31');
  const [status, setStatus] = useState<'active' | 'needs_renewal' | 'archived'>('active');
  const [notes, setNotes] = useState('');
  const [sharedWithStaff, setSharedWithStaff] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const filteredDocs = documents.filter((d) => {
    const folderOk = folderFilter === 'All' || d.folder === folderFilter;
    const q = search.trim().toLowerCase();
    const searchOk =
      !q ||
      d.title.toLowerCase().includes(q) ||
      d.fileName.toLowerCase().includes(q) ||
      d.referenceNumber.toLowerCase().includes(q) ||
      d.notes.toLowerCase().includes(q);
    return folderOk && searchOk;
  });

  const handleSaveFile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!title.trim()) {
      setError('Please enter a paperwork title.');
      return;
    }

    setUploading(true);
    try {
      let fileUrl = '';
      let mimeType = 'application/pdf';
      let fileSizeBytes = 0;
      let fileName = `${title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .slice(0, 40)}.pdf`;

      if (selectedFile) {
        const token = await auth.currentUser?.getIdToken();
        const resp = await fetch('/api/media/document', {
          method: 'POST',
          headers: {
            'Content-Type': selectedFile.type || 'application/octet-stream',
            'x-file-name': selectedFile.name,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: selectedFile,
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Could not upload file.');
        }
        fileUrl = data.url || '';
        mimeType = data.mimeType || selectedFile.type || 'application/pdf';
        fileSizeBytes = data.sizeBytes || selectedFile.size;
        fileName = selectedFile.name;
      }

      await onCreateDocument({
        title: title.trim(),
        folder,
        fileName,
        mimeType,
        fileSizeBytes,
        fileUrl,
        referenceNumber: referenceNumber.trim() || `REF-${Date.now().toString().slice(-5)}`,
        expirationDate: expirationDate.trim(),
        status,
        notes: notes.trim(),
        sharedWithStaff,
      });

      setTitle('');
      setReferenceNumber('');
      setNotes('');
      setSelectedFile(null);
      setNotice('Paperwork record archived safely inside the Store Filing Cabinet!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save paperwork record.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-[#0F1E3D] text-white rounded-sm p-6 sm:p-8 border border-[#C6A253]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#D8B665] font-semibold">
            Store Files & Paperwork Filing Cabinet
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1">
            All Legal, Tax, Payroll, Vendor & SOP Documents
          </h2>
          <p className="text-xs sm:text-sm text-[#DCE4F0] mt-1">
            Upload authentic PDF/image paperwork (up to 15 MB), track expiration renewals, and control which SOP/training files active employees can view.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="px-4 py-2 bg-[#16284F] border border-[#D8B665]/30 rounded-sm">
            <span className="text-[#D8B665] font-bold">{documents.length}</span> Archived Files
          </div>
          <div className="px-4 py-2 bg-[#16284F] border border-[#D8B665]/30 rounded-sm">
            <span className="text-amber-300 font-bold">
              {documents.filter((d) => d.status === 'needs_renewal').length}
            </span>{' '}
            Needs Renewal
          </div>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-sm p-3">
          {error}
        </p>
      )}
      {notice && (
        <div role="status" className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-sm p-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Upload & Archive Form */}
      <form
        onSubmit={handleSaveFile}
        className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4"
      >
        <h3 className="font-serif text-2xl text-[#0A1328] flex items-center gap-2">
          <Upload className="w-5 h-5 text-[#8A6D29]" />
          Upload or Register Store Paperwork
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Document Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., IRS W-9 Form, Lease Agreement, Q1 Supplier Invoice"
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Filing Folder
            </label>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value as StoreDocumentFolder)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            >
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as 'active' | 'needs_renewal' | 'archived')
              }
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            >
              <option value="active">Active & Current</option>
              <option value="needs_renewal">Needs Renewal</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Permit / Reference #
            </label>
            <input
              type="text"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              placeholder="EIN-..., MO-..., INV-..."
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Renewal / Expiration Date
            </label>
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Attach File (PDF, PNG, JPG, TXT, CSV)
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-[#23324D] file:mr-2 file:py-1.5 file:px-3 file:rounded-sm file:border-0 file:bg-[#0F1E3D] file:text-white file:text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="md:col-span-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (filing location, accountant contact, or renewal instructions)..."
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0A1328] cursor-pointer">
            <input
              type="checkbox"
              checked={sharedWithStaff}
              onChange={(e) => setSharedWithStaff(e.target.checked)}
              className="accent-[#0F1E3D]"
            />
            Share with Active Employees (SOPs/Handouts only)
          </label>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1E335E] disabled:opacity-60"
        >
          <Plus className="w-4 h-4 text-[#D8B665]" />
          {uploading ? 'Uploading & Archiving...' : 'Save to Filing Cabinet'}
        </button>
      </form>

      {/* Filter & Directory */}
      <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFolderFilter('All')}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold border ${
                folderFilter === 'All'
                  ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                  : 'bg-[#FAF7F2] text-[#23324D] border-[#D8D0C0]'
              }`}
            >
              All Folders ({documents.length})
            </button>
            {FOLDERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolderFilter(f)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold border ${
                  folderFilter === f
                    ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                    : 'bg-[#FAF7F2] text-[#23324D] border-[#D8D0C0]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#4D5A73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref #, filename, notes..."
              className="pl-8 pr-3 py-2 border border-[#D8D0C0] rounded-sm text-xs"
            />
          </div>
        </div>

        <div className="divide-y divide-[#EFE8DA]">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6D29]">
                    <FolderOpen className="w-3.5 h-3.5" />
                    {doc.folder}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm ${
                      doc.status === 'active'
                        ? 'bg-emerald-100 text-emerald-900'
                        : doc.status === 'needs_renewal'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {doc.status.replace('_', ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#4D5A73]">
                    {doc.sharedWithStaff ? (
                      <>
                        <Users className="w-3 h-3 text-emerald-700" />
                        Shared with Staff
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-[#8A6D29]" />
                        Owner Confidential
                      </>
                    )}
                  </span>
                </div>
                <h4 className="font-serif text-lg text-[#0A1328] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#0F1E3D]" />
                  {doc.title}
                </h4>
                <p className="text-xs text-[#4D5A73]">
                  File: {doc.fileName} · Ref: <strong>{doc.referenceNumber}</strong>
                  {doc.expirationDate ? ` · Expires/Renews: ${doc.expirationDate}` : ''}
                </p>
                {doc.notes && <p className="text-xs text-[#31415C]">{doc.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {doc.fileUrl && (
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open File
                  </a>
                )}
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateDocument(doc.id, {
                      sharedWithStaff: !doc.sharedWithStaff,
                    })
                  }
                  className="px-3 py-1.5 rounded-sm border border-[#D8D0C0] bg-[#FAF7F2] text-xs font-semibold text-[#0A1328]"
                >
                  {doc.sharedWithStaff ? 'Make Owner-Only' : 'Share SOP w/ Staff'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateDocument(doc.id, {
                      status: doc.status === 'needs_renewal' ? 'active' : 'needs_renewal',
                    })
                  }
                  className="px-3 py-1.5 rounded-sm border border-[#D8D0C0] bg-white text-xs font-semibold text-[#0A1328]"
                >
                  {doc.status === 'needs_renewal' ? 'Mark Renewed' : 'Flag Renewal'}
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteDocument(doc.id)}
                  aria-label={`Delete ${doc.title}`}
                  className="p-2 rounded-sm border border-rose-200 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
