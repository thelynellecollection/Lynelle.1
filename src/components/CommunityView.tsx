import { useEffect, useState } from 'react';
import { Calendar, Gift, X } from 'lucide-react';
import type {
  BlogPost,
  CommunityEvent,
  EventRsvp,
  GiveawayEntry,
  MembershipPlanId,
  Product,
  StoreCommentRecord,
} from '../types';
import { ACTIVE_GIVEAWAY } from '../data/seedData';
import { formatCurrency } from '../utils/commerce';
import { StoreCommentsSection } from './StoreCommentsSection';
import { ProgramsAndEventsPlanner } from './ProgramsAndEventsPlanner';

interface CommunityViewProps {
  initialTab?: 'events' | 'giveaway' | 'journal' | 'comments' | 'explore';
  events: CommunityEvent[];
  rsvps: EventRsvp[];
  onRsvpEvent: (event: CommunityEvent) => Promise<void>;
  giveawayEntry: GiveawayEntry | null;
  planId: MembershipPlanId;
  onEnterGiveaway: () => Promise<void>;
  blogPosts: BlogPost[];
  comments: StoreCommentRecord[];
  products: Product[];
  isSignedIn: boolean;
  isOwnerOrStaff?: boolean;
  defaultAuthorName: string;
  onSubmitComment: (input: {
    authorRole: 'customer' | 'employee';
    authorName: string;
    topic: StoreCommentRecord['topic'];
    productTitle: string;
    rating: number;
    body: string;
  }) => Promise<void>;
  onCreateEvent?: (event: Omit<CommunityEvent, 'id' | 'authorId'>) => Promise<void>;
  onRequireSignIn: () => void;
  feedback: string;
}

