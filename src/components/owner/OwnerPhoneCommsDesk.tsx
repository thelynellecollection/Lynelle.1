import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Delete,
  Mail,
  MessageSquare,
  Phone,
  PhoneCall,
  PhoneOff,
  Plus,
  Send,
  Square,
  Voicemail as VoicemailIcon,
} from 'lucide-react';
import { QUICK_DIAL_CONTACTS, SMS_TEMPLATES } from '../../data/businessSeed';
import type { BusinessConfig, CommsLogItem, VoicemailRecord } from '../../types';

interface OwnerPhoneCommsDeskProps {
  businessConfig: BusinessConfig;
  commsLog: CommsLogItem[];
  voicemails: VoicemailRecord[];
  onLogComm: (item: Omit<CommsLogItem, 'id' | 'ownerId'>) => Promise<void>;
  onToggleCommStatus: (item: CommsLogItem) => Promise<void>;
  onUpdateVoicemail: (
    vmId: string,
    patch: Partial<Pick<VoicemailRecord, 'status' | 'ownerNotes' | 'urgency'>>
  ) => Promise<void>;
  onOpenPublicPhone: () => void;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
}

const DIAL_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function OwnerPhoneCommsDesk({
  businessConfig,
  commsLog,
  voicemails,
  onLogComm,
  onToggleCommStatus,
  onUpdateVoicemail,
  onOpenPublicPhone,
  onSaveBusinessConfig,
}: OwnerPhoneCommsDeskProps) {
  const [vmFilter, setVmFilter] = useState<'all' | 'new' | 'called_back' | 'resolved'>('all');
  const [vmNoteDrafts, setVmNoteDrafts] = useState<Record<string, string>>({});
  // Phone dialer state
  const [dialNumber, setDialNumber] = useState(QUICK_DIAL_CONTACTS[0].handle);
  const [dialContactName, setDialContactName] = useState(QUICK_DIAL_CONTACTS[0].name);
  const [dialRole, setDialRole] = useState<CommsLogItem['roleTag']>('Wholesaler');
  const [callActive, setCallActive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [callNotes, setCallNotes] = useState('');

  // Messaging composer state
  const [channel, setChannel] = useState<'sms' | 'email' | 'internal'>('sms');
  const [msgName, setMsgName] = useState('');
  const [msgHandle, setMsgHandle] = useState('');
  const [msgRole, setMsgRole] = useState<CommsLogItem['roleTag']>('Customer');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Daily Operating System task desk
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (!callActive) return;
    const timer = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [callActive]);

  const handleStartCall = () => {
    setError('');
    setNotice('');
    if (!dialNumber.trim()) {
      setError('Enter or pick a phone number first.');
      return;
    }
    setCallSeconds(0);
    setCallActive(true);
  };

  const handleEndAndLogCall = async () => {
    setCallActive(false);
    await onLogComm({
      channel: 'phone',
      direction: 'outbound',
      contactName: dialContactName.trim() || 'Business Call',
      contactHandle: dialNumber.trim(),
      roleTag: dialRole,
      subject: `Phone call (${formatDuration(callSeconds)})`,
      body:
        callNotes.trim() ||
        `Completed outbound call to ${dialContactName || dialNumber} (${formatDuration(callSeconds)}).`,
      durationSec: callSeconds,
      status: 'logged',
    });
    setCallNotes('');
    setCallSeconds(0);
    setNotice('Phone call logged into your Business Operating Desk.');
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!msgName.trim() || !msgHandle.trim() || !msgBody.trim()) {
      setError('Please enter recipient name, phone/email, and message body.');
      return;
    }
    await onLogComm({
      channel,
      direction: 'outbound',
      contactName: msgName.trim(),
      contactHandle: msgHandle.trim(),
      roleTag: msgRole,
      subject: msgSubject.trim() || (channel === 'sms' ? 'SMS Message' : 'Business Message'),
      body: msgBody.trim(),
      durationSec: 0,
      status: 'sent',
    });
    setMsgSubject('');
    setMsgBody('');
    setNotice(`Message recorded in ${channel.toUpperCase()} log.`);
  };

  const handleToggleTask = async (taskText: string) => {
    const done = businessConfig.completedTaskIds.includes(taskText);
    const nextDone = done
      ? businessConfig.completedTaskIds.filter((t) => t !== taskText)
      : [...businessConfig.completedTaskIds, taskText];
    await onSaveBusinessConfig({
      ...businessConfig,
      completedTaskIds: nextDone.slice(0, 20),
    });
  };

  const handleAddDailyTask = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newTask.trim();
    if (!cleaned || businessConfig.dailyTasks.length >= 20) return;
    await onSaveBusinessConfig({
      ...businessConfig,
      dailyTasks: [...businessConfig.dailyTasks, cleaned].slice(0, 20),
    });
    setNewTask('');
  };

  const safeTelHref = `tel:${dialNumber.replace(/[^+\d]/g, '')}`;
  const safeSmsHref = `sms:${msgHandle.replace(/[^+\d]/g, '')}`;
  const safeMailtoHref = `mailto:${encodeURIComponent(msgHandle)}?subject=${encodeURIComponent(
    msgSubject || 'The Lynelle Collection'
  )}&body=${encodeURIComponent(msgBody)}`;

  const filteredVoicemails =
    vmFilter === 'all' ? voicemails : voicemails.filter((v) => v.status === vmFilter);
  const newVmCount = voicemails.filter((v) => v.status === 'new').length;

  return (
    <div className="space-y-8">
      {error && (
        <p role="alert" className="text-xs text-[#9B2C2C]">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-xs text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-2.5 rounded-sm">
          {notice}
        </p>
      )}

      {/* Store Telephone Voicemail Operating System Inbox */}
      <div className="bg-white border border-[#C6A253]/60 rounded-sm p-6 space-y-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EFE8DA] pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#846427] font-semibold flex items-center gap-1.5">
              <VoicemailIcon className="w-3.5 h-3.5" />
              Store Voicemail Operating Inbox ({newVmCount} New)
            </p>
            <h3 className="font-display text-2xl font-medium text-[#0D1829] mt-0.5">
              Incoming Customer, Career & Vendor Voicemails
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['all', 'All'],
                ['new', 'New'],
                ['called_back', 'Called Back'],
                ['resolved', 'Resolved'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setVmFilter(k)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold border ${
                  vmFilter === k
                    ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                    : 'bg-[#FAF7F2] text-[#23324D] border-[#D8D0C0]'
                }`}
              >
                {lbl}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenPublicPhone}
              className="px-3.5 py-1.5 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs font-bold hover:bg-[#D8B665]"
            >
              Open Public Phone Kiosk
            </button>
          </div>
        </div>

        {filteredVoicemails.length === 0 ? (
          <p className="text-xs text-[#4A576B] py-4">
            No voicemails match this filter. Callers on the public Store Phone & Voicemail page deliver audio + AI transcripts straight here.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredVoicemails.map((vm) => {
              const noteDraft =
                vmNoteDrafts[vm.id] !== undefined ? vmNoteDrafts[vm.id] : vm.ownerNotes;
              return (
                <div
                  key={vm.id}
                  className={`border rounded-sm p-4 space-y-3 ${
                    vm.status === 'new'
                      ? 'bg-[#FFFDF6] border-[#C6A253]'
                      : 'bg-[#FAF8F4] border-[#E2DCD0]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#0D1829]">
                          {vm.callerName} · {vm.callerPhone}
                        </span>
                        <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-sm bg-[#0F1E3D] text-[#D8B665]">
                          {vm.extension.replace('_', ' ')}
                        </span>
                        {vm.urgency === 'high' && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-rose-100 text-rose-800">
                            Urgent
                          </span>
                        )}
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm bg-[#ECEEF2] text-[#324054]">
                          {vm.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#846427] mt-0.5">
                        {vm.subject}
                        {vm.createdAtLabel ? ` · ${vm.createdAtLabel}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDialContactName(vm.callerName);
                          setDialNumber(vm.callerPhone);
                          setDialRole('Customer');
                        }}
                        className="px-3 py-1.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold"
                      >
                        Load Into Dialer
                      </button>
                      <a
                        href={`tel:${vm.callerPhone.replace(/[^+\d]/g, '')}`}
                        className="px-3 py-1.5 rounded-sm border border-[#D4D8E2] bg-white text-xs font-semibold text-[#0D1829]"
                      >
                        Call Now
                      </a>
                    </div>
                  </div>

                  <p className="text-xs text-[#23324D] bg-white border border-[#EFE8DA] rounded-sm p-3 leading-relaxed">
                    “{vm.transcript}”
                  </p>

                  {vm.audioUrl && (
                    <audio controls src={vm.audioUrl} className="w-full max-w-md" />
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) =>
                        setVmNoteDrafts((prev) => ({ ...prev, [vm.id]: e.target.value }))
                      }
                      placeholder="Callback resolution notes..."
                      className="flex-1 bg-white border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateVoicemail(vm.id, { ownerNotes: noteDraft })
                      }
                      className="px-3 py-1.5 rounded-sm border border-[#D4D8E2] bg-white text-xs font-semibold text-[#0D1829]"
                    >
                      Save Note
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateVoicemail(vm.id, { status: 'called_back' })
                      }
                      className="px-3 py-1.5 rounded-sm bg-amber-100 text-amber-950 text-xs font-semibold"
                    >
                      Mark Called Back
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateVoicemail(vm.id, { status: 'resolved' })
                      }
                      className="px-3 py-1.5 rounded-sm bg-emerald-700 text-white text-xs font-semibold"
                    >
                      Mark Resolved
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Built-in Business Phone Desk */}
        <div className="lg:col-span-5 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/35 rounded-sm p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#1D2B40] pb-3">
            <div>
              <p className="text-[11px] font-medium text-[#DFC28B]">Business Phone Line</p>
              <h3 className="font-display text-2xl font-medium">Owner Dialer & Call Log</h3>
            </div>
            <span className="font-mono text-xs text-[#B7C2D1] tabular-nums">
              {businessConfig.businessPhone}
            </span>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                aria-label="Contact name"
                placeholder="Contact name"
                value={dialContactName}
                onChange={(e) => setDialContactName(e.target.value)}
                className="bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
              />
              <select
                aria-label="Contact role"
                value={dialRole}
                onChange={(e) => setDialRole(e.target.value as CommsLogItem['roleTag'])}
                className="bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
              >
                <option value="Wholesaler">Wholesaler</option>
                <option value="Customer">Customer</option>
                <option value="Carrier">Carrier</option>
                <option value="Advisor">Advisor</option>
                <option value="Team">Team</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="tel"
                aria-label="Phone number"
                value={dialNumber}
                onChange={(e) => setDialNumber(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="flex-1 bg-[#101C2E] border border-[#C9A96E]/40 rounded-sm px-3.5 py-2.5 font-mono text-base text-[#F7F2E7] tabular-nums"
              />
              <button
                type="button"
                onClick={() => setDialNumber((prev) => prev.slice(0, -1))}
                aria-label="Backspace digit"
                className="p-2.5 bg-[#101C2E] border border-[#2A3B54] rounded-sm text-[#CBD3DF] hover:text-white cursor-pointer"
              >
                <Delete className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {DIAL_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setDialNumber((prev) => `${prev}${key}`)}
                className="py-2.5 bg-[#101C2E] border border-[#243652] rounded-sm font-mono text-sm text-[#F7F2E7] hover:bg-[#192B47] cursor-pointer"
              >
                {key}
              </button>
            ))}
          </div>

          {callActive ? (
            <div className="p-4 bg-[#10233F] border border-[#C9A96E]/50 rounded-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#DFC28B]">
                  Active Call Session · {dialContactName || dialNumber}
                </span>
                <span className="font-mono text-sm text-white tabular-nums">
                  {formatDuration(callSeconds)}
                </span>
              </div>
              <textarea
                rows={2}
                placeholder="Write call notes, order reference, or next step..."
                value={callNotes}
                onChange={(e) => setCallNotes(e.target.value)}
                className="w-full bg-[#080E17] border border-[#2A3B54] rounded-sm px-3 py-2 text-xs text-[#F7F2E7]"
              />
              <button
                type="button"
                onClick={() => void handleEndAndLogCall()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold bg-[#9B2C2C] text-white rounded-sm hover:opacity-90 cursor-pointer"
              >
                <PhoneOff className="w-4 h-4" aria-hidden="true" />
                End Call & Save to Log
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleStartCall}
                className="inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                Start Call Timer
              </button>
              <a
                href={safeTelHref}
                className="inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium border border-[#C9A96E]/50 text-[#F7F2E7] rounded-sm hover:bg-[#10233F]"
              >
                <Phone className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                Dial via Device
              </a>
            </div>
          )}

          {/* Quick-Dial Directory */}
          <div className="pt-3 border-t border-[#1D2B40] space-y-2">
            <p className="text-[11px] font-medium text-[#94A2B8]">Quick-Dial Suppliers & Team</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {QUICK_DIAL_CONTACTS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setDialContactName(c.name);
                    setDialNumber(c.handle);
                    setDialRole(c.roleTag);
                  }}
                  className="text-left px-2.5 py-2 bg-[#101C2E] border border-[#243652] rounded-sm hover:border-[#C9A96E]/60 cursor-pointer"
                >
                  <p className="text-[11px] font-medium text-[#F7F2E7] truncate">{c.name}</p>
                  <p className="text-[10px] font-mono text-[#94A2B8]">{c.handle}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SMS / Email Messaging & Daily Business OS */}
        <div className="lg:col-span-7 space-y-6">
          <form
            onSubmit={handleSendMessage}
            className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#846427]">Customer & Wholesaler Messaging</p>
                <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                  SMS, Email & Team Dispatch
                </h3>
              </div>
              <div className="inline-flex p-1 bg-[#ECEEF2] rounded-sm">
                {(
                  [
                    ['sms', 'SMS Text'],
                    ['email', 'Email'],
                    ['internal', 'Team Note'],
                  ] as const
                ).map(([ch, label]) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                      channel === ch ? 'bg-white text-[#0D1829]' : 'text-[#4A576B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick message templates */}
            <div className="flex flex-wrap gap-1.5">
              {SMS_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setMsgSubject(tpl.subject);
                    setMsgBody(tpl.body);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium bg-[#F7F7F9] border border-[#D4D8E2] text-[#324054] hover:border-[#10233F] rounded-sm cursor-pointer"
                >
                  Template: {tpl.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Recipient Name"
                value={msgName}
                onChange={(e) => setMsgName(e.target.value)}
                maxLength={80}
                className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder={channel === 'email' ? 'customer@example.com' : '+1 (555) 000-0000'}
                value={msgHandle}
                onChange={(e) => setMsgHandle(e.target.value)}
                maxLength={100}
                className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
              />
              <select
                aria-label="Recipient category"
                value={msgRole}
                onChange={(e) => setMsgRole(e.target.value as CommsLogItem['roleTag'])}
                className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
              >
                <option value="Customer">Customer</option>
                <option value="Wholesaler">Wholesaler</option>
                <option value="Carrier">Carrier</option>
                <option value="Advisor">Advisor</option>
                <option value="Team">Team</option>
              </select>
            </div>

            <input
              type="text"
              placeholder="Subject / Topic"
              value={msgSubject}
              onChange={(e) => setMsgSubject(e.target.value)}
              maxLength={120}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Write your SMS, customer update, or wholesaler order note..."
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
              maxLength={1200}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Log & Send
              </button>
              {channel === 'sms' && msgHandle.trim() && (
                <a
                  href={safeSmsHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2]"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Open in Device SMS
                </a>
              )}
              {channel === 'email' && msgHandle.trim() && (
                <a
                  href={safeMailtoHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  Open in Mail App
                </a>
              )}
            </div>
          </form>

          {/* Daily Business Operating System Checklist */}
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Daily Business Operating Checklist
            </h3>
            <div className="space-y-2">
              {businessConfig.dailyTasks.map((task) => {
                const done = businessConfig.completedTaskIds.includes(task);
                return (
                  <button
                    key={task}
                    type="button"
                    onClick={() => void handleToggleTask(task)}
                    className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-sm border border-[#ECEEF2] hover:border-[#D4D8E2] cursor-pointer"
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-[#1D5C4B] shrink-0" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4 text-[#6A7689] shrink-0" aria-hidden="true" />
                    )}
                    <span
                      className={`text-sm ${
                        done ? 'line-through text-[#6A7689]' : 'text-[#0D1829]'
                      }`}
                    >
                      {task}
                    </span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleAddDailyTask} className="flex gap-2 pt-1">
              <input
                type="text"
                placeholder="Add a recurring daily business duty..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                maxLength={140}
                className="flex-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Unified Phone & Messaging History */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
        <h3 className="font-display text-2xl font-medium text-[#0D1829]">
          Recent Calls & Messages ({commsLog.length})
        </h3>
        <div className="divide-y divide-[#ECEEF2]">
          {commsLog.map((item) => (
            <div
              key={item.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="max-w-2xl">
                <p className="text-[11px] font-medium text-[#846427]">
                  {item.channel.toUpperCase()} · {item.roleTag} · {item.contactName} ({item.contactHandle})
                  {item.durationSec > 0 ? ` · ${formatDuration(item.durationSec)}` : ''}
                </p>
                <p className="text-sm font-medium text-[#0D1829] mt-0.5">{item.subject}</p>
                <p className="text-xs text-[#4A576B] mt-0.5">{item.body}</p>
              </div>
              <button
                type="button"
                onClick={() => void onToggleCommStatus(item)}
                className="px-3 py-1.5 text-xs font-medium border border-[#D4D8E2] rounded-sm text-[#4A576B] hover:text-[#0D1829] cursor-pointer self-start sm:self-auto shrink-0"
              >
                {item.status === 'resolved' ? 'Resolved' : 'Mark Resolved'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
