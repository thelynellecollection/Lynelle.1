import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Archive,
  ExternalLink,
  Inbox,
  Mail,
  PenSquare,
  Send,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  SiteContent,
  StoreEmail,
  StoreEmailCategory,
  StoreEmailFolder,
} from '../../types';

interface OwnerStoreEmailDeskProps {
  siteContent: SiteContent;
  emails: StoreEmail[];
  onSaveSiteContent: (next: SiteContent) => Promise<void>;
  onCreateEmail: (email: Omit<StoreEmail, 'id'>) => Promise<void>;
  onUpdateEmail: (
    emailId: string,
    patch: Partial<Pick<StoreEmail, 'folder' | 'read'>>
  ) => Promise<void>;
  onDeleteEmail: (emailId: string) => Promise<void>;
}

const FOLDERS: Array<{ id: StoreEmailFolder; label: string }> = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'sent', label: 'Sent' },
  { id: 'draft', label: 'Drafts' },
  { id: 'archived', label: 'Archived' },
];

const CATEGORY_LABELS: Record<StoreEmailCategory, string> = {
  customer_inquiry: 'Customer Inquiry',
  styling_request: 'Virtual Styling',
  return_exchange: 'Return / Exchange',
  gift_card: 'E-Gift Card',
  wholesale: 'Wholesale Trade',
  newsletter: 'VIP Dispatch',
};