export function CommunityView({
  initialTab = 'events',
  events,
  rsvps,
  onRsvpEvent,
  giveawayEntry,
  planId,
  onEnterGiveaway,
  blogPosts,
  comments,
  products,
  isSignedIn,
  isOwnerOrStaff = false,
  defaultAuthorName,
  onSubmitComment,
  onCreateEvent,
  onRequireSignIn,
  feedback,
}: CommunityViewProps) {
  const [tab, setTab] = useState<'events' | 'giveaway' | 'journal' | 'comments' | 'explore'>(
    initialTab
  );
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const ticketCount = planId === 'patron' ? 5 : planId === 'collector' ? 3 : 1;

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#D4D8E2] pb-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-[#846427] mb-2">
            Community, Programs & Resource Planner
          </p>
          <h1 className="font-display text-3xl md:text-5xl font-medium text-[#0D1829] leading-tight">
            Gatherings, partner places, event planner & guest reviews
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Community sections"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEEF2] rounded-sm shrink-0 self-start md:self-auto"
        >
          {(
            [
              { id: 'events', label: 'Events' },
              { id: 'giveaway', label: 'Giveaway' },
              { id: 'journal', label: 'Journal' },
              { id: 'comments', label: 'Guest Comments' },
              { id: 'explore', label: 'Explore & Event Planner' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-[#0D1829] shadow-xs'
                  : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <p role="status" className="text-sm text-[#1D5C4B]">
          {feedback}
        </p>
      )}

      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => {
            const hasRsvp = rsvps.some((r) => r.eventId === event.id);
            return (
              <article
                key={event.id}
                className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col"
              >
                <div className="flex items-center gap-2 text-xs text-[#4A576B] mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
                  <span>{event.dateLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{event.timeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{event.category}</span>
                </div>
                <h2 className="font-display text-2xl font-medium text-[#0D1829] mb-2">
                  {event.title}
                </h2>
                <p className="text-sm text-[#4A576B] leading-relaxed mb-4 flex-1">
                  {event.description}
                </p>
                <div className="pt-4 border-t border-[#ECEEF2] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#4A576B]">
                    {event.location} · {event.capacity} seats
                  </span>
                  <button
                    type="button"
                    disabled={hasRsvp}
                    onClick={() => void onRsvpEvent(event)}
                    className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                      hasRsvp
                        ? 'bg-[#ECEEF2] text-[#1D5C4B] cursor-default'
                        : 'bg-[#10233F] text-[#F7F7F9] hover:bg-[#091528]'
                    }`}
                  >
                    {hasRsvp ? 'Reserved' : 'RSVP seat'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {tab === 'giveaway' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#D4D8E2] rounded-sm overflow-hidden">
          <div className="lg:col-span-6 bg-[#ECEEF2]">
            <img
              src={ACTIVE_GIVEAWAY.image}
              alt="The Winter Hearth Heirloom Bundle prize set"
              referrerPolicy="no-referrer"
              className="w-full h-full min-h-[280px] object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-7 md:p-10 flex flex-col justify-center space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#846427] font-medium">
              <Gift className="w-4 h-4" aria-hidden="true" />
              <span>Customer Giveaway · Draws {ACTIVE_GIVEAWAY.drawDate}</span>
            </div>
            <h2 className="font-display text-3xl font-medium text-[#0D1829]">
              {ACTIVE_GIVEAWAY.title}
            </h2>
            <p className="text-sm text-[#4A576B] leading-relaxed">
              {ACTIVE_GIVEAWAY.description}
            </p>
            <dl className="grid grid-cols-2 gap-4 py-4 border-y border-[#ECEEF2] text-sm tabular-nums">
              <div>
                <dt className="text-xs text-[#4A576B]">Estimated value</dt>
                <dd className="font-mono text-lg font-medium text-[#0D1829]">
                  {formatCurrency(ACTIVE_GIVEAWAY.prizeValue)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4A576B]">Your entries ({planId})</dt>
                <dd className="font-mono text-lg font-medium text-[#0D1829]">
                  {giveawayEntry ? giveawayEntry.tickets : ticketCount} tickets
                </dd>
              </div>
            </dl>
            {giveawayEntry ? (
              <p className="text-sm font-medium text-[#1D5C4B]">
                Entered as {giveawayEntry.displayName} with {giveawayEntry.tickets} confirmed tickets.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => void onEnterGiveaway()}
                className="w-full sm:w-auto self-start px-6 py-3 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
              >
                Enter giveaway ({ticketCount} {ticketCount === 1 ? 'ticket' : 'tickets'})
              </button>
            )}
          </div>
        </div>
      )}

      {tab === 'journal' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col"
            >
              <div className="text-xs text-[#4A576B] mb-2">
                {post.category} · {post.publishedAt} · {post.readTime}
              </div>
              <h2 className="font-display text-2xl font-medium text-[#0D1829] leading-snug mb-3">
                {post.title}
              </h2>
              <p className="text-sm text-[#4A576B] leading-relaxed mb-6 flex-1">
                {post.excerpt}
              </p>
              <button
                type="button"
                onClick={() => setActivePost(post)}
                className="self-start text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 hover:opacity-75 cursor-pointer"
              >
                Read article
              </button>
            </article>
          ))}
        </div>
      )}

      {tab === 'comments' && (
        <StoreCommentsSection
          mode="customer"
          comments={comments}
          isSignedIn={isSignedIn}
          defaultAuthorName={defaultAuthorName}
          products={products}
          onSubmitComment={onSubmitComment}
          onRequireSignIn={onRequireSignIn}
        />
      )}

      {tab === 'explore' && (
        <ProgramsAndEventsPlanner
          isOwnerOrStaff={isOwnerOrStaff}
          onCreateCalendarEvent={onCreateEvent}
        />
      )}

      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#0D1829]/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-title"
          onClick={() => setActivePost(null)}
        >
          <article
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-7 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="text-xs text-[#4A576B]">
                {activePost.category} · {activePost.publishedAt} · {activePost.authorName}
              </div>
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close article"
                className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#ECEEF2] rounded-sm cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <h2
              id="article-title"
              className="font-display text-3xl font-medium text-[#0D1829] mb-6"
            >
              {activePost.title}
            </h2>
            <div className="space-y-4 text-base text-[#0D1829] leading-relaxed whitespace-pre-line">
              {activePost.body}
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
