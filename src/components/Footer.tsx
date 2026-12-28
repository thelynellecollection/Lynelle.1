import { useState, type FormEvent } from 'react';
import { isValidEmailFormat } from '../utils/commerce';
import { PWAInstallButton } from './PWAInstallButton';
import type { ViewRoute } from '../types';

interface FooterProps {
  footerTitle: string;
  footerSubtitle: string;
  storeEmailAddress: string;
  onNavigate: (view: ViewRoute) => void;
  onSubscribe: (email: string, frequency: 'weekly' | 'monthly') => Promise<{ savedToCloud: boolean }>;
  onOpenAssistant: () => void;
}

export function Footer({
  footerTitle,
  footerSubtitle,
  storeEmailAddress,
  onNavigate,
  onSubscribe,
  onOpenAssistant,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [frequency, setFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!isValidEmailFormat(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubscribe(email.trim().toLowerCase(), frequency);
      setEmail('');
      setStatusMessage(
        result.savedToCloud
          ? `Subscribed to the ${frequency} dispatch and saved to your account.`
          : `Added to the ${frequency} dispatch for this visit. Sign in anytime to sync across devices.`
      );
    } catch {
      setError('We could not save your subscription right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#080E17] text-[#E5E9F0] border-t border-[#C9A96E]/30 mt-20">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3 mb-2">
            <img
              src="/assets/aistudio/ssw-crest.jpg"
              alt="S.S. Whitmins crest"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-sm object-cover shrink-0"
            />
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7]">
              {footerTitle}
            </h2>
          </div>
          <p className="text-sm text-[#B7C2D1] max-w-md mb-5 leading-relaxed">
            {footerSubtitle}
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-3 max-w-md">
            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3.5 py-2.5 text-sm text-[#F7F2E7] placeholder:text-[#8E9BB0]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Subscribe'}
              </button>
            </div>

            <div className="flex items-center gap-5 text-xs text-[#B7C2D1]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="newsletter-freq"
                  value="weekly"
                  checked={frequency === 'weekly'}
                  onChange={() => setFrequency('weekly')}
                  className="accent-[#C9A96E]"
                />
                Weekly notes
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="newsletter-freq"
                  value="monthly"
                  checked={frequency === 'monthly'}
                  onChange={() => setFrequency('monthly')}
                  className="accent-[#C9A96E]"
                />
                Monthly edition
              </label>
            </div>

            {error && (
              <p role="alert" className="text-xs text-[#F2A6A6]">
                {error}
              </p>
            )}
            {statusMessage && (
              <p role="status" className="text-xs text-[#DFC28B]">
                {statusMessage}
              </p>
            )}
          </form>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <h3 className="font-sans text-xs font-semibold text-[#DFC28B] mb-3">
              Shop
            </h3>
            <ul className="space-y-2 text-[#B7C2D1]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Full Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gifts')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Gift Shop, E-Gift Cards & Care
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('layaway')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Layaway Program
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('rewards')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Rewards & Price Plans
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold text-[#DFC28B] mb-3">
              House
            </h3>
            <ul className="space-y-2 text-[#B7C2D1]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('story')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Our Life Story
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('greeting')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Store Video & Greeting
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Events & Giveaways
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('journal')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  The Journal
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="hover:text-[#DFC28B] transition-colors cursor-pointer"
                >
                  Careers &amp; AI Interview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('policies')}
                  className="hover:text-[#DFC28B] transition-colors cursor-pointer"
                >
                  Safety Guidelines &amp; Rules
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold text-[#DFC28B] mb-3">
              Member Access, Phone &amp; Partners
            </h3>
            <ul className="space-y-2 text-[#B7C2D1]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('customer-auth')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Customer Sign Up &amp; Subscriptions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  My Orders &amp; Payment Vault
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('phone')}
                  className="hover:text-[#DFC28B] transition-colors cursor-pointer"
                >
                  Store Phone &amp; Voicemail System
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#DFC28B] transition-colors cursor-pointer"
                >
                  Direct Contact &amp; Business Partners
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="hover:text-[#F7F2E7] transition-colors cursor-pointer"
                >
                  Voice AI Concierge · {storeEmailAddress}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1D2B40]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="Lynelle app icon"
              className="w-10 h-10 rounded-sm object-cover border border-[#C9A96E]/40 shrink-0"
            />
            <div>
              <p className="text-sm font-medium text-[#F7F2E7]">
                Get The Lynelle Collection App
              </p>
              <p className="text-xs text-[#94A2B8]">
                Add to your iPhone, Android, or computer home screen for full-screen access—no app store needed.
              </p>
            </div>
          </div>
          <PWAInstallButton variant="banner" />
        </div>
      </div>

      <div className="border-t border-[#1D2B40]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 pt-5 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#94A2B8]">
          <span>© 2026 The Lynelle Collection · S.S. Whitmins Company (Missouri)</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="hover:text-[#DFC28B] transition-colors cursor-pointer"
            >
              Hiring &amp; AI Interview
            </button>
            <span aria-hidden="true" className="text-[#2D4569]">·</span>
            <button
              type="button"
              onClick={() => onNavigate('policies')}
              className="hover:text-[#DFC28B] transition-colors cursor-pointer"
            >
              Safety &amp; Rules
            </button>
            <span aria-hidden="true" className="text-[#2D4569]">·</span>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-[#DFC28B] transition-colors cursor-pointer"
            >
              Contact &amp; Partners
            </button>
            <span aria-hidden="true" className="text-[#2D4569]">·</span>
            <button
              type="button"
              onClick={() => onNavigate('employee-auth')}
              className="hover:text-[#DFC28B] transition-colors cursor-pointer"
            >
              Employee Portal
            </button>
            <span aria-hidden="true" className="text-[#2D4569]">·</span>
            <button
              type="button"
              onClick={() => onNavigate('owner-auth')}
              className="hover:text-[#DFC28B] transition-colors cursor-pointer"
            >
              Owner Sign In
            </button>
          </div>
        </div>

        {/* Dedicated Bottom-of-Website & App Master Portals: Queen Sherese & Lady Boss Founder */}
        <div className="max-w-[1280px] mx-auto px-5 md:px-8 pb-12 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('wife-auth')}
            className="w-full text-left p-6 bg-gradient-to-r from-[#281220] via-[#171225] to-[#281220] border-2 border-[#D9A7B3]/75 rounded-sm hover:border-[#DFC28B] transition-colors cursor-pointer space-y-1.5"
          >
            <span className="block font-display text-2xl font-medium text-[#FFFDFC]">
              Sherese, click here, this is your login.
            </span>
            <span className="block text-sm text-[#F2D1DA] leading-relaxed">
              This login is only for you — and you only, the one and only exalted royal queen, empress, your highness.
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('lady-boss-auth')}
            className="w-full text-left p-6 bg-gradient-to-r from-[#1A0D0E] via-[#2B1218] to-[#080E17] border-2 border-[#C9A96E]/80 rounded-sm hover:border-[#F2D1DA] transition-colors cursor-pointer space-y-1.5"
          >
            <span className="block font-display text-2xl font-medium text-[#DFC28B]">
              Lady Boss Master Login Portal
            </span>
            <span className="block text-sm text-[#EADDE2] leading-relaxed">
              Founder’s Command Suite — future wealth investments, business tech gears, industry strategy &amp; our built-from-the-floor-up story.
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
