import React, { useState } from 'react';
import { Check, Copy, Mail, MessageSquare, Share2, Sparkles } from 'lucide-react';
import { HERO_IMAGE } from '../data/seedData';

interface ShareWebsiteWidgetProps {
  compact?: boolean;
  pageTitle?: string;
  customShareText?: string;
  customUrlQuery?: string;
  brandName?: string;
}

export const ShareWebsiteWidget: React.FC<ShareWebsiteWidgetProps> = ({
  compact = false,
  pageTitle = 'The Lynelle Collection by S.S. Whitmins Company',
  customShareText,
  customUrlQuery = '',
  brandName = 'The Lynelle Collection · S.S. Whitmins Company',
}) => {
  const [copiedMode, setCopiedMode] = useState<'link' | 'caption' | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://sswhitmins.com';
  const shareUrl = customUrlQuery ? `${origin}${customUrlQuery}` : origin;
  const shareCopy =
    customShareText ||
    `Discover ${brandName} — heirloom gifts, signature home fragrance, interest-free layaway, careers, and 24-hour personal concierge care.`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareCopy);
  const encodedTitle = encodeURIComponent(pageTitle);
  const encodedMedia = encodeURIComponent(HERO_IMAGE);

  const socialChannels = [
    {
      id: 'facebook',
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      tone: 'bg-[#1877F2]/10 border-[#1877F2]/30 text-[#0B3D91] hover:bg-[#1877F2] hover:text-white',
    },
    {
      id: 'x',
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      tone: 'bg-[#111827]/5 border-[#111827]/20 text-[#111827] hover:bg-[#111827] hover:text-white',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      tone: 'bg-[#0A66C2]/10 border-[#0A66C2]/30 text-[#0A4E91] hover:bg-[#0A66C2] hover:text-white',
    },
    {
      id: 'pinterest',
      label: 'Pinterest',
      href: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodedMedia}&description=${encodedText}`,
      tone: 'bg-[#B91C1C]/10 border-[#B91C1C]/30 text-[#7F1D1D] hover:bg-[#B91C1C] hover:text-white',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareCopy} ${shareUrl}`)}`,
      tone: 'bg-[#065F46]/10 border-[#065F46]/30 text-[#065F46] hover:bg-[#065F46] hover:text-white',
    },
  ];

  const handleCopy = async (mode: 'link' | 'caption') => {
    const value =
      mode === 'link'
        ? shareUrl
        : `${shareCopy}\n\nVisit here: ${shareUrl}\n#TheLynelleCollection #SSWhitmins #LuxuryGifts #ShopSmall`;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2400);
    } catch {
      setCopiedMode(null);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: pageTitle,
          text: shareCopy,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled native share sheet; keep UI calm
      }
    }
    void handleCopy('caption');
  };

  return (
    <div
      className={`rounded-sm border border-[#E2DCD0] bg-white ${
        compact ? 'p-4' : 'p-6 sm:p-8 shadow-sm'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A6D29] font-semibold flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5" />
            Share Website & App Across Social Media
          </p>
          <h3 className="font-serif text-xl sm:text-2xl text-[#0A1328] mt-1">
            Invite Friends, Shoppers & Applicants
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#0F1E3D] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#1E335E] transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D8B665]" />
            Quick Share Sheet
          </button>
          <button
            type="button"
            onClick={() => void handleCopy('link')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#C6A253]/50 bg-[#FDF9F0] text-[#0A1328] text-xs font-semibold hover:bg-[#F3E9D2] transition-colors whitespace-nowrap"
          >
            {copiedMode === 'link' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                Link Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#8A6D29]" />
                Copy Website Link
              </>
            )}
          </button>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-[#4D5A73] mb-4 max-w-2xl">
        Share The Lynelle Collection website, catalog, careers page, or policies straight to your social media channels, text messages, or email list in one click.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {socialChannels.map((ch) => (
          <a
            key={ch.id}
            href={ch.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border text-xs font-semibold transition-colors whitespace-nowrap ${ch.tone}`}
          >
            {ch.label}
          </a>
        ))}

        <button
          type="button"
          onClick={() => void handleCopy('caption')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E1306C]/30 bg-[#FFF5F8] text-[#9D174D] text-xs font-semibold hover:bg-[#9D174D] hover:text-white transition-colors whitespace-nowrap"
        >
          {copiedMode === 'caption' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied for Instagram & TikTok
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Post for Instagram / TikTok
            </>
          )}
        </button>

        <a
          href={`sms:?&body=${encodeURIComponent(`${shareCopy} ${shareUrl}`)}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#D8B665]/60 bg-[#FAF7F2] text-[#0A1328] text-xs font-semibold hover:bg-[#EFE8DA] transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#8A6D29]" />
          SMS Text
        </a>

        <a
          href={`mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareCopy}\n\nExplore our store & app: ${shareUrl}`)}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#D8B665]/60 bg-[#FAF7F2] text-[#0A1328] text-xs font-semibold hover:bg-[#EFE8DA] transition-colors whitespace-nowrap"
        >
          <Mail className="w-3.5 h-3.5 text-[#8A6D29]" />
          Email Friend
        </a>
      </div>
    </div>
  );
};
