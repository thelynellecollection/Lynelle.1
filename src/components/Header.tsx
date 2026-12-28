import { useState } from 'react';
import { Briefcase, LogOut, Menu, MessageCircle, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { LuxuryRadioPlayer } from './LuxuryRadioPlayer';
import type { ViewRoute } from '../types';

export type HeaderPortalRole = 'guest' | 'customer' | 'employee' | 'owner';

interface HeaderProps {
  brandName: string;
  activeView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
  bagCount: number;
  onOpenBag: () => void;
  assistantLabel?: string;
  onOpenAssistant?: () => void;
  portalRole: HeaderPortalRole;
  isStaffWorkspace?: boolean;
  onSignOut?: () => Promise<void>;
}

const CUSTOMER_DESKTOP_NAV: Array<{ id: ViewRoute; label: string }> = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'wife-sanctuary', label: 'Sherese & Diary' },
  { id: 'lady-boss-auth', label: 'Lady Boss Suite' },
  { id: 'story', label: 'Our Story' },
  { id: 'greeting', label: 'Store Video' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact & Partners' },
  { id: 'account', label: 'Account' },
];

const CUSTOMER_MOBILE_NAV: Array<{ id: ViewRoute; label: string }> = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'gifts', label: 'Gift Shop & Client Care' },
  { id: 'layaway', label: 'Layaway Program' },
  { id: 'careers', label: 'Careers & AI Interview' },
  { id: 'phone', label: 'Store Phone & Voicemail' },
  { id: 'policies', label: 'Safety, Rules & Policies' },
  { id: 'contact', label: 'Contact, Email & Partners' },
  { id: 'story', label: 'Our Life Story' },
  { id: 'greeting', label: 'Store Video & Greeting' },
  { id: 'rewards', label: 'Rewards Card' },
  { id: 'community', label: 'Community & Journal' },
  { id: 'wife-sanctuary', label: 'Sherese Gallery, Poems & Diary' },
  { id: 'lady-boss-auth', label: 'Lady Boss Master Login Portal' },
  { id: 'account', label: 'Account' },
];

