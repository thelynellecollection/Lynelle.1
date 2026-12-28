import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MessageSquare,
  Send,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import type { Product, StoreCommentRecord } from '../types';

interface StoreCommentsSectionProps {
  mode: 'customer' | 'employee' | 'owner';
  comments: StoreCommentRecord[];
  isSignedIn: boolean;
  defaultAuthorName: string;
  products: Product[];
  onSubmitComment?: (input: {
    authorRole: 'customer' | 'employee';
    authorName: string;
    topic: StoreCommentRecord['topic'];
    productTitle: string;
    rating: number;
    body: string;
  }) => Promise<void>;
  onApproveComment?: (commentId: string, approved: boolean) => Promise<void>;
  onReplyComment?: (commentId: string, reply: string) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
  onRequireSignIn?: () => void;
}

const CUSTOMER_TOPICS: StoreCommentRecord['topic'][] = [
  'Boutique Experience',
  'Product Feedback',
  'Idea & Suggestion',
];

const EMPLOYEE_TOPICS: StoreCommentRecord['topic'][] = [
  'Team Shift Note',
  'Product Feedback',
  'Idea & Suggestion',
];

export function StoreCommentsSection({
  mode,
  comments,
  isSignedIn,
  defaultAuthorName,
  products,
  onSubmitComment,
  onApproveComment,
  onReplyComment,
  onDeleteComment,
  onRequireSignIn,
}: StoreCommentsSectionProps) {
  const [authorName, setAuthorName] = useState(defaultAuthorName || '');
  const [topic, setTopic] = useState<StoreCommentRecord['topic']>(
    mode === 'employee' ? 'Team Shift Note' : 'Boutique Experience'
  );
  const [productTitle, setProductTitle] = useState('General Storefront');
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'customer' | 'employee' | 'pending'>(
    mode === 'employee' ? 'employee' : 'all'
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visibleComments = comments.filter((c) => {
    if (mode === 'customer') {
      return c.approved && c.authorRole === 'customer';
    }
    if (mode === 'employee') {
      return c.authorRole === 'employee' || c.approved;
    }
    if (filterTab === 'customer') return c.authorRole === 'customer';
    if (filterTab === 'employee') return c.authorRole === 'employee';
    if (filterTab === 'pending') return !c.approved;
    return true;
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!onSubmitComment) return;
    if (!isSignedIn) {
      onRequireSignIn?.();
      return;
    }
    const trimmedBody = body.trim();
    if (trimmedBody.length < 4) {
      setFeedback('Please enter at least 4 characters before posting.');
      return;
    }
    setSubmitting(true);
    setFeedback('');
    try {
      await onSubmitComment({
        authorRole: mode === 'employee' ? 'employee' : 'customer',
        authorName: (authorName.trim() || defaultAuthorName || 'Guest').slice(0, 60),
        topic,
        productTitle: productTitle.slice(0, 80),
        rating: mode === 'employee' ? 5 : rating,
        body: trimmedBody.slice(0, 600),
      });
      setBody('');
      setFeedback(
        mode === 'employee'
          ? 'Team comment posted to the internal shift feed & Owner alerted.'
          : 'Thank you! Your comment was sent to the Owner for approval and notification.'
      );
    } catch {
      setFeedback('Could not post your comment right now. Please sign in and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#846427] inline-flex items-center gap-1.5">
            {mode === 'employee' ? (
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {mode === 'owner'
              ? 'Customer & Employee Comment Moderation Desk'
              : mode === 'employee'
              ? 'Employee Shift Comments & Feedback Feed'
              : 'Customer Reviews & Guestbook Comments'}
          </p>
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            {mode === 'owner'
              ? 'Approve Customer Reviews & Reply to Staff Notes'
              : mode === 'employee'
              ? 'Leave Stock Notes, Shift Hand-Offs & Team Updates'
              : 'Share Your Experience With The Lynelle Collection'}
          </h2>
        </div>

        {mode === 'owner' && (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `All (${comments.length})`],
                ['pending', `Pending Approval (${comments.filter((c) => !c.approved).length})`],
                ['customer', 'Customers'],
                ['employee', 'Employees'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border cursor-pointer ${
                  filterTab === key
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-[#F7F7F9] text-[#4A576B] border-[#D4D8E2]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {feedback && (
        <p role="status" className="text-sm text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-3 rounded-sm">
          {feedback}
        </p>
      )}

      {mode !== 'owner' && onSubmitComment && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display text-xl font-medium text-[#0D1829]">
              {mode === 'employee' ? 'Post an Employee Shift Comment' : 'Write a Customer Comment'}
            </h3>
            {!isSignedIn && (
              <button
                type="button"
                onClick={onRequireSignIn}
                className="text-xs font-semibold text-[#846427] border-b border-[#846427] self-start sm:self-auto cursor-pointer"
              >
                Sign in with Google to comment →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#0D1829]">Your Name</span>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder={mode === 'employee' ? 'Staff Member Name' : 'Your Name'}
                maxLength={60}
                className="w-full px-3 py-2 border border-[#D4D8E2] rounded-sm bg-[#F7F7F9] text-sm"
              />
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#0D1829]">Comment Category</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as StoreCommentRecord['topic'])}
                className="w-full px-3 py-2 border border-[#D4D8E2] rounded-sm bg-[#F7F7F9] text-sm"
              >
                {(mode === 'employee' ? EMPLOYEE_TOPICS : CUSTOMER_TOPICS).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="font-medium text-[#0D1829]">Piece / Area</span>
              <select
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
                className="w-full px-3 py-2 border border-[#D4D8E2] rounded-sm bg-[#F7F7F9] text-sm"
              >
                <option value="General Storefront">General Storefront & Service</option>
                <option value="Gift Packaging & Delivery">Gift Packaging & Delivery</option>
                {products.slice(0, 8).map((p) => (
                  <option key={p.id} value={p.title}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>

            {mode === 'customer' && (
              <div className="space-y-1 text-xs">
                <span className="font-medium text-[#0D1829] block">Star Rating</span>
                <div className="flex items-center gap-1.5 pt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'text-[#C9A96E] fill-[#C9A96E]'
                            : 'text-[#CBD3DF]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <label className="space-y-1 text-xs block">
            <span className="font-medium text-[#0D1829]">
              {mode === 'employee'
                ? 'Shift Note, Question, or Feedback (notifies Owner immediately)'
                : 'Your Review or Comment'}
            </span>
            <textarea
              rows={3}
              required
              minLength={4}
              maxLength={600}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                mode === 'employee'
                  ? 'Example: Packed 4 orders today. Hearthwood Candle jar stock is down to 3 units—placed restock request.'
                  : 'Tell fellow guests what you loved about your order, packaging, or boutique experience...'
              }
              className="w-full px-3 py-2 border border-[#D4D8E2] rounded-sm bg-[#F7F7F9] text-sm"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
            {submitting
              ? 'Posting...'
              : mode === 'employee'
              ? 'Post Team Comment'
              : 'Submit Comment for Review'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {visibleComments.length === 0 ? (
          <div className="bg-white border border-[#D4D8E2] rounded-sm p-8 text-center text-sm text-[#4A576B]">
            No comments match this filter yet.
          </div>
        ) : (
          visibleComments.map((c) => (
            <article
              key={c.id}
              className="bg-white border border-[#D4D8E2] rounded-sm p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#0D1829]">{c.authorName}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono uppercase bg-[#ECEEF2] text-[#10233F] rounded-sm">
                      {c.authorRole === 'employee' ? 'Staff Member' : 'Customer'}
                    </span>
                    {!c.approved && (
                      <span className="px-2 py-0.5 text-[10px] font-medium bg-[#FFF6E4] text-[#846427] border border-[#C9A96E]/50 rounded-sm">
                        Pending Owner Approval
                      </span>
                    )}
                    <span className="text-[#6A7689]">
                      · {c.topic} {c.productTitle ? `— ${c.productTitle}` : ''}
                    </span>
                  </div>
                  {c.authorRole === 'customer' && (
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= c.rating ? 'text-[#C9A96E] fill-[#C9A96E]' : 'text-[#D4D8E2]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <span className="text-[11px] font-mono text-[#6A7689]">
                  {c.createdAtLabel || 'Recent'}
                </span>
              </div>

              <p className="text-sm text-[#243247] leading-relaxed">{c.body}</p>

              {c.ownerReply && (
                <div className="bg-[#F7F7F9] border-l-2 border-[#C9A96E] px-4 py-2.5 text-xs text-[#0D1829]">
                  <p className="font-semibold text-[#846427] mb-0.5">
                    Official Reply from S.S. Whitmins / Owner
                  </p>
                  <p>{c.ownerReply}</p>
                </div>
              )}

              {mode === 'owner' && (
                <div className="pt-3 border-t border-[#ECEEF2] space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {onApproveComment && (
                      <button
                        type="button"
                        onClick={() => void onApproveComment(c.id, !c.approved)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm cursor-pointer ${
                          c.approved
                            ? 'bg-[#ECEEF2] text-[#0D1829]'
                            : 'bg-[#1D5C4B] text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {c.approved ? 'Hide from Storefront' : 'Approve & Publish'}
                      </button>
                    )}

                    {onDeleteComment && (
                      <button
                        type="button"
                        onClick={() => void onDeleteComment(c.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#7B2E36] border border-[#E5C8CC] rounded-sm hover:bg-[#FDF4F5] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>

                  {onReplyComment && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={replyDrafts[c.id] ?? c.ownerReply ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        maxLength={400}
                        placeholder="Write an official response..."
                        className="flex-1 px-3 py-1.5 text-xs border border-[#D4D8E2] rounded-sm bg-[#F7F7F9]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void onReplyComment(
                            c.id,
                            (replyDrafts[c.id] ?? c.ownerReply ?? '').trim()
                          )
                        }
                        className="px-4 py-1.5 text-xs font-semibold bg-[#10233F] text-white rounded-sm cursor-pointer"
                      >
                        Save Reply
                      </button>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
