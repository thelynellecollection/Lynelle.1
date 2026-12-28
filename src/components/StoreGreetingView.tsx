import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Film, Link2, Mail, Save, Send, Sparkles, Square, Upload, Video } from 'lucide-react';
import type { SiteContent } from '../types';
import { ShareWebsiteWidget } from './ShareWebsiteWidget';

type PresenterTopic =
  | 'business_story'
  | 'owner_guide'
  | 'employee_guide'
  | 'customer_brochure'
  | 'grand_opening';

interface StoreGreetingViewProps {
  content: SiteContent;
  isAdmin: boolean;
  onSaveGreeting: (patch: Partial<SiteContent>) => Promise<void>;
  onUploadVideoFile: (file: Blob, mimeType: string) => Promise<string | null>;
  onEmailVideoCopy?: (input: {
    recipientEmail: string;
    videoUrl: string;
    topicTitle: string;
    note: string;
  }) => Promise<void>;
  feedback: string;
}

function parseEmbedUrl(rawUrl: string): { kind: 'video' | 'iframe' | 'none'; src: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { kind: 'none', src: '' };

  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('blob:')) {
    return { kind: 'video', src: trimmed };
  }

  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:') return { kind: 'none', src: '' };
    const host = u.hostname.toLowerCase();

    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: 'iframe', src: `https://www.youtube.com/embed/${id}` };
      }
    }
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/embed/')[1]?.split('/')[0];
      if (id && /^[a-zA-Z0-9_-]{6,20}$/.test(id)) {
        return { kind: 'iframe', src: `https://www.youtube.com/embed/${id}` };
      }
    }
    if (host.endsWith('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (id && /^\d{5,15}$/.test(id)) {
        return { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` };
      }
    }
    if (/\.(mp4|webm|mov)(\?.*)?$/i.test(u.pathname)) {
      return { kind: 'video', src: trimmed };
    }
  } catch {
    return { kind: 'none', src: '' };
  }
  return { kind: 'none', src: '' };
}

export function StoreGreetingView({
  content,
  isAdmin,
  onSaveGreeting,
  onUploadVideoFile,
  onEmailVideoCopy,
  feedback,
}: StoreGreetingViewProps) {
  const [showStudio, setShowStudio] = useState(false);
  const [title, setTitle] = useState(content.greetingTitle);
  const [subtitle, setSubtitle] = useState(content.greetingSubtitle);
  const [message, setMessage] = useState(content.greetingMessage);
  const [signature, setSignature] = useState(content.greetingHostSignature);
  const [videoUrl, setVideoUrl] = useState(content.greetingVideoUrl);
  const [caption, setCaption] = useState(content.greetingVideoCaption);
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [studioError, setStudioError] = useState('');
  const [studioStatus, setStudioStatus] = useState('');
  const [generatingAiVideo, setGeneratingAiVideo] = useState(false);
  const [aiTopic, setAiTopic] = useState<PresenterTopic>('business_story');
  const [aiCustomFocus, setAiCustomFocus] = useState('');
  const [generatedVideos, setGeneratedVideos] = useState<Partial<Record<PresenterTopic, string>>>({});
  const [copyRecipientEmail, setCopyRecipientEmail] = useState('godsgreatness2021@gmail.com');
  const [sendingEmailCopy, setSendingEmailCopy] = useState(false);
  const [emailCopyStatus, setEmailCopyStatus] = useState('');

  // Optional live browser webcam recorder
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setTitle(content.greetingTitle);
    setSubtitle(content.greetingSubtitle);
    setMessage(content.greetingMessage);
    setSignature(content.greetingHostSignature);
    setVideoUrl(content.greetingVideoUrl);
    setCaption(content.greetingVideoCaption);
  }, [content]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      liveStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [localPreviewUrl]);

  const activeMedia = parseEmbedUrl(localPreviewUrl || content.greetingVideoUrl);

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStudioError('');
    setStudioStatus('');

    if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
      setStudioError('Please choose an MP4, WebM, or MOV video file.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setStudioError('Video file must be 25 MB or smaller.');
      return;
    }

    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);

    if (!isAdmin) {
      setStudioStatus(
        'Video loaded in local preview. Sign in with your Owner Google account to upload and publish it to visitors.'
      );
      return;
    }

    setUploading(true);
    try {
      const uploadedUrl = await onUploadVideoFile(file, file.type);
      if (uploadedUrl) {
        setVideoUrl(uploadedUrl);
        await onSaveGreeting({ greetingVideoUrl: uploadedUrl });
        setStudioStatus('Store video uploaded and published to your greeting page.');
      }
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleStartRecording = async () => {
    setStudioError('');
    setStudioStatus('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStudioError('Your browser does not support live video recording. Upload an MP4 or WebM file instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      liveStreamRef.current = stream;
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
        void liveVideoRef.current.play();
      }
      recordedChunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        liveStreamRef.current = null;
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        const preview = URL.createObjectURL(blob);
        setLocalPreviewUrl(preview);
        if (isAdmin) {
          setUploading(true);
          try {
            const uploadedUrl = await onUploadVideoFile(blob, mimeType);
            if (uploadedUrl) {
              setVideoUrl(uploadedUrl);
              await onSaveGreeting({ greetingVideoUrl: uploadedUrl });
              setStudioStatus('Recorded greeting saved and published.');
            }
          } catch (err) {
            setStudioError(err instanceof Error ? err.message : 'Could not upload recorded greeting.');
          } finally {
            setUploading(false);
          }
        } else {
          setStudioStatus('Greeting recorded in preview. Sign in as Owner to publish it permanently.');
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setStudioError('Camera or microphone permission was denied.');
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const handleSaveText = async (e: FormEvent) => {
    e.preventDefault();
    setStudioError('');
    setStudioStatus('');
    if (title.trim().length < 2 || message.trim().length < 10) {
      setStudioError('Please enter a greeting title and welcome message (10+ characters).');
      return;
    }
    if (videoUrl.trim() && parseEmbedUrl(videoUrl.trim()).kind === 'none') {
      setStudioError(
        'Video URL must be an uploaded clip (/uploads/...), a YouTube/Vimeo https:// link, or a direct https:// MP4/WebM URL.'
      );
      return;
    }
    setSaving(true);
    try {
      await onSaveGreeting({
        greetingTitle: title.trim(),
        greetingSubtitle: subtitle.trim(),
        greetingMessage: message.trim(),
        greetingHostSignature: signature.trim(),
        greetingVideoUrl: videoUrl.trim(),
        greetingVideoCaption: caption.trim(),
      });
      setStudioStatus(
        isAdmin
          ? 'Store greeting and video settings published live.'
          : 'Updated in preview. Sign in with your Owner Google account to publish permanently.'
      );
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : 'Could not save greeting.');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAiVideo = async (topicOverride?: PresenterTopic) => {
    const chosenTopic = topicOverride || aiTopic;
    setAiTopic(chosenTopic);
    setStudioError('');
    setStudioStatus('');
    setGeneratingAiVideo(true);
    try {
      const resp = await fetch('/api/ai/generate-presenter-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: chosenTopic,
          customFocus: aiCustomFocus.trim() || undefined,
        }),
      });
      const data = (await resp.json()) as {
        url?: string;
        caption?: string;
        error?: string;
      };
      if (!resp.ok || !data.url) {
        setStudioError(
          data.error ||
            'Could not generate live-action AI video right now. Check Settings > Paid API Key or upload an MP4 below.'
        );
        return;
      }
      setGeneratedVideos((prev) => ({ ...prev, [chosenTopic]: data.url }));
      setLocalPreviewUrl('');
      setVideoUrl(data.url);
      if (data.caption) setCaption(data.caption);
      await onSaveGreeting({
        greetingVideoUrl: data.url,
        greetingVideoCaption: data.caption || caption,
      });
      setStudioStatus(
        isAdmin
          ? 'Real-people AI video generated & published live to your store video stage!'
          : 'Real-people AI video generated cleanly and playing on stage!'
      );
    } catch (err) {
      setStudioError(
        err instanceof Error ? err.message : 'Network error generating real-people AI video.'
      );
    } finally {
      setGeneratingAiVideo(false);
    }
  };

  const activeAiClipUrl = generatedVideos[aiTopic];

  const handleDispatchVideoEmailCopy = async () => {
    setEmailCopyStatus('');
    setSendingEmailCopy(true);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const rawClip =
        activeAiClipUrl ||
        generatedVideos.owner_guide ||
        generatedVideos.business_story ||
        content.greetingVideoUrl ||
        '';
      const fullVideoLink = rawClip.startsWith('http')
        ? rawClip
        : rawClip
        ? `${origin}${rawClip}`
        : `${origin}?view=greeting`;

      if (onEmailVideoCopy) {
        await onEmailVideoCopy({
          recipientEmail: copyRecipientEmail.trim() || 'godsgreatness2021@gmail.com',
          videoUrl: fullVideoLink,
          topicTitle: `Owner All-About Business Video (${aiTopic.replace('_', ' ')})`,
          note: `Link to your real-people AI business explanation video: ${fullVideoLink}`,
        });
      }
      setEmailCopyStatus(
        `Saved & dispatched a copy for ${copyRecipientEmail.trim()}! You can also click "Open Email App" to mail it directly.`
      );
    } catch (err) {
      setEmailCopyStatus(err instanceof Error ? err.message : 'Unable to save video copy.');
    } finally {
      setSendingEmailCopy(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.08em] text-[#846427] mb-2">
            Store Video & Personal Greeting
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-[#0D1829] leading-[1.06]">
            {content.greetingTitle}
          </h1>
          <p className="text-base text-[#4A576B] mt-3 leading-relaxed">
            {content.greetingSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowStudio((prev) => !prev)}
          className="self-start lg:self-auto inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
        >
          <Upload className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
          {showStudio ? 'Hide Video & Greeting Studio' : 'Upload Video / Edit Greeting'}
        </button>
      </div>

      {feedback && (
        <p role="status" className="text-sm text-[#1D5C4B]">
          {feedback}
        </p>
      )}

      {/* Main Split: Store Video Showcase + Written Greeting */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#080E17] border border-[#C9A96E]/35 rounded-sm overflow-hidden aspect-video flex items-center justify-center relative">
            {recording ? (
              <video
                ref={liveVideoRef}
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : activeAiClipUrl ? (
              <video
                key={activeAiClipUrl}
                src={activeAiClipUrl}
                controls
                playsInline
                className="w-full h-full object-cover bg-black"
              />
            ) : activeMedia.kind === 'video' ? (
              <video
                key={activeMedia.src}
                src={activeMedia.src}
                controls
                playsInline
                className="w-full h-full object-cover bg-black"
              />
            ) : activeMedia.kind === 'iframe' ? (
              <iframe
                src={activeMedia.src}
                title="Store welcome video"
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="text-center px-8 py-10 space-y-5 max-w-md">
                <img
                  src="/assets/aistudio/lynelle-emblem.jpg"
                  alt="S.S. Whitmins The Lynelle Collection"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 mx-auto object-contain rounded-sm"
                />
                <div className="space-y-2">
                  <p className="font-display text-2xl text-[#F7F2E7]">
                    Store Story &amp; Real-People AI Video Stage
                  </p>
                  <p className="text-xs text-[#B7C2D1] leading-relaxed">
                    Generate a cinematic real-people AI video explaining S.S. Whitmins, the dedication to Sherese Lynelle Sarrafian, and every tutorial below—or upload/record your own.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={generatingAiVideo}
                    onClick={() => void handleGenerateAiVideo('business_story')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    {generatingAiVideo ? 'Building Real-People AI Video...' : 'Build Story Video with AI'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowStudio(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#C9A96E]/60 text-[#F7F2E7] rounded-sm hover:bg-[#10233F] cursor-pointer"
                  >
                    <Film className="w-3.5 h-3.5" aria-hidden="true" />
                    Upload / Record Video
                  </button>
                </div>
              </div>
            )}
          </div>
          {content.greetingVideoCaption && (
            <p className="text-xs text-[#4A576B]">{content.greetingVideoCaption}</p>
          )}

          {/* 4-Channel Real-People AI Video Selector */}
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0D1829] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                AI-Built Live-People Video Series (Click to Generate &amp; Watch)
              </p>
              {generatingAiVideo && (
                <span className="text-[11px] font-medium text-[#846427]">
                  Rendering photorealistic MP4 (~30–60s)...
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  ['business_story', '1. Company Life Story, Dedication & Purpose'],
                  ['owner_guide', '2. Owner Video Tutorial (All About Your Business)'],
                  ['employee_guide', '3. Employee Video Tutorial (Shifts & Safety)'],
                  ['customer_brochure', '4. Customer Brochure Video (Shop & Rewards)'],
                  ['grand_opening', '5. COMING SOON · Grand Opening Celebration Video'],
                ] as const
              ).map(([topicKey, label]) => {
                const isSelected = aiTopic === topicKey;
                const hasGenerated = Boolean(generatedVideos[topicKey]);
                return (
                  <button
                    key={topicKey}
                    type="button"
                    disabled={generatingAiVideo}
                    onClick={() => void handleGenerateAiVideo(topicKey)}
                    className={`text-left px-3 py-2.5 rounded-sm border text-xs font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                        : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2] hover:border-[#10233F]'
                    }`}
                  >
                    <span>{label}</span>
                    {hasGenerated && (
                      <span className="block text-[10px] text-[#DFC28B] mt-0.5">
                        ✓ Rendered — click to replay / refresh
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiCustomFocus}
                onChange={(e) => setAiCustomFocus(e.target.value)}
                placeholder="Optional custom focus (e.g., highlight Sherese Lynelle, Missouri schools, or layaway)..."
                className="flex-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#0D1829]"
              />
              <button
                type="button"
                disabled={generatingAiVideo}
                onClick={() => void handleGenerateAiVideo(aiTopic)}
                className="px-4 py-1.5 text-xs font-semibold bg-[#846427] text-white rounded-sm hover:bg-[#6E521F] disabled:opacity-60 shrink-0 cursor-pointer"
              >
                {generatingAiVideo ? 'Generating...' : 'Generate Selected Video'}
              </button>
            </div>
            {studioError && !showStudio && (
              <p role="alert" className="text-xs text-[#9B2C2C]">
                {studioError}
              </p>
            )}
            {studioStatus && !showStudio && (
              <p role="status" className="text-xs text-[#1D5C4B]">
                {studioStatus}
              </p>
            )}
          </div>

          {/* Dedicated Spot: Email Owner a Copy of the All-About Business Video */}
          <div className="bg-[#FAF7F2] border border-[#C9A96E] rounded-sm p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#0D1829] flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-[#846427]" aria-hidden="true" />
              Email Me a Copy — Owner &ldquo;All About Your Business&rdquo; Live-People Video
            </p>
            <p className="text-[11px] text-[#4A576B]">
              Keep your own permanent copy of the business overview video sent straight to your email so you always understand every aspect of your storefront &amp; portal.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={copyRecipientEmail}
                onChange={(e) => setCopyRecipientEmail(e.target.value)}
                aria-label="Email address for All About Video copy"
                className="flex-1 bg-white border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs text-[#0D1829]"
              />
              <button
                type="button"
                disabled={sendingEmailCopy}
                onClick={() => void handleDispatchVideoEmailCopy()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#10233F] text-white rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#DFC28B]" />
                {sendingEmailCopy ? 'Sending Copy...' : 'Send Copy to My Inbox'}
              </button>
              <a
                href={`mailto:${encodeURIComponent(copyRecipientEmail)}?subject=${encodeURIComponent(`${content.brandName} — Copy of Owner All-About Business Video`)}&body=${encodeURIComponent(`Your personal copy of the Owner All-About Your Business Video & Portal Link:\n\n${typeof window !== 'undefined' ? window.location.origin : ''}${activeAiClipUrl || content.greetingVideoUrl || '?view=greeting'}\n\nThank you for leading ${content.brandName}.`)}`}
                className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold border border-[#C6A253] bg-white text-[#0D1829] rounded-sm hover:bg-[#F3E9D2]"
              >
                Open Email App
              </a>
            </div>
            {emailCopyStatus && (
              <p role="status" className="text-[11px] text-[#1D5C4B]">
                {emailCopyStatus}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-7 md:p-9 space-y-5">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/ssw-crest.jpg"
              alt="S.S. Whitmins crest"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-sm object-cover shrink-0"
            />
            <div>
              <p className="text-xs font-medium text-[#846427]">Founder’s Greeting</p>
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                A Note to Every Guest
              </h2>
            </div>
          </div>

          <div className="text-sm text-[#324054] leading-relaxed whitespace-pre-line">
            {content.greetingMessage}
          </div>

          <div className="pt-4 border-t border-[#ECEEF2]">
            <p className="font-display italic text-lg text-[#0D1829]">
              {content.greetingHostSignature}
            </p>
          </div>
        </div>
      </div>

      {/* Owner Video Upload & Greeting Editor Studio */}
      {showStudio && (
        <div className="bg-white border border-[#C9A96E]/60 rounded-sm p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4">
            <div>
              <p className="text-xs font-medium text-[#846427]">Owner Greeting Studio</p>
              <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
                Upload Video, Record Live, or Edit Welcome Text
              </h2>
            </div>
            {!isAdmin && (
              <p className="text-xs text-[#4A576B] max-w-xs">
                Preview mode active — sign in with your Owner Google account to publish video uploads permanently.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col items-center justify-center gap-2 p-6 border border-dashed border-[#A7B2C4] bg-[#F7F7F9] rounded-sm hover:border-[#10233F] transition-colors cursor-pointer text-center">
              <Upload className="w-5 h-5 text-[#10233F]" aria-hidden="true" />
              <span className="text-sm font-medium text-[#0D1829]">
                {uploading ? 'Uploading video...' : 'Upload Video File (MP4, WebM, MOV · max 25 MB)'}
              </span>
              <span className="text-xs text-[#4A576B]">
                Choose a store tour or welcome greeting from your computer or phone
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleFileSelected}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            <div className="flex flex-col items-center justify-center gap-3 p-6 border border-[#D4D8E2] bg-[#F7F7F9] rounded-sm text-center">
              <Video className="w-5 h-5 text-[#846427]" aria-hidden="true" />
              <p className="text-sm font-medium text-[#0D1829]">
                Record a Live Store Greeting
              </p>
              <p className="text-xs text-[#4A576B]">
                Use your camera and microphone to record a personal welcome directly here.
              </p>
              {recording ? (
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#9B2C2C] text-white rounded-sm cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  Stop & Save Recording
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleStartRecording()}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  Start Camera Recording
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSaveText} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="greeting-title-input" className="block text-xs font-medium text-[#4A576B] mb-1">
                  Page Headline
                </label>
                <input
                  id="greeting-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                />
              </div>
              <div>
                <label htmlFor="greeting-sig-input" className="block text-xs font-medium text-[#4A576B] mb-1">
                  Founder / Host Signature
                </label>
                <input
                  id="greeting-sig-input"
                  type="text"
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  maxLength={120}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="greeting-sub-input" className="block text-xs font-medium text-[#4A576B] mb-1">
                Page Subtitle
              </label>
              <input
                id="greeting-sub-input"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                maxLength={260}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="greeting-video-url" className="block text-xs font-medium text-[#4A576B] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Video URL (YouTube, Vimeo, or Uploaded Clip)
                  </span>
                </label>
                <input
                  id="greeting-video-url"
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or leave blank"
                  maxLength={500}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                />
              </div>
              <div>
                <label htmlFor="greeting-caption" className="block text-xs font-medium text-[#4A576B] mb-1">
                  Video Caption
                </label>
                <input
                  id="greeting-caption"
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={240}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="greeting-message" className="block text-xs font-medium text-[#4A576B] mb-1">
                Written Store Greeting
              </label>
              <textarea
                id="greeting-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={2500}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
              />
            </div>

            {studioError && (
              <p role="alert" className="text-xs text-[#9B2C2C]">
                {studioError}
              </p>
            )}
            {studioStatus && (
              <p role="status" className="text-xs text-[#1D5C4B]">
                {studioStatus}
              </p>
            )}

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
              {saving ? 'Saving...' : 'Save Greeting & Video Settings'}
            </button>
          </form>
        </div>
      )}

      <ShareWebsiteWidget
        pageTitle={`${content.brandName} — Watch Our Store Story & Video`}
        brandName={content.brandName}
      />
    </section>
  );
}