export function Header({
  brandName,
  activeView,
  onNavigate,
  bagCount,
  onOpenBag,
  assistantLabel = 'Ask Lynelle',
  onOpenAssistant,
  portalRole,
  isStaffWorkspace = false,
  onSignOut,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: ViewRoute) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  const isEmployeeMode =
    portalRole === 'employee' ||
    activeView === 'employee-auth' ||
    activeView === 'employee-portal';
  const isOwnerAuthMode =
    activeView === 'owner-auth' ||
    activeView === 'owner-studio' ||
    activeView === 'lady-boss-auth' ||
    activeView === 'lady-boss-portal';

  return (
    <header className="sticky top-0 z-40 bg-[#080E17]/95 backdrop-blur-sm border-b border-[#C9A96E]/30">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-5 md:px-8 h-16 flex items-center justify-between gap-2 md:gap-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="min-w-0 inline-flex items-center gap-1.5 sm:gap-2.5 font-display text-[15px] sm:text-xl md:text-[1.35rem] font-medium tracking-wide text-[#F7F2E7] whitespace-nowrap cursor-pointer hover:text-[#DFC28B] transition-colors"
        >
          <img
            src="/assets/aistudio/ssw-crest.jpg"
            alt="S.S. Whitmins crest"
            referrerPolicy="no-referrer"
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-sm object-cover shrink-0"
          />
          <span className="truncate">{brandName}</span>
        </button>

        {isEmployeeMode && !isOwnerAuthMode ? (
          <nav
            aria-label="Employee navigation"
            className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#CBD3DF]"
          >
            <button
              type="button"
              onClick={() =>
                handleNav(portalRole === 'employee' ? 'employee-portal' : 'employee-auth')
              }
              className={`relative inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeView === 'employee-portal' || activeView === 'employee-auth'
                  ? 'text-[#DFC28B]'
                  : 'text-[#CBD3DF] hover:text-[#F7F2E7]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Employee Portal</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('policies')}
              className="py-1 whitespace-nowrap shrink-0 text-[#CBD3DF] hover:text-[#F7F2E7] transition-colors cursor-pointer"
            >
              Safety &amp; Rules
            </button>
            <button
              type="button"
              onClick={() => handleNav('phone')}
              className="py-1 whitespace-nowrap shrink-0 text-[#CBD3DF] hover:text-[#F7F2E7] transition-colors cursor-pointer"
            >
              Store Phone
            </button>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="py-1 whitespace-nowrap shrink-0 text-[#CBD3DF] hover:text-[#F7F2E7] transition-colors cursor-pointer"
            >
              Customer View
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-3 xl:gap-5 text-[13px] font-medium text-[#CBD3DF]"
          >
            {CUSTOMER_DESKTOP_NAV.map((item) => {
              const targetView: ViewRoute =
                item.id === 'account'
                  ? portalRole === 'owner'
                    ? 'owner-studio'
                    : portalRole === 'customer'
                    ? 'account'
                    : 'customer-auth'
                  : item.id;

              const isActive =
                activeView === targetView ||
                (item.id === 'community' && activeView === 'journal') ||
                (item.id === 'lady-boss-auth' &&
                  (activeView === 'lady-boss-auth' || activeView === 'lady-boss-portal')) ||
                (item.id === 'account' &&
                  (activeView === 'customer-auth' ||
                    activeView === 'owner-studio' ||
                    activeView === 'owner-auth'));

              const label =
                item.id === 'account'
                  ? portalRole === 'owner'
                    ? 'Owner Studio'
                    : portalRole === 'customer'
                    ? 'My Account'
                    : 'Sign In'
                  : item.label;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(targetView)}
                  className={`relative inline-flex items-center gap-1.5 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#DFC28B]'
                      : 'text-[#CBD3DF] hover:text-[#F7F2E7]'
                  }`}
                >
                  {item.id === 'account' && portalRole === 'owner' && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                  )}
                  <span>{label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#C9A96E]"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <LuxuryRadioPlayer />

          {onOpenAssistant && (
            <button
              type="button"
              onClick={onOpenAssistant}
              aria-label="Open 24-hour voice AI assistant"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-medium border border-[#C9A96E]/55 bg-[#10233F] text-[#F7F2E7] rounded-sm hover:bg-[#19335A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
              <span className="hidden sm:inline">{assistantLabel}</span>
            </button>
          )}

          {isStaffWorkspace || activeView === 'employee-portal' || activeView === 'employee-auth' ? (
            onSignOut && portalRole !== 'guest' ? (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium border border-[#C9A96E]/50 text-[#DFC28B] rounded-sm hover:bg-[#13233A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNav('customer-auth')}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium border border-[#2D4569] text-[#CBD3DF] rounded-sm hover:text-[#F7F2E7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Customer Sign In
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open shopping bag, ${bagCount} items`}
              className="inline-flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bag ({bagCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 text-[#F7F2E7] hover:bg-[#13233A] rounded-sm transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#C9A96E]/25 bg-[#0B1524] px-5 py-4 flex flex-col gap-1"
        >
          {isEmployeeMode && !isOwnerAuthMode ? (
            <>
              <button
                type="button"
                onClick={() =>
                  handleNav(portalRole === 'employee' ? 'employee-portal' : 'employee-auth')
                }
                className="text-left py-2.5 px-2 text-sm font-medium rounded-sm text-[#DFC28B] bg-[#13233A] cursor-pointer"
              >
                Employee Portal
              </button>
              <button
                type="button"
                onClick={() => handleNav('home')}
                className="text-left py-2.5 px-2 text-sm font-medium rounded-sm text-[#CBD3DF] hover:text-[#F7F2E7] hover:bg-[#13233A]/60 cursor-pointer"
              >
                Customer View
              </button>
            </>
          ) : (
            CUSTOMER_MOBILE_NAV.map((item) => {
              const targetView: ViewRoute =
                item.id === 'account'
                  ? portalRole === 'owner'
                    ? 'owner-studio'
                    : portalRole === 'customer'
                    ? 'account'
                    : 'customer-auth'
                  : item.id;
              const label =
                item.id === 'account'
                  ? portalRole === 'owner'
                    ? 'Owner Studio'
                    : portalRole === 'customer'
                    ? 'My Account & Orders'
                    : 'Customer Sign Up & Sign In'
                  : item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(targetView)}
                  className={`text-left py-2.5 px-2 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                    activeView === targetView
                      ? 'bg-[#13233A] text-[#DFC28B]'
                      : 'text-[#CBD3DF] hover:text-[#F7F2E7] hover:bg-[#13233A]/60'
                  }`}
                >
                  {label}
                </button>
              );
            })
          )}

          {/* Dedicated Bottom-of-Menu Portals for Queen Sherese & Lady Boss Founder */}
          <div className="mt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => handleNav('wife-auth')}
              className="w-full text-left p-4 rounded-sm bg-gradient-to-r from-[#281220] to-[#1A1328] border border-[#D9A7B3]/70 text-[#F2D1DA] hover:text-[#FFFDFC] hover:border-[#DFC28B] transition-colors cursor-pointer space-y-1"
            >
              <span className="block text-sm font-semibold text-[#DFC28B]">
                Sherese, click here, this is your login.
              </span>
              <span className="block text-xs leading-snug text-[#EADDE2]">
                This login is only for you, and you only — the one and only exalted royal queen, empress, your highness.
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('lady-boss-auth')}
              className="w-full text-left p-4 rounded-sm bg-gradient-to-r from-[#1A0D0E] via-[#2B1218] to-[#080E17] border border-[#C9A96E]/75 text-[#FFFDFC] hover:border-[#DFC28B] transition-colors cursor-pointer space-y-1"
            >
              <span className="block text-sm font-semibold text-[#DFC28B]">
                Lady Boss Master Login Portal · Founder &amp; Capital Command
              </span>
              <span className="block text-xs leading-snug text-[#EADDE2]">
                Future wealth intelligence, industry tech gears, investment research &amp; our Floor-Up empire story.
              </span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

