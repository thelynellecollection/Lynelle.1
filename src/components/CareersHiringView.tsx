import React, { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Compass,
  Crown,
  Flame,
  MapPin,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  InterviewChatTurn,
  JobApplicationRecord,
  JobEmploymentType,
  JobPostingRecord,
  ViewRoute,
} from '../types';
import { ShareWebsiteWidget } from './ShareWebsiteWidget';

interface CareersHiringViewProps {
  jobPostings: JobPostingRecord[];
  myApplications: JobApplicationRecord[];
  preselectedJobId?: string | null;
  user: User | null;
  brandName: string;
  onSubmitApplication: (
    draft: Omit<JobApplicationRecord, 'id' | 'createdAtLabel'>
  ) => Promise<{ savedToCloud: boolean; applicationId: string }>;
  onSignInGoogle: () => void;
  onNavigate: (view: ViewRoute) => void;
}

export const CareersHiringView: React.FC<CareersHiringViewProps> = ({
  jobPostings,
  myApplications,
  preselectedJobId,
  user,
  brandName,
  onSubmitApplication,
  onSignInGoogle,
  onNavigate,
}) => {
  const openJobs = jobPostings.filter((j) => j.status === 'open');
  const [typeFilter, setTypeFilter] = useState<'All' | JobEmploymentType>('All');
  const [selectedJob, setSelectedJob] = useState<JobPostingRecord | null>(
    () =>
      (preselectedJobId && jobPostings.find((j) => j.id === preselectedJobId)) ||
      openJobs[0] ||
      jobPostings[0] ||
      null
  );

  useEffect(() => {
    if (preselectedJobId) {
      const found = jobPostings.find((j) => j.id === preselectedJobId);
      if (found) setSelectedJob(found);
    }
  }, [preselectedJobId, jobPostings]);

  // Application form fields
  const [applicantName, setApplicantName] = useState(user?.displayName || '');
  const [applicantEmail, setApplicantEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [cityState, setCityState] = useState('Kansas City, MO');
  const [availability, setAvailability] = useState('Full-Time · Flexible weekdays & Saturdays');
  const [desiredPay, setDesiredPay] = useState('');
  const [yearsExperience, setYearsExperience] = useState(2);
  const [experienceSummary, setExperienceSummary] = useState('');
  const [whyLynelle, setWhyLynelle] = useState('');

  // Multi-turn AI interview state
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [turns, setTurns] = useState<InterviewChatTurn[]>([]);
  const [candidateReply, setCandidateReply] = useState('');
  const [progressLabel, setProgressLabel] = useState('Ready to begin');
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [evaluation, setEvaluation] = useState<{
    score: number;
    recommendation: string;
    summary: string;
    strengths: string[];
    followUpNote: string;
  } | null>(null);

  const [listening, setListening] = useState(false);
  const [speakingQuestion, setSpeakingQuestion] = useState(false);
  const [savingApp, setSavingApp] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.displayName && !applicantName) setApplicantName(user.displayName);
    if (user?.email && !applicantEmail) setApplicantEmail(user.email);
  }, [user, applicantName, applicantEmail]);

  const filteredJobs =
    typeFilter === 'All'
      ? openJobs
      : openJobs.filter((j) => j.employmentType === typeFilter);

  const validateApplicationForm = (): boolean => {
    if (!selectedJob) {
      setError('Please select a position first.');
      return false;
    }
    if (!applicantName.trim() || !applicantEmail.trim() || !phone.trim()) {
      setError('Please enter your name, email address, and phone number.');
      return false;
    }
    if (experienceSummary.trim().length < 8 || whyLynelle.trim().length < 8) {
      setError('Please share a brief work summary and why you want to join The Lynelle Collection.');
      return false;
    }
    return true;
  };

  const handleStartAiInterview = async () => {
    setError('');
    setStatusMessage('');
    if (!validateApplicationForm() || !selectedJob) return;

    setInterviewStarted(true);
    setInterviewComplete(false);
    setEvaluation(null);
    setTurns([]);
    setInterviewLoading(true);
    try {
      const resp = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: selectedJob.title,
          department: selectedJob.department,
          aiInterviewPrompt: selectedJob.aiInterviewPrompt,
          applicantName: applicantName.trim(),
          yearsExperience: Number(yearsExperience) || 0,
          experienceSummary: experienceSummary.trim(),
          whyLynelle: whyLynelle.trim(),
          turns: [],
          finalize: false,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not start AI interview.');
      setTurns([{ role: 'interviewer', content: data.nextQuestion }]);
      setProgressLabel(data.progressLabel || 'Question 1 of 4');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start AI interview.');
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleSubmitAnswer = async (forceFinalize = false) => {
    if (!selectedJob) return;
    if (!forceFinalize && candidateReply.trim().length < 4) {
      setError('Please type or speak at least a short sentence answering the interviewer.');
      return;
    }
    setError('');
    const updatedTurns: InterviewChatTurn[] = forceFinalize
      ? [...turns]
      : [...turns, { role: 'candidate', content: candidateReply.trim() }];
    setTurns(updatedTurns);
    setCandidateReply('');
    setInterviewLoading(true);

    try {
      const resp = await fetch('/api/ai/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: selectedJob.title,
          department: selectedJob.department,
          aiInterviewPrompt: selectedJob.aiInterviewPrompt,
          applicantName: applicantName.trim(),
          yearsExperience: Number(yearsExperience) || 0,
          experienceSummary: experienceSummary.trim(),
          whyLynelle: whyLynelle.trim(),
          turns: updatedTurns,
          finalize: forceFinalize,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Interview step failed.');

      const withReply: InterviewChatTurn[] = [
        ...updatedTurns,
        { role: 'interviewer', content: data.nextQuestion },
      ];
      setTurns(withReply);
      setProgressLabel(data.progressLabel || 'Completed');
      if (data.isComplete && data.evaluation) {
        setInterviewComplete(true);
        setEvaluation(data.evaluation);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not advance interview.');
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleVoiceReadQuestion = async (text: string) => {
    if (!text) return;
    setSpeakingQuestion(true);
    try {
      const resp = await fetch('/api/assistant/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.slice(0, 650),
          voiceName: 'Kore',
          voiceStyle: 'Warm, encouraging hiring director at a family luxury boutique',
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          await audio.play();
        }
      }
    } catch {
      // Fall back quietly if audio unavailable
    } finally {
      setSpeakingQuestion(false);
    }
  };

  const handleVoiceDictate = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError('Voice typing is not supported in this browser—please type your answer below.');
      return;
    }

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setCandidateReply((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleSaveFinalApplication = async () => {
    setError('');
    if (!validateApplicationForm() || !selectedJob) return;

    const transcriptString = turns
      .map((t) => `${t.role === 'interviewer' ? 'Interviewer' : applicantName.trim()}: ${t.content}`)
      .join('\n');

    setSavingApp(true);
    try {
      const result = await onSubmitApplication({
        applicantUid: user?.uid || `guest_${Date.now()}`,
        jobId: selectedJob.id,
        jobTitle: selectedJob.title,
        applicantName: applicantName.trim(),
        applicantEmail: applicantEmail.trim().toLowerCase(),
        phone: phone.trim(),
        cityState: cityState.trim() || 'Missouri / Remote',
        availability: availability.trim(),
        desiredPay: desiredPay.trim() || selectedJob.payRange,
        yearsExperience: Number(yearsExperience) || 0,
        experienceSummary: experienceSummary.trim(),
        whyLynelle: whyLynelle.trim(),
        stage: evaluation ? 'ai_interviewed' : 'new_applied',
        aiScore: evaluation ? Math.min(100, Math.max(0, Math.round(evaluation.score))) : 0,
        aiRecommendation: evaluation?.recommendation || 'Application submitted (pending interview)',
        aiSummary: evaluation
          ? `${evaluation.summary} Strengths: ${(evaluation.strengths || []).join(', ')}. Follow-up: ${evaluation.followUpNote}`
          : 'Candidate submitted written application without completing optional AI interview.',
        aiTranscript: transcriptString.slice(0, 5800),
        ownerNotes: '',
        hiredAccessTier:
          selectedJob.department === 'Operations' ? 'lead_pass' : 'associate_pass',
      });
      setStatusMessage(
        result.savedToCloud
          ? `Application #${result.applicationId.slice(-6)} & AI Interview Scorecard sent directly to Owner Hiring Inbox!`
          : 'Application & AI Interview saved locally on this device! Sign in with Google below to sync directly to the Owner Hiring Inbox.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save application.');
    } finally {
      setSavingApp(false);
    }
  };

  const latestQuestion =
    [...turns].reverse().find((t) => t.role === 'interviewer')?.content || '';

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 space-y-10">
      {/* Editorial Header */}
      <div className="bg-gradient-to-br from-[#1A0B0F] via-[#0F1E3D] to-[#080E17] text-white rounded-sm p-7 sm:p-10 border-2 border-[#C6A253]/65 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8B665] font-semibold inline-flex items-center gap-2">
              <Crown className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
              HELP WANTED · Old-School Aristocratic Heritage
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl leading-tight">
              Calling Sassy, Hardworking, Determined &amp; Adventurous Talent
            </h1>
            <p className="text-sm sm:text-base text-[#EADDE2] leading-relaxed">
              {brandName} is built on timeless aristocratic poise, fiery drive, and unapologetic hustle. If you show up polished, work smart and tirelessly, chase excellence with determination, and crave the adventure of growing a luxury dynasty from city to city—your seat is waiting. Apply and take your instant AI Interview below.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('policies')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#D8B665]/60 text-[#F7F2E7] text-xs sm:text-sm font-semibold hover:bg-[#1E335E] transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#D8B665]" />
              Employee Rules &amp; Safety
            </button>
            <button
              type="button"
              onClick={() => onNavigate('employee-auth')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#C6A253] text-[#0A1328] text-xs sm:text-sm font-semibold hover:bg-[#D8B665] transition-colors whitespace-nowrap cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Already Hired? Employee Portal
            </button>
          </div>
        </div>

        {/* 5 Signature Help Wanted Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-[#C6A253]/30">
          <div className="bg-[#0B1424]/85 border border-[#C6A253]/35 rounded-sm p-3.5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#D9A7B3]" aria-hidden="true" />
              Sassy Poise
            </p>
            <p className="text-xs text-[#E2E8F0]">Sharp wit, warm confidence, and effortless presence on the floor.</p>
          </div>
          <div className="bg-[#0B1424]/85 border border-[#C6A253]/35 rounded-sm p-3.5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Hardworking
            </p>
            <p className="text-xs text-[#E2E8F0]">Real elbow grease—crisp displays, spotless parcels, zero shortcuts.</p>
          </div>
          <div className="bg-[#0B1424]/85 border border-[#C6A253]/35 rounded-sm p-3.5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Determined
            </p>
            <p className="text-xs text-[#E2E8F0]">Driven to master every goal, smash targets, and level up fast.</p>
          </div>
          <div className="bg-[#0B1424]/85 border border-[#C6A253]/35 rounded-sm p-3.5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Adventurous
            </p>
            <p className="text-xs text-[#E2E8F0]">Eager for trunk shows, new locations, USB kits &amp; bold territory expansion.</p>
          </div>
          <div className="bg-[#0B1424]/85 border border-[#C6A253]/35 rounded-sm p-3.5 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#DFC28B] flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Aristocratic Craft
            </p>
            <p className="text-xs text-[#E2E8F0]">Old-school manners, tailored pride, and genuine reverence for our guests.</p>
          </div>
        </div>
      </div>

      {/* Role Filter + Open Help-Wanted Cards */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-[#0A1328]">
              Open Store Positions ({filteredJobs.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#4D5A73]">
              Select any position below to read responsibilities and start your application & AI interview.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['All', 'Full-Time', 'Part-Time', 'Flexible Remote', 'Seasonal / Youth'] as const).map(
              (filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setTypeFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold border transition-colors whitespace-nowrap ${
                    typeFilter === filter
                      ? 'bg-[#0F1E3D] text-white border-[#0F1E3D]'
                      : 'bg-white text-[#23324D] border-[#D8D0C0] hover:border-[#0F1E3D]'
                  }`}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredJobs.map((job) => {
            const isSelected = selectedJob?.id === job.id;
            return (
              <div
                key={job.id}
                className={`rounded-sm border p-6 flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'border-[#0F1E3D] bg-[#FDFBF6] ring-2 ring-[#C6A253]/40'
                    : 'border-[#E2DCD0] bg-white hover:border-[#C6A253]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6D29]">
                      {job.department} · {job.employmentType}
                    </span>
                    {job.featured && (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 bg-[#0F1E3D] text-[#D8B665] rounded-sm">
                        Priority
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-xl text-[#0A1328]">{job.title}</h3>
                  <p className="text-sm font-semibold text-[#175B3A]">{job.payRange}</p>
                  <p className="text-xs text-[#4D5A73] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {job.location}
                  </p>
                  <p className="text-xs text-[#31415C] leading-relaxed">{job.summary}</p>
                  <div className="pt-2 border-t border-[#EFE8DA] text-[11px] text-[#4D5A73] space-y-1">
                    <p>
                      <strong className="text-[#0A1328]">Key Duties:</strong> {job.responsibilities}
                    </p>
                    <p>
                      <strong className="text-[#0A1328]">Ideal Candidate:</strong> {job.requirements}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedJob(job);
                    setDesiredPay(job.payRange);
                    setInterviewStarted(false);
                    setTurns([]);
                    setEvaluation(null);
                    setInterviewComplete(false);
                  }}
                  className={`mt-5 w-full py-2.5 px-4 rounded-sm text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    isSelected
                      ? 'bg-[#0F1E3D] text-white'
                      : 'bg-[#FAF7F2] border border-[#C6A253]/60 text-[#0A1328] hover:bg-[#0F1E3D] hover:text-white'
                  }`}
                >
                  {isSelected ? 'Selected Below — Apply & Interview' : 'Select Role & Apply'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Application + AI Interview Workbench */}
      {selectedJob && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 cols: Application Form */}
          <div className="lg:col-span-6 bg-white border border-[#E2DCD0] rounded-sm p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                Step 1 · Job Application
              </p>
              <h2 className="font-serif text-2xl text-[#0A1328] mt-1">
                Applying For: {selectedJob.title}
              </h2>
            </div>

            {!user && (
              <div className="bg-[#FDF9F0] border border-[#C6A253]/50 rounded-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#31415C]">
                  Sign in with Google so your application and AI interview score sync live to the Owner Hiring Inbox.
                </p>
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="px-3.5 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Jordan Smith"
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(816) 555-0190"
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  City & State
                </label>
                <input
                  type="text"
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#23324D] mb-1">
                  Availability & Hours
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#23324D] mb-1">
                    Desired Pay
                  </label>
                  <input
                    type="text"
                    value={desiredPay || selectedJob.payRange}
                    onChange={(e) => setDesiredPay(e.target.value)}
                    className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#23324D] mb-1">
                    Years Exp.
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(Number(e.target.value))}
                    className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Relevant Work Experience & Strengths *
              </label>
              <textarea
                rows={3}
                value={experienceSummary}
                onChange={(e) => setExperienceSummary(e.target.value)}
                placeholder="Share past retail, customer care, team lead, inventory, or gift packing experience..."
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#23324D] mb-1">
                Why The Lynelle Collection & S.S. Whitmins Company? *
              </label>
              <textarea
                rows={2}
                value={whyLynelle}
                onChange={(e) => setWhyLynelle(e.target.value)}
                placeholder="Tell us what excites you about serving our guests and upholding store excellence..."
                className="w-full border border-[#D8D0C0] rounded-sm px-3 py-2 text-sm text-[#0A1328]"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleStartAiInterview()}
                disabled={interviewLoading}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1E335E] disabled:opacity-60 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-[#D8B665]" />
                {interviewStarted ? 'Restart AI Interview' : 'Start Instant AI Interview'}
              </button>

              <button
                type="button"
                onClick={() => void handleSaveFinalApplication()}
                disabled={savingApp}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-sm border border-[#C6A253] bg-[#FDF9F0] text-[#0A1328] text-xs font-semibold hover:bg-[#F3E9D2] disabled:opacity-60 transition-colors"
              >
                <Send className="w-4 h-4 text-[#8A6D29]" />
                {savingApp ? 'Submitting...' : 'Submit Application Now'}
              </button>
            </div>
          </div>

          {/* Right 6 cols: Live AI Interview Studio */}
          <div className="lg:col-span-6 bg-[#FAF7F2] border border-[#C6A253]/50 rounded-sm p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A6D29] font-semibold">
                  Step 2 · Guided AI Interview Studio
                </p>
                <h2 className="font-serif text-2xl text-[#0A1328] mt-1">
                  Interactive Role Screen ({progressLabel})
                </h2>
              </div>
              {latestQuestion && (
                <button
                  type="button"
                  onClick={() => void handleVoiceReadQuestion(latestQuestion)}
                  disabled={speakingQuestion}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-[#D8D0C0] text-xs font-semibold text-[#0A1328] hover:border-[#0F1E3D]"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#8A6D29]" />
                  {speakingQuestion ? 'Reading...' : 'Read Question Aloud'}
                </button>
              )}
            </div>

            {!interviewStarted ? (
              <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-3 text-sm text-[#31415C]">
                <p className="font-semibold text-[#0A1328]">
                  How the In-App AI Interview Works:
                </p>
                <ul className="space-y-2 text-xs leading-relaxed list-disc pl-5">
                  <li>Complete the application fields on the left and click <strong>Start Instant AI Interview</strong>.</li>
                  <li>Answer 4 practical questions specific to <strong>{selectedJob.title}</strong> by typing or using voice dictation.</li>
                  <li>Our AI immediately scores readiness (0–100), writes a clean summary for the Store Owner, and lets you submit straight into the Owner Hiring Pipeline.</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-white border border-[#E2DCD0] rounded-sm p-4 max-h-[340px] overflow-y-auto space-y-3">
                  {turns.map((turn, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-sm text-xs sm:text-sm leading-relaxed ${
                        turn.role === 'interviewer'
                          ? 'bg-[#0F1E3D] text-white'
                          : 'bg-[#F3EFE6] text-[#0A1328] ml-4 border border-[#DFD7C6]'
                      }`}
                    >
                      <p className="text-[10px] uppercase tracking-[0.16em] opacity-80 mb-1 font-semibold">
                        {turn.role === 'interviewer'
                          ? 'Lynelle Hiring Interviewer'
                          : applicantName || 'Candidate'}
                      </p>
                      <p>{turn.content}</p>
                    </div>
                  ))}
                  {interviewLoading && (
                    <p className="text-xs text-[#4D5A73] italic">
                      Interviewer is reviewing your answer and preparing the next prompt...
                    </p>
                  )}
                </div>

                {!interviewComplete ? (
                  <div className="space-y-3">
                    <textarea
                      rows={3}
                      value={candidateReply}
                      onChange={(e) => setCandidateReply(e.target.value)}
                      placeholder="Type your response here or tap Voice Answer..."
                      className="w-full bg-white border border-[#D8D0C0] rounded-sm px-3.5 py-2.5 text-sm text-[#0A1328]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleVoiceDictate}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border text-xs font-semibold ${
                            listening
                              ? 'bg-rose-50 border-rose-300 text-rose-800'
                              : 'bg-white border-[#D8D0C0] text-[#0A1328]'
                          }`}
                        >
                          {listening ? (
                            <>
                              <MicOff className="w-3.5 h-3.5" />
                              Listening...
                            </>
                          ) : (
                            <>
                              <Mic className="w-3.5 h-3.5 text-[#8A6D29]" />
                              Voice Answer
                            </>
                          )}
                        </button>
                        {turns.filter((t) => t.role === 'candidate').length >= 1 && (
                          <button
                            type="button"
                            onClick={() => void handleSubmitAnswer(true)}
                            disabled={interviewLoading}
                            className="px-3.5 py-2 rounded-sm border border-[#0F1E3D]/30 bg-white text-xs font-semibold text-[#0F1E3D]"
                          >
                            Finish & Score Now
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSubmitAnswer(false)}
                        disabled={interviewLoading}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold hover:bg-[#1E335E] disabled:opacity-60"
                      >
                        <Send className="w-3.5 h-3.5 text-[#D8B665]" />
                        Send Answer
                      </button>
                    </div>
                  </div>
                ) : (
                  evaluation && (
                    <div className="bg-white border-2 border-[#C6A253] rounded-sm p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Award className="w-6 h-6 text-[#8A6D29]" />
                          <div>
                            <p className="text-xs uppercase tracking-[0.16em] text-[#8A6D29] font-semibold">
                              AI Interview Complete
                            </p>
                            <h3 className="font-serif text-xl text-[#0A1328]">
                              {evaluation.recommendation}
                            </h3>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-sm bg-[#0F1E3D] text-[#D8B665] text-sm font-bold">
                          Fit Score: {Math.round(evaluation.score)} / 100
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#31415C] leading-relaxed">
                        {evaluation.summary}
                      </p>
                      <div className="text-xs text-[#23324D] space-y-1">
                        <p className="font-semibold">Highlighted Strengths:</p>
                        <ul className="list-disc pl-5 space-y-0.5">
                          {evaluation.strengths.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleSaveFinalApplication()}
                        disabled={savingApp}
                        className="w-full py-3 rounded-sm bg-[#175B3A] text-white text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#134B30] disabled:opacity-60 transition-colors"
                      >
                        {savingApp
                          ? 'Submitting to Owner Hiring Inbox...'
                          : 'Confirm & Submit Completed AI Interview to Owner'}
                      </button>
                    </div>
                  )
                )}
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-sm p-3">
                {error}
              </p>
            )}
            {statusMessage && (
              <div
                role="status"
                className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-sm p-4 flex items-start gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{statusMessage}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Candidate Submitted Applications */}
      {myApplications.length > 0 && (
        <div className="bg-white border border-[#E2DCD0] rounded-sm p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#0A1328]">
            Your Submitted Applications ({myApplications.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myApplications.map((app) => (
              <div key={app.id} className="border border-[#E2DCD0] rounded-sm p-4 space-y-2 bg-[#FAF8F4]">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-serif text-lg text-[#0A1328]">{app.jobTitle}</p>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-sm bg-[#0F1E3D] text-[#D8B665] uppercase">
                    {app.stage.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-[#4D5A73]">
                  AI Score: <strong>{app.aiScore}/100</strong> · {app.aiRecommendation}
                </p>
                {app.ownerNotes && (
                  <p className="text-xs text-[#175B3A] bg-emerald-50 border border-emerald-200 rounded-sm p-2">
                    <strong>Owner Note:</strong> {app.ownerNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Share Open Help-Wanted Roles */}
      <ShareWebsiteWidget
        pageTitle={`Now Hiring at ${brandName}`}
        customShareText={`We are hiring at ${brandName}! Browse Store Manager, Fulfillment, and Client Concierge roles & apply with our instant in-app AI interview.`}
        customUrlQuery={selectedJob ? `?apply=${encodeURIComponent(selectedJob.id)}` : ''}
        brandName={brandName}
      />
    </div>
  );
};
