import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  Plus,
  Printer,
  Share2,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import type {
  ApplicationStage,
  EmployeeAccessTier,
  EmployeeDepartment,
  JobAdStatus,
  JobApplicationRecord,
  JobEmploymentType,
  JobPostingRecord,
} from '../../types';

interface OwnerHiringCenterProps {
  jobPostings: JobPostingRecord[];
  jobApplications: JobApplicationRecord[];
  brandName: string;
  onSaveJobPosting: (
    job: Omit<JobPostingRecord, 'createdAtLabel'>
  ) => Promise<void>;
  onUpdateJobStatus: (job: JobPostingRecord, status: JobAdStatus) => Promise<void>;
  onUpdateApplication: (
    appId: string,
    patch: Partial<
      Pick<JobApplicationRecord, 'stage' | 'ownerNotes' | 'hiredAccessTier'>
    >
  ) => Promise<void>;
  onOpenPublicCareers: (jobId?: string) => void;
  onOpenTeamTab: () => void;
}

export const OwnerHiringCenter: React.FC<OwnerHiringCenterProps> = ({
  jobPostings,
  jobApplications,
  brandName,
  onSaveJobPosting,
  onUpdateJobStatus,
  onUpdateApplication,
  onOpenPublicCareers,
  onOpenTeamTab,
}) => {
  // New / Edit Help-Wanted Ad Builder
  const [roleTitle, setRoleTitle] = useState('Assistant Store Manager');
  const [department, setDepartment] = useState<EmployeeDepartment>('Operations');
  const [employmentType, setEmploymentType] = useState<JobEmploymentType>('Full-Time');
  const [payRange, setPayRange] = useState('$48,000 – $58,000 / yr + bonus');
  const [location, setLocation] = useState('Kansas City / Hybrid Studio & Online Desk');
  const [highlights, setHighlights] = useState(
    'Includes leading morning opening checklist, training seasonal interns, managing wholesale stock, and caring for VIP gifting clients.'
  );
  const [summary, setSummary] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [adHeadline, setAdHeadline] = useState('');
  const [adSocialCopy, setAdSocialCopy] = useState('');
  const [adJobBoardCopy, setAdJobBoardCopy] = useState('');
  const [adShortSmsCopy, setAdShortSmsCopy] = useState('');
  const [aiInterviewPrompt, setAiInterviewPrompt] = useState('');

  const [generatingAd, setGeneratingAd] = useState(false);
  const [savingJob, setSavingJob] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | ApplicationStage>('all');
  const [expandedAppId, setExpandedAppId] = useState<string | null>(
    jobApplications[0]?.id || null
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sswhitmins.com';

  const handleGenerateAdWithAi = async (presetRole?: {
    title: string;
    dept: EmployeeDepartment;
    type: JobEmploymentType;
    pay: string;
  }) => {
    setError('');
    setNotice('');
    const targetTitle = presetRole?.title || roleTitle.trim();
    const targetDept = presetRole?.dept || department;
    const targetType = presetRole?.type || employmentType;
    const targetPay = presetRole?.pay || payRange.trim();
    if (presetRole) {
      setRoleTitle(presetRole.title);
      setDepartment(presetRole.dept);
      setEmploymentType(presetRole.type);
      setPayRange(presetRole.pay);
    }
    if (!targetTitle) {
      setError('Enter a role title first.');
      return;
    }
    setGeneratingAd(true);
    try {
      const token = await auth.currentUser?.getIdToken();
      const resp = await fetch('/api/ai/hiring-ad', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          roleTitle: targetTitle,
          department: targetDept,
          employmentType: targetType,
          payRange: targetPay,
          location,
          highlights,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not generate Help-Wanted ad.');
      setSummary(data.summary || '');
      setResponsibilities(data.responsibilities || '');
      setRequirements(data.requirements || '');
      setAdHeadline(data.adHeadline || '');
      setAdSocialCopy(data.adSocialCopy || '');
      setAdJobBoardCopy(data.adJobBoardCopy || '');
      setAdShortSmsCopy(data.adShortSmsCopy || '');
      setAiInterviewPrompt(data.aiInterviewPrompt || '');
      setNotice('Generated full Help-Wanted Ad Kit & AI Interview Rubric—review and click Publish Job Opening.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate hiring ad.');
    } finally {
      setGeneratingAd(false);
    }
  };

  const handlePublishJobOpening = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!roleTitle.trim() || !payRange.trim()) {
      setError('Please enter a role title and pay range.');
      return;
    }
    const cleanId = `job-${roleTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32)}-${Date.now().toString().slice(-4)}`;

    setSavingJob(true);
    try {
      await onSaveJobPosting({
        id: cleanId,
        title: roleTitle.trim(),
        department,
        employmentType,
        payRange: payRange.trim(),
        location: location.trim() || 'Online / Studio',
        summary:
          summary.trim() ||
          `${roleTitle.trim()} supporting daily excellence at ${brandName}.`,
        responsibilities:
          responsibilities.trim() ||
          highlights.trim() ||
          'Lead assigned store operations, uphold safety guidelines, and care for every guest.',
        requirements:
          requirements.trim() ||
          'Warm communication, dependable punctuality, and organized work habits.',
        adHeadline:
          adHeadline.trim() ||
          `HELP WANTED: ${roleTitle.trim()} — ${brandName} (${payRange.trim()})`,
        adSocialCopy:
          adSocialCopy.trim() ||
          `HELP WANTED · ${roleTitle.trim()} (${payRange.trim()})\nApply & complete your instant AI interview directly in ${brandName}'s Careers section today!`,
        adJobBoardCopy:
          adJobBoardCopy.trim() ||
          `${roleTitle.trim()} — ${brandName}\nPay: ${payRange.trim()} | ${employmentType}\n${summary || highlights}`,
        adShortSmsCopy:
          adShortSmsCopy.trim() ||
          `HELP WANTED at ${brandName}: Hiring ${roleTitle.trim()} (${payRange.trim()}). Apply & interview in-app!`,
        aiInterviewPrompt:
          aiInterviewPrompt.trim() ||
          `Assess readiness, reliability, and hospitality fit for ${roleTitle.trim()}.`,
        status: 'open',
        featured: true,
      });
      setNotice(`Published Help-Wanted Ad "${roleTitle.trim()}" live to the website Careers Board!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save job posting.');
    } finally {
      setSavingJob(false);
    }
  };

  const copyAdText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(''), 2200);
    } catch {
      setCopiedId('');
    }
  };

  const filteredApps =
    stageFilter === 'all'
      ? jobApplications
      : jobApplications.filter((a) => a.stage === stageFilter);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-[#0F1E3D] text-white rounded-sm p-6 sm:p-8 border border-[#C6A253]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#D8B665] font-semibold">
            Hiring Command · Help-Wanted Ads & AI Interview Pipeline
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1">
            Recruit, Screen by AI & Hire Your Store Team
          </h2>
          <p className="text-xs sm:text-sm text-[#DCE4F0] mt-1">
            Create & send Help-Wanted ads for Store Manager or any role, manage AI-scored applicants, and promote hires into the Employee Portal & Payroll.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenPublicCareers()}
            className="px-4 py-2.5 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs font-bold hover:bg-[#D8B665] whitespace-nowrap"
          >
            Preview Public Careers & AI Interview
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-sm border border-[#D8B665]/60 text-white text-xs font-semibold hover:bg-[#1E335E] whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-[#D8B665]" />
            Print Storefront Help-Wanted Flyer
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-sm p-3">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-sm p-3">
          {notice}
        </p>
      )}

      {/* Part 1: Create & Send Out Help-Wanted Ads */}
      <form
        onSubmit={handlePublishJobOpening}
        className="bg-white border border-[#E2DCD0] rounded-sm p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              Help-Wanted Ad & Job Builder
            </p>
            <h3 className="font-serif text-2xl text-[#0A1328] mt-1">
              Build Ads to Send Out For Hire
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              {
                label: 'Preset: Store Manager',
                title: 'Boutique Store Manager',
                dept: 'Operations' as EmployeeDepartment,
                type: 'Full-Time' as JobEmploymentType,
                pay: '$55,000 – $68,000 / yr + bonus',
              },
              {
                label: 'Preset: Gift Packer',
                title: 'Fulfillment & Gift Wrapping Associate',
                dept: 'Fulfillment' as EmployeeDepartment,
                type: 'Part-Time' as JobEmploymentType,
                pay: '$19 – $23 / hr',
              },
              {
                label: 'Preset: DECA Student Intern',
                title: 'Seasonal Retail & Social Media Intern',
                dept: 'Editorial' as EmployeeDepartment,
                type: 'Seasonal / Youth' as JobEmploymentType,
                pay: '$17 – $20 / hr + school credit',
              },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => void handleGenerateAdWithAi(p)}
                disabled={generatingAd}
                className="px-3 py-1.5 rounded-sm bg-[#FAF7F2] border border-[#C6A253]/60 text-xs font-semibold text-[#0A1328] hover:bg-[#F3E9D2]"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Position Title *
            </label>
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as EmployeeDepartment)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            >
              <option value="Operations">Operations (Management)</option>
              <option value="Fulfillment">Fulfillment & Packing</option>
              <option value="Concierge">Client Concierge & Phone</option>
              <option value="Inventory">Inventory & Wholesale</option>
              <option value="Editorial">Editorial & Social</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Schedule Type
            </label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as JobEmploymentType)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Flexible Remote">Flexible Remote</option>
              <option value="Seasonal / Youth">Seasonal / Youth</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Pay Range *
            </label>
            <input
              type="text"
              value={payRange}
              onChange={(e) => setPayRange(e.target.value)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Work Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#23324D] mb-1">
              Owner Hiring Notes / What You Need Most
            </label>
            <input
              type="text"
              value={highlights}
              onChange={(e) => setHighlights(e.target.value)}
              className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleGenerateAdWithAi()}
            disabled={generatingAd}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E] disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-[#D8B665]" />
            {generatingAd ? 'Writing Help-Wanted Ads...' : 'Generate Multi-Channel Ads with AI'}
          </button>
          <button
            type="submit"
            disabled={savingJob}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs font-bold hover:bg-[#D8B665] disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {savingJob ? 'Publishing...' : 'Publish Live to Website Careers Page'}
          </button>
        </div>

        {(adHeadline || adSocialCopy || adJobBoardCopy) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#EFE8DA]">
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Social Media Ad Copy (Facebook / Instagram / LinkedIn)
              </label>
              <textarea
                rows={4}
                value={adSocialCopy}
                onChange={(e) => setAdSocialCopy(e.target.value)}
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Job Board Copy (Indeed / ZipRecruiter) & AI Rubric
              </label>
              <textarea
                rows={4}
                value={adJobBoardCopy}
                onChange={(e) => setAdJobBoardCopy(e.target.value)}
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs"
              />
            </div>
          </div>
        )}
      </form>

      {/* Part 2: Active Help-Wanted Ads Ready to Send Out */}
      <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-5">
        <h3 className="font-serif text-2xl text-[#0A1328]">
          Active Help-Wanted Ads & Send-Out Channels ({jobPostings.length})
        </h3>
        <div className="space-y-4">
          {jobPostings.map((job) => {
            const directApplyUrl = `${origin}/?apply=${encodeURIComponent(job.id)}`;
            const smsInvite = `${job.adShortSmsCopy} Apply & complete your AI interview here: ${directApplyUrl}`;
            const emailBody = `${job.adJobBoardCopy}\n\nApply & complete your instant AI interview directly inside our Careers portal:\n${directApplyUrl}`;
            return (
              <div
                key={job.id}
                className="border border-[#E2DCD0] rounded-sm p-5 bg-[#FAF8F4] space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8A6D29]">
                        {job.department} · {job.employmentType}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-sm ${
                          job.status === 'open'
                            ? 'bg-emerald-100 text-emerald-900'
                            : job.status === 'paused'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-200 text-slate-800'
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <h4 className="font-serif text-xl text-[#0A1328] mt-1">
                      {job.adHeadline}
                    </h4>
                    <p className="text-xs text-[#4D5A73]">
                      {job.payRange} · {job.location}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <select
                      aria-label={`Change status for ${job.title}`}
                      value={job.status}
                      onChange={(e) =>
                        void onUpdateJobStatus(job, e.target.value as JobAdStatus)
                      }
                      className="border border-[#D8D0C0] bg-white rounded-sm px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="open">Status: Open & Live</option>
                      <option value="paused">Status: Paused</option>
                      <option value="filled">Status: Filled</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => onOpenPublicCareers(job.id)}
                      className="px-3 py-1.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold"
                    >
                      Open Apply Link
                    </button>
                  </div>
                </div>

                {/* Outbound Ad Send Buttons */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E6DFD2]">
                  <button
                    type="button"
                    onClick={() =>
                      void copyAdText(
                        `social-${job.id}`,
                        `${job.adSocialCopy}\n\nApply & Interview: ${directApplyUrl}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
                  >
                    {copiedId === `social-${job.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#8A6D29]" />
                    )}
                    Copy Facebook / IG Ad
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void copyAdText(
                        `board-${job.id}`,
                        `${job.adJobBoardCopy}\n\nDirect Application & AI Interview Link: ${directApplyUrl}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
                  >
                    {copiedId === `board-${job.id}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#8A6D29]" />
                    )}
                    Copy Indeed / ZipRecruiter Ad
                  </button>

                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(directApplyUrl)}&quote=${encodeURIComponent(job.adSocialCopy)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#1877F2]/10 border border-[#1877F2]/30 text-[#0B3D91] text-xs font-semibold hover:bg-[#1877F2] hover:text-white"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Post on Facebook
                  </a>

                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(directApplyUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#0A66C2]/10 border border-[#0A66C2]/30 text-[#0A4E91] text-xs font-semibold hover:bg-[#0A66C2] hover:text-white"
                  >
                    Post on LinkedIn
                  </a>

                  <a
                    href={`sms:?&body=${encodeURIComponent(smsInvite)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D0C0] text-xs font-semibold text-[#0A1328]"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Send SMS Invite
                  </a>

                  <a
                    href={`mailto:?subject=${encodeURIComponent(job.adHeadline)}&body=${encodeURIComponent(emailBody)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D0C0] text-xs font-semibold text-[#0A1328]"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#8A6D29]" />
                    Send Email Ad
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 3: AI-Interviewed Applicant Pipeline */}
      <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Applicant Pipeline & AI Scorecards
            </p>
            <h3 className="font-serif text-2xl text-[#0A1328] mt-1">
              Manage Applicants & Hire Employees ({filteredApps.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', 'All'],
                ['new_applied', 'Applied'],
                ['ai_interviewed', 'AI Interviewed'],
                ['owner_review', 'Owner Review'],
                ['offer_sent', 'Offer Sent'],
                ['hired', 'Hired'],
              ] as const
            ).map(([stageKey, label]) => (
              <button
                key={stageKey}
                type="button"
                onClick={() => setStageFilter(stageKey)}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold border ${
                  stageFilter === stageKey
                    ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                    : 'bg-[#FAF7F2] text-[#23324D] border-[#D8D0C0]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <p className="text-xs text-[#4D5A73] py-6">
            No candidates in this stage yet. Share your Help-Wanted ads above to invite applicants!
          </p>
        ) : (
          <div className="space-y-4">
            {filteredApps.map((app) => {
              const expanded = expandedAppId === app.id;
              const noteValue =
                noteDrafts[app.id] !== undefined ? noteDrafts[app.id] : app.ownerNotes;
              return (
                <div
                  key={app.id}
                  className="border border-[#E2DCD0] rounded-sm p-5 space-y-4 bg-[#FDFBF7]"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-serif text-xl text-[#0A1328]">
                          {app.applicantName}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-sm bg-[#0F1E3D] text-[#D8B665] text-xs font-bold">
                          AI Fit: {app.aiScore}/100
                        </span>
                        <span className="px-2.5 py-0.5 rounded-sm bg-[#EFE8DA] text-[#0A1328] text-[11px] font-semibold uppercase">
                          {app.stage.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-[#4D5A73] mt-1">
                        Role: <strong>{app.jobTitle}</strong> · {app.cityState} · {app.phone} ·{' '}
                        {app.applicantEmail} · {app.yearsExperience} yrs exp · Target Pay:{' '}
                        {app.desiredPay}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedAppId(expanded ? null : app.id)}
                      className="px-3.5 py-1.5 rounded-sm border border-[#D8D0C0] bg-white text-xs font-semibold text-[#0A1328] self-start md:self-auto"
                    >
                      {expanded ? 'Hide Transcript & Controls' : 'Inspect AI Interview & Manage'}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-[#31415C] bg-white border border-[#EFE8DA] rounded-sm p-3">
                    <strong className="text-[#8A6D29]">{app.aiRecommendation}:</strong>{' '}
                    {app.aiSummary}
                  </p>

                  {expanded && (
                    <div className="space-y-4 pt-2 border-t border-[#E6DFD2]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#31415C]">
                        <div className="bg-white border border-[#E2DCD0] rounded-sm p-3 space-y-1">
                          <p className="font-semibold text-[#0A1328]">Application Details</p>
                          <p>
                            <strong>Availability:</strong> {app.availability}
                          </p>
                          <p>
                            <strong>Background:</strong> {app.experienceSummary}
                          </p>
                          <p>
                            <strong>Why {brandName}:</strong> {app.whyLynelle}
                          </p>
                        </div>
                        <div className="bg-white border border-[#E2DCD0] rounded-sm p-3 space-y-1 max-h-48 overflow-y-auto">
                          <p className="font-semibold text-[#0A1328]">
                            Full AI Interview Q&A Transcript
                          </p>
                          <p className="whitespace-pre-line leading-relaxed">
                            {app.aiTranscript || 'No Q&A transcript recorded.'}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                        <div>
                          <label className="block text-xs font-semibold text-[#23324D] mb-1">
                            Hiring Stage
                          </label>
                          <select
                            value={app.stage}
                            onChange={(e) =>
                              void onUpdateApplication(app.id, {
                                stage: e.target.value as ApplicationStage,
                              })
                            }
                            className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs font-semibold"
                          >
                            <option value="new_applied">New Application</option>
                            <option value="ai_interviewed">AI Interviewed</option>
                            <option value="owner_review">Owner Live Call / Review</option>
                            <option value="offer_sent">Job Offer Sent</option>
                            <option value="hired">Hired — Active Onboarding</option>
                            <option value="archived">Archived</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#23324D] mb-1">
                            Employee Access Pass If Hired
                          </label>
                          <select
                            value={app.hiredAccessTier}
                            onChange={(e) =>
                              void onUpdateApplication(app.id, {
                                hiredAccessTier: e.target.value as EmployeeAccessTier,
                              })
                            }
                            className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs font-semibold"
                          >
                            <option value="associate_pass">Associate Pass (Orders, Catalog, Shift)</option>
                            <option value="lead_pass">Lead / Manager Pass (Full Ops + Scheduling)</option>
                            <option value="training_pass">Training Pass (Student / Onboarding)</option>
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <a
                            href={`tel:${app.phone.replace(/[^+\d]/g, '')}`}
                            className="flex-1 text-center py-2 px-3 rounded-sm border border-[#D8D0C0] bg-white text-xs font-semibold text-[#0A1328]"
                          >
                            Call Candidate
                          </a>
                          <a
                            href={`mailto:${encodeURIComponent(app.applicantEmail)}?subject=${encodeURIComponent(`Next Step: ${app.jobTitle} at ${brandName}`)}`}
                            className="flex-1 text-center py-2 px-3 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold"
                          >
                            Email Candidate
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={noteValue}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [app.id]: e.target.value }))
                          }
                          placeholder="Add private Owner interview notes or wage offer details..."
                          className="flex-1 bg-white border border-[#D8D0C0] rounded-sm px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            void onUpdateApplication(app.id, { ownerNotes: noteValue })
                          }
                          className="px-4 py-2 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-xs font-semibold text-[#0A1328]"
                        >
                          Save Note
                        </button>
                        {app.stage !== 'hired' ? (
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateApplication(app.id, {
                                stage: 'hired',
                                ownerNotes:
                                  noteValue ||
                                  `Hired for ${app.jobTitle}. Direct applicant to Employee Portal to complete Google verification & W-4/I-9 onboarding.`,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#175B3A] text-white text-xs font-semibold hover:bg-[#12462D]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Hired
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenTeamTab}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#0F1E3D] text-[#D8B665] text-xs font-semibold"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Open Staff Roster & Payroll
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
