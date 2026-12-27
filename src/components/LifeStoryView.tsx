import { ArrowRight, Edit3, Film } from 'lucide-react';
import type { SiteContent, ViewRoute } from '../types';

interface LifeStoryViewProps {
  content: SiteContent;
  isAdmin: boolean;
  onNavigate: (view: ViewRoute) => void;
  onOpenOwnerEditor: () => void;
}

export function LifeStoryView({
  content,
  isAdmin,
  onNavigate,
  onOpenOwnerEditor,
}: LifeStoryViewProps) {
  const chapters = [
    {
      numeral: '01',
      title: content.lifeStoryChapter1Title,
      body: content.lifeStoryChapter1Body,
    },
    {
      numeral: '02',
      title: content.lifeStoryChapter2Title,
      body: content.lifeStoryChapter2Body,
    },
    {
      numeral: '03',
      title: content.lifeStoryChapter3Title,
      body: content.lifeStoryChapter3Body,
    },
  ];

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-14">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.08em] text-[#846427] mb-2">
            S.S. Whitmins Company · Family Heritage
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-[#0D1829] leading-[1.06]">
            {content.lifeStoryTitle}
          </h1>
          <p className="text-base text-[#4A576B] mt-3 leading-relaxed">
            {content.lifeStorySubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('greeting')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] transition-colors cursor-pointer"
          >
            <Film className="w-4 h-4 text-[#846427]" aria-hidden="true" />
            Watch Store Video & Greeting
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenOwnerEditor}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              Edit Our Life Story
            </button>
          )}
        </div>
      </div>

      {/* Royal Dedication Crest Frame */}
      <div className="bg-[#080E17] text-[#F5EFE2] border border-[#C9A96E]/35 rounded-sm px-6 py-10 md:px-14 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-3 flex justify-center">
          <img
            src="/assets/aistudio/ssw-crest.jpg"
            alt="S.S. Whitmins royal crest"
            referrerPolicy="no-referrer"
            className="w-40 h-40 md:w-48 md:h-48 object-contain rounded-sm"
          />
        </div>

        <div className="lg:col-span-6 text-center space-y-4">
          <p className="text-xs font-medium tracking-[0.16em] text-[#D4B883]">
            In Loving Devotion
          </p>
          <div
            aria-hidden="true"
            className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#C9AA71] to-transparent"
          />
          <blockquote className="font-display italic text-2xl md:text-[1.8rem] font-normal text-[#F7F2E7] leading-relaxed">
            {content.lifeStoryQuote}
          </blockquote>
          <p className="text-xs text-[#B7C2D1] tracking-wide">
            {content.greetingHostSignature}
          </p>
        </div>

        <div className="lg:col-span-3 flex justify-center">
          <img
            src="/assets/aistudio/lynelle-emblem.jpg"
            alt="S.S. Whitmins The Lynelle Collection emblem"
            referrerPolicy="no-referrer"
            className="w-40 h-40 md:w-48 md:h-48 object-contain rounded-sm"
          />
        </div>
      </div>

      {/* Editorial Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {chapters.map((chapter) => (
          <article
            key={chapter.numeral}
            className="bg-white border border-[#D4D8E2] rounded-sm p-7 md:p-8 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <p className="font-mono text-xs text-[#846427] tracking-widest">
                {chapter.numeral}
              </p>
              <h2 className="font-display text-2xl md:text-[1.75rem] font-medium text-[#0D1829] leading-snug">
                {chapter.title}
              </h2>
              <div className="space-y-3 text-sm text-[#4A576B] leading-relaxed whitespace-pre-line">
                {chapter.body}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Closing CTA */}
      <div className="bg-[#ECEEF2] border border-[#D4D8E2] rounded-sm p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#846427] mb-1">Continue Exploring</p>
          <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
            Meet the house in person through our Store Greeting & Catalog
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
          >
            Explore Catalog
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('greeting')}
            className="px-5 py-2.5 text-sm font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#F7F7F9] transition-colors cursor-pointer"
          >
            Store Video & Greeting
          </button>
        </div>
      </div>
    </section>
  );
}