export function OwnerStoreEmailDesk({
  siteContent,
  emails,
  onSaveSiteContent,
  onCreateEmail,
  onUpdateEmail,
  onDeleteEmail,
}: OwnerStoreEmailDeskProps) {
  const [activeFolder, setActiveFolder] = useState<StoreEmailFolder>('inbox');
  const [selectedId, setSelectedId] = useState<string | null>(emails[0]?.id ?? null);
  const [composing, setComposing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Store email address & signature settings
  const [emailAddressDraft, setEmailAddressDraft] = useState(siteContent.storeEmailAddress);
  const [signatureDraft, setSignatureDraft] = useState(siteContent.storeEmailSignature);

  // Reply / Compose state
  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<StoreEmailCategory>('customer_inquiry');
  const [body, setBody] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [draftingAi, setDraftingAi] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setEmailAddressDraft(siteContent.storeEmailAddress);
    setSignatureDraft(siteContent.storeEmailSignature);
  }, [siteContent.storeEmailAddress, siteContent.storeEmailSignature]);

  const folderEmails = useMemo(
    () => emails.filter((e) => e.folder === activeFolder),
    [emails, activeFolder]
  );

  const selectedEmail =
    folderEmails.find((e) => e.id === selectedId) ?? folderEmails[0] ?? null;

  const unreadCount = emails.filter((e) => e.folder === 'inbox' && !e.read).length;

  const handleSaveEmailSettings = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!emailAddressDraft.includes('@')) {
      setErrorMessage('Please enter a valid store email address.');
      return;
    }
    await onSaveSiteContent({
      ...siteContent,
      storeEmailAddress: emailAddressDraft.trim(),
      storeEmailSignature: signatureDraft.trim(),
    });
    setStatusMessage('Store email address and signature saved.');
    setShowSettings(false);
  };

  const handleSelectEmail = (item: StoreEmail) => {
    setComposing(false);
    setSelectedId(item.id);
    setReplyBody('');
    setStatusMessage('');
    setErrorMessage('');
    if (!item.read) {
      void onUpdateEmail(item.id, { read: true });
    }
  };

  const handleAiDraftReply = async () => {
    if (!selectedEmail) return;
    setDraftingAi(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const resp = await fetch('/api/assistant/draft-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromName: selectedEmail.fromName,
          subject: selectedEmail.subject,
          incomingBody: selectedEmail.body,
          instruction:
            'Write a warm, helpful, luxury boutique reply addressing every detail clearly and graciously.',
          voicePersona: {
            assistantName: siteContent.assistantName,
            ownerPersonalityBio: siteContent.ownerPersonalityBio,
            signaturePhrases: siteContent.signaturePhrases,
          },
          storeEmailSignature: siteContent.storeEmailSignature,
        }),
      });
      const data = (await resp.json()) as { subject?: string; body?: string; error?: string };
      if (!resp.ok || !data.body) {
        setErrorMessage(data.error || 'Could not draft AI reply right now.');
        return;
      }
      setReplyBody(data.body);
      setStatusMessage('Drafted reply in your founder voice. Review and click Send Reply.');
    } catch {
      setErrorMessage('Could not reach AI email drafter.');
    } finally {
      setDraftingAi(false);
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEmail) return;
    if (replyBody.trim().length < 5) {
      setErrorMessage('Please write a short reply before sending.');
      return;
    }
    setErrorMessage('');
    await onCreateEmail({
      folder: 'sent',
      category: selectedEmail.category,
      fromName: 'The Lynelle Collection · S.S. Whitmins',
      fromEmail: siteContent.storeEmailAddress,
      toEmail: selectedEmail.fromEmail,
      subject: selectedEmail.subject.startsWith('Re:')
        ? selectedEmail.subject
        : `Re: ${selectedEmail.subject}`,
      body: replyBody.trim(),
      read: true,
      aiDrafted: true,
      createdAtLabel: 'Just now',
    });
    setReplyBody('');
    setStatusMessage(`Reply sent to ${selectedEmail.fromEmail} and filed in Sent.`);
  };

  const handleAiCompose = async () => {
    if (aiPrompt.trim().length < 5) {
      setErrorMessage('Describe the email you want your AI assistant to write in your voice.');
      return;
    }
    setDraftingAi(true);
    setErrorMessage('');
    try {
      const resp = await fetch('/api/assistant/draft-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: aiPrompt.trim(),
          voicePersona: {
            assistantName: siteContent.assistantName,
            ownerPersonalityBio: siteContent.ownerPersonalityBio,
            signaturePhrases: siteContent.signaturePhrases,
          },
          storeEmailSignature: siteContent.storeEmailSignature,
        }),
      });
      const data = (await resp.json()) as { subject?: string; body?: string; error?: string };
      if (!resp.ok || !data.body) {
        setErrorMessage(data.error || 'Could not draft email.');
        return;
      }
      if (data.subject) setSubject(data.subject);
      setBody(data.body);
      setStatusMessage('Email drafted in your voice.');
    } catch {
      setErrorMessage('Could not reach AI email drafter.');
    } finally {
      setDraftingAi(false);
    }
  };

  const handleSubmitCompose = async (folder: 'sent' | 'draft') => {
    setErrorMessage('');
    if (!toEmail.includes('@') || subject.trim().length < 2 || body.trim().length < 5) {
      setErrorMessage('Please enter a recipient email, subject, and message body.');
      return;
    }
    await onCreateEmail({
      folder,
      category,
      fromName: 'The Lynelle Collection · S.S. Whitmins',
      fromEmail: siteContent.storeEmailAddress,
      toEmail: toEmail.trim(),
      subject: subject.trim(),
      body: body.trim(),
      read: true,
      aiDrafted: Boolean(aiPrompt.trim()),
      createdAtLabel: 'Just now',
    });
    setToEmail('');
    setSubject('');
    setBody('');
    setAiPrompt('');
    setComposing(false);
    setActiveFolder(folder);
    setStatusMessage(
      folder === 'sent' ? 'Email sent from your store account.' : 'Saved to Store Drafts.'
    );
  };

  return (
    <div className="bg-white border border-[#D4D8E2] rounded-sm overflow-hidden">
      {/* Top Mailbox Bar */}
      <div className="px-6 py-5 bg-[#080E17] text-[#F7F2E7] border-b border-[#C9A96E]/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            Built-In Store Email Account
          </p>
          <h2 className="font-display text-2xl font-medium text-[#F7F2E7] mt-0.5">
            {siteContent.storeEmailAddress}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setComposing(true);
              setStatusMessage('');
              setErrorMessage('');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
            Compose Email
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm hover:bg-[#193055] cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
            Address & Signature
          </button>
        </div>
      </div>

      {showSettings && (
        <form
          onSubmit={handleSaveEmailSettings}
          className="p-5 bg-[#F7F7F9] border-b border-[#D4D8E2] grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">
              Store Email Address
            </label>
            <input
              type="email"
              value={emailAddressDraft}
              onChange={(e) => setEmailAddressDraft(e.target.value)}
              className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-medium text-[#4A576B] mb-1">
              Automatic Email Signature
            </label>
            <input
              type="text"
              value={signatureDraft}
              onChange={(e) => setSignatureDraft(e.target.value)}
              className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2 px-4 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {/* Folder Strip */}
      <div className="px-6 py-3 bg-[#ECEEF2] border-b border-[#D4D8E2] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FOLDERS.map((f) => {
            const count = emails.filter((e) => e.folder === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActiveFolder(f.id);
                  setComposing(false);
                }}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                  !composing && activeFolder === f.id
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                }`}
              >
                {f.label} ({count})
                {f.id === 'inbox' && unreadCount > 0 ? ` · ${unreadCount} new` : ''}
              </button>
            );
          })}
        </div>
        {statusMessage && (
          <p role="status" className="text-xs text-[#1D5C4B]">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="text-xs text-[#9B2C2C]">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Main Split Mailbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Message List */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#D4D8E2] divide-y divide-[#ECEEF2] max-h-[600px] overflow-y-auto">
          {folderEmails.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#4A576B]">
              <Inbox className="w-6 h-6 mx-auto mb-2 text-[#8E9BB0]" aria-hidden="true" />
              No messages in {activeFolder}.
            </div>
          ) : (
            folderEmails.map((item) => {
              const isSelected = !composing && selectedEmail?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectEmail(item)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer block ${
                    isSelected ? 'bg-[#F0F3F8]' : 'bg-white hover:bg-[#F7F7F9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A576B] mb-1">
                    <span className={!item.read ? 'font-semibold text-[#0D1829]' : ''}>
                      {item.folder === 'sent' ? `To: ${item.toEmail}` : item.fromName}
                    </span>
                    <span>{item.createdAtLabel || 'Saved'}</span>
                  </div>
                  <p
                    className={`text-sm truncate ${
                      !item.read ? 'font-semibold text-[#0D1829]' : 'font-medium text-[#1F2D42]'
                    }`}
                  >
                    {item.subject}
                  </p>
                  <p className="text-xs text-[#4A576B] truncate mt-0.5">{item.body}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-[#846427]">
                    <span>{CATEGORY_LABELS[item.category]}</span>
                    {item.aiDrafted && <span>· AI Voice Assisted</span>}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Reading / Compose Pane */}
        <div className="lg:col-span-7 p-6 bg-[#F7F7F9] flex flex-col">
          {composing ? (
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                Compose Store Email
              </h3>

              {/* AI Assistant Drafter Bar */}
              <div className="p-3.5 bg-white border border-[#C9A96E]/50 rounded-sm flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ask AI to write this email in your voice (e.g., Thank a VIP guest for their cashmere order)..."
                  className="flex-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs text-[#0D1829]"
                />
                <button
                  type="button"
                  disabled={draftingAi}
                  onClick={() => void handleAiCompose()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#DFC28B] rounded-sm hover:bg-[#091528] shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {draftingAi ? 'Writing...' : 'AI Write in My Voice'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="email"
                  placeholder="Recipient email"
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  className="sm:col-span-2 bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                />
                <select
                  aria-label="Email category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as StoreEmailCategory)}
                  className="bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                >
                  {(Object.keys(CATEGORY_LABELS) as StoreEmailCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                placeholder="Subject line"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />

              <textarea
                rows={7}
                placeholder="Write your message..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSubmitCompose('sent')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  Send from {siteContent.storeEmailAddress}
                </button>
                <button
                  type="button"
                  onClick={() => void handleSubmitCompose('draft')}
                  className="px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                >
                  Save Draft
                </button>
                {toEmail.includes('@') && (
                  <a
                    href={`mailto:${encodeURIComponent(toEmail)}?subject=${encodeURIComponent(
                      subject
                    )}&body=${encodeURIComponent(body)}`}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs text-[#4A576B] hover:text-[#0D1829]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Open in Device Mail
                  </a>
                )}
              </div>
            </div>
          ) : selectedEmail ? (
            <div className="space-y-5 flex-1 flex flex-col">
              <div className="bg-white border border-[#D4D8E2] rounded-sm p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEEF2] pb-3">
                  <div>
                    <p className="text-xs font-medium text-[#846427]">
                      {CATEGORY_LABELS[selectedEmail.category]} · {selectedEmail.createdAtLabel || 'Saved'}
                    </p>
                    <h3 className="font-display text-xl font-medium text-[#0D1829] mt-0.5">
                      {selectedEmail.subject}
                    </h3>
                    <p className="text-xs text-[#4A576B] mt-1">
                      From: <strong className="text-[#0D1829]">{selectedEmail.fromName}</strong> ({selectedEmail.fromEmail}) · To: {selectedEmail.toEmail}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {selectedEmail.folder !== 'archived' && (
                      <button
                        type="button"
                        onClick={() => void onUpdateEmail(selectedEmail.id, { folder: 'archived' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D4D8E2] bg-[#F7F7F9] text-[#4A576B] hover:text-[#0D1829] rounded-sm cursor-pointer"
                      >
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void onDeleteEmail(selectedEmail.id)}
                      aria-label="Delete email"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#D4D8E2] bg-[#F7F7F9] text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="text-sm text-[#1F2D42] leading-relaxed whitespace-pre-wrap">
                  {selectedEmail.body}
                </div>
              </div>

              {selectedEmail.folder !== 'sent' && (
                <form onSubmit={handleSendReply} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="store-email-reply"
                      className="text-xs font-semibold text-[#0D1829]"
                    >
                      Reply to {selectedEmail.fromName}
                    </label>
                    <button
                      type="button"
                      disabled={draftingAi}
                      onClick={() => void handleAiDraftReply()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#10233F] text-[#DFC28B] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      {draftingAi ? 'Drafting in your voice...' : 'AI Reply in My Voice'}
                    </button>
                  </div>

                  <textarea
                    id="store-email-reply"
                    rows={5}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={`Write your reply from ${siteContent.storeEmailAddress}...`}
                    className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3.5 py-2.5 text-sm text-[#0D1829]"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                      Send Reply
                    </button>
                    <a
                      href={`mailto:${encodeURIComponent(selectedEmail.fromEmail)}?subject=${encodeURIComponent(
                        `Re: ${selectedEmail.subject}`
                      )}&body=${encodeURIComponent(replyBody)}`}
                      className="inline-flex items-center gap-1 text-xs text-[#4A576B] hover:text-[#0D1829]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      Launch in External Mail App
                    </a>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-[#4A576B]">
              Select an email or click Compose Email to write a message.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
