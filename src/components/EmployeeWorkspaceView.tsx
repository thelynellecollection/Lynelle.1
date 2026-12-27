import { useState, type FormEvent } from 'react';
import { Briefcase, ClipboardCheck, LogOut, PackageCheck, UserCheck } from 'lucide-react';
import type {
  EmployeeAccountRecord,
  KnowledgeNote,
  OrderRecord,
  ViewRoute,
} from '../types';

interface EmployeeWorkspaceViewProps {
  brandName: string;
  employee: EmployeeAccountRecord;
  orders: OrderRecord[];
  knowledgeNotes: KnowledgeNote[];
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  onSubmitDraftNote: (input: {
    topic: string;
    title: string;
    content: string;
    audience: 'customer' | 'employee' | 'both';
  }) => Promise<void>;
  onUpdateMyProfile: (displayName: string, shiftNote: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

type EmployeeTab = 'fulfillment' | 'care' | 'pass';

const PASS_LABELS: Record<EmployeeAccountRecord['accessTier'], string> = {
  associate_pass: 'Associate Team Pass',
  lead_pass: 'Lead Associate Seat',
  training_pass: 'Training & SOP Pass',
};

export function EmployeeWorkspaceView({
  brandName,
  employee,
  orders,
  knowledgeNotes,
  onUpdateOrderStatus,
  onSubmitDraftNote,
  onUpdateMyProfile,
  onSignOut,
  onNavigate,
}: EmployeeWorkspaceViewProps) {
  const [tab, setTab] = useState<EmployeeTab>('fulfillment');
  const [noteTopic, setNoteTopic] = useState('Fulfillment & Care');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteAudience, setNoteAudience] = useState<'customer' | 'employee' | 'both'>('both');
  const [noteError, setNoteError] = useState('');
  const [noteSaved, setNoteSaved] = useState('');

  const [displayName, setDisplayName] = useState(employee.displayName);
  const [shiftNote, setShiftNote] = useState(employee.shiftNote);
  const [profileSaved, setProfileSaved] = useState('');

  const handleNoteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNoteError('');
    setNoteSaved('');
    if (noteTitle.trim().length < 3 || noteContent.trim().length < 10) {
      setNoteError('Please enter a short title (3+ chars) and note content (10+ chars).');
      return;
    }
    await onSubmitDraftNote({
      topic: noteTopic.trim() || 'Fulfillment & Care',
      title: noteTitle.trim(),
      content: noteContent.trim(),
      audience: noteAudience,
    });
    setNoteTitle('');
    setNoteContent('');
    setNoteSaved('Draft note submitted for Owner review.');
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileSaved('');
    if (displayName.trim().length < 1) return;
    await onUpdateMyProfile(displayName.trim().slice(0, 80), shiftNote.trim().slice(0, 200));
    setProfileSaved('Profile saved.');
  };

  return (
    <section className="max-w-[1200px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-8">
      <div className="bg-[#0B1628] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            {brandName} · Employee Operations Portal
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-medium">
            {employee.displayName} — {employee.department}
          </h1>
          <p className="text-xs text-[#CBD3DF]">
            {PASS_LABELS[employee.accessTier]} · Verified Staff Access (Owner finances, taxes, CMS, and subscriber controls remain private)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-4 py-2 text-xs font-medium border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:bg-[#13233A] cursor-pointer"
          >
            View Customer Site
          </button>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#D4D8E2] pb-4">
        {(
          [
            ['fulfillment', 'Order Fulfillment Queue', PackageCheck],
            ['care', 'Client Care & SOP Notes', ClipboardCheck],
            ['pass', 'My Employee Pass', UserCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-sm border cursor-pointer ${
              tab === id
                ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'fulfillment' && (
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            Order Fulfillment Queue
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-[#4A576B]">
              No customer orders waiting for fulfillment right now.
            </p>
          ) : (
            <div className="divide-y divide-[#ECEEF2]">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#4A576B]">
                      {order.id} · {order.customerName} · {order.itemCount} item(s)
                    </p>
                    <p className="text-sm font-medium text-[#0D1829]">{order.summary}</p>
                  </div>
                  <select
                    aria-label={`Fulfillment status for ${order.id}`}
                    value={order.status}
                    onChange={(e) =>
                      void onUpdateOrderStatus(order.id, e.target.value as OrderRecord['status'])
                    }
                    className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs font-medium text-[#0D1829] shrink-0"
                  >
                    <option value="confirmed">confirmed</option>
                    <option value="preparing">preparing</option>
                    <option value="shipped">shipped</option>
                    <option value="completed">completed</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'care' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleNoteSubmit}
            className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
          >
            <h2 className="font-display text-2xl font-medium text-[#0D1829]">
              Submit Care / SOP Draft
            </h2>
            <p className="text-xs text-[#4A576B]">
              Drafts are saved as pending until the Owner reviews and approves them.
            </p>
            <input
              type="text"
              value={noteTopic}
              onChange={(e) => setNoteTopic(e.target.value)}
              placeholder="Topic"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Short title"
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            <select
              value={noteAudience}
              onChange={(e) =>
                setNoteAudience(e.target.value as 'customer' | 'employee' | 'both')
              }
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            >
              <option value="both">Both staff & customers</option>
              <option value="employee">Internal staff SOP</option>
              <option value="customer">Customer care guide</option>
            </select>
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write the procedure or client care tip..."
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            {noteError && <p className="text-xs text-[#9B2C2C]">{noteError}</p>}
            {noteSaved && <p className="text-xs text-[#1D5C4B]">{noteSaved}</p>}
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Submit Draft for Owner Review
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <h2 className="font-display text-2xl font-medium text-[#0D1829]">
              Care Guides & Team SOPs
            </h2>
            <div className="divide-y divide-[#ECEEF2]">
              {knowledgeNotes.map((note) => (
                <div key={note.id} className="py-3.5 space-y-1">
                  <p className="text-xs text-[#4A576B]">
                    {note.topic} · {note.approved ? 'Approved' : 'Pending Owner review'}
                  </p>
                  <p className="text-sm font-medium text-[#0D1829]">{note.title}</p>
                  <p className="text-xs text-[#4A576B]">{note.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'pass' && (
        <form
          onSubmit={handleProfileSave}
          className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 max-w-xl space-y-4"
        >
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            My Employee Pass
          </h2>
          <dl className="divide-y divide-[#ECEEF2] text-xs mb-4">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Google Email</dt>
              <dd className="font-mono text-[#0D1829]">{employee.email}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Department</dt>
              <dd className="font-medium text-[#0D1829]">{employee.department}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-[#4A576B]">Access Pass</dt>
              <dd className="font-medium text-[#846427]">{PASS_LABELS[employee.accessTier]}</dd>
            </div>
          </dl>
          <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
            Display Name
            <input
              type="text"
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#0D1829]">
            Shift / Availability Note
            <input
              type="text"
              maxLength={200}
              value={shiftNote}
              onChange={(e) => setShiftNote(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-normal"
            />
          </label>
          {profileSaved && <p className="text-xs text-[#1D5C4B]">{profileSaved}</p>}
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      )}
    </section>
  );
}
