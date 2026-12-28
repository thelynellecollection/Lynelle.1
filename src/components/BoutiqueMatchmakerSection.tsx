import { useState, type FormEvent } from 'react';
import { Check, Copy, ShoppingBag, Sparkles } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/commerce';

interface BoutiqueMatchmakerSectionProps {
  products: Product[];
  onInspectProduct: (product: Product, variantId: string) => void;
  onQuickAdd: (product: Product, variantId: string) => void;
}

interface MatchResult {
  curationNote: string;
  giftCardMessage: string;
  recommendations: Array<{
    productId: string;
    reason: string;
  }>;
}

const OCCASION_PRESETS = [
  'Anniversary Gift Suite',
  'Calm Living Room Refresh',
  'Luxury Housewarming Basket',
  'Evening Self-Care Sanctuary',
];

export function BoutiqueMatchmakerSection({
  products,
  onInspectProduct,
  onQuickAdd,
}: BoutiqueMatchmakerSectionProps) {
  const [occasion, setOccasion] = useState('Anniversary Gift Suite');
  const [recipientOrRoom, setRecipientOrRoom] = useState('Warm dining & lounge setting');
  const [budgetMax, setBudgetMax] = useState(250);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);
  const [copiedNote, setCopiedNote] = useState(false);

  const runMatchmaker = async (e?: FormEvent, presetOccasion?: string) => {
    if (e) e.preventDefault();
    const activeOccasion = (presetOccasion ?? occasion).trim();
    if (activeOccasion.length < 2) {
      setError('Please describe what occasion or room you are shopping for.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const resp = await fetch('/api/ai/boutique-matchmaker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion: activeOccasion,
          recipientOrRoom: recipientOrRoom.trim(),
          budgetMax,
          catalogItems: products.slice(0, 30).map((p) => ({
            id: p.id,
            title: p.title,
            category: p.category,
            basePrice: p.basePrice,
          })),
        }),
      });
      const data = (await resp.json()) as MatchResult & { error?: string };
      if (!resp.ok || !Array.isArray(data.recommendations)) {
        setError(data.error || 'Could not prepare custom pairings right now.');
        return;
      }
      setResult(data);
    } catch {
      setError('Unable to reach AI Stylist Matchmaker right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCardMessage = async () => {
    if (!result?.giftCardMessage) return;
    try {
      await navigator.clipboard.writeText(result.giftCardMessage);
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      aria-label="AI Personal Stylist and Gift Matchmaker"
      className="max-w-[1280px] mx-auto px-5 md:px-8 py-10 md:py-14"
    >
      <div className="bg-white border border-[#C9A96E]/55 rounded-sm overflow-hidden">
        <div className="bg-[#080E17] text-[#F7F2E7] p-6 md:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Smart AI Boutique Concierge
            </p>
            <h2 className="font-display text-2xl md:text-4xl font-medium text-[#F7F2E7]">
              Personal Gift & Room Stylist Matchmaker
            </h2>
            <p className="text-sm text-[#CBD3DF] leading-relaxed">
              Tell Lynelle AI your occasion, room, or recipient and budget. It curates three cohesive heirloom pieces from live stock plus a ready-to-enclose handwritten card note.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {OCCASION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setOccasion(preset);
                  void runMatchmaker(undefined, preset);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-[#101C2E] border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:border-[#C9A96E] cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => void runMatchmaker(e)}
          className="p-6 md:p-8 bg-[#F7F7F9] border-b border-[#D4D8E2] grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-4 space-y-1">
            <label htmlFor="match-occasion" className="block text-xs font-medium text-[#0D1829]">
              Occasion or Shopping Goal
            </label>
            <input
              id="match-occasion"
              type="text"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="e.g., 15th Anniversary, New Home Gift"
              className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm text-[#0D1829]"
            />
          </div>

          <div className="md:col-span-4 space-y-1">
            <label htmlFor="match-room" className="block text-xs font-medium text-[#0D1829]">
              Recipient Style or Room Setting
            </label>
            <input
              id="match-room"
              type="text"
              value={recipientOrRoom}
              onChange={(e) => setRecipientOrRoom(e.target.value)}
              placeholder="e.g., Loves linen, calm neutral tones"
              className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm text-[#0D1829]"
            />
          </div>

          <div className="md:col-span-2 space-y-1">
            <label htmlFor="match-budget" className="block text-xs font-medium text-[#0D1829]">
              Budget Up To (${budgetMax})
            </label>
            <input
              id="match-budget"
              type="range"
              min={50}
              max={600}
              step={25}
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[#10233F] py-2"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Curating...' : 'Find My Pairing'}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="px-6 pt-4 text-xs text-[#9B2C2C]">
            {error}
          </p>
        )}

        {result && (
          <div className="p-6 md:p-8 space-y-6 bg-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#ECEEF2] pb-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-xs font-medium text-[#846427]">Lynelle Stylist Note</p>
                <p className="text-sm text-[#0D1829] leading-relaxed">{result.curationNote}</p>
              </div>
              <div className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm p-3.5 max-w-md space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#846427]">
                    Ready Handwritten Gift Note
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyCardMessage()}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#10233F] hover:underline cursor-pointer"
                  >
                    {copiedNote ? (
                      <>
                        <Check className="w-3 h-3 text-[#1D5C4B]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        Copy Note
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs italic text-[#2D3B4F]">“{result.giftCardMessage}”</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {result.recommendations.map((rec) => {
                const matched = products.find((p) => p.id === rec.productId);
                if (!matched) return null;
                const defaultVariant = matched.variants[0];
                const price = matched.basePrice + (defaultVariant?.priceDelta ?? 0);
                return (
                  <article
                    key={matched.id}
                    className="border border-[#D4D8E2] rounded-sm p-4 flex flex-col justify-between gap-4 bg-[#F7F7F9]"
                  >
                    <div className="space-y-3">
                      <img
                        src={matched.image}
                        alt={matched.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 object-cover rounded-sm border border-[#D4D8E2]"
                      />
                      <div>
                        <p className="text-[11px] text-[#846427]">
                          {matched.category} · {formatCurrency(price)}
                        </p>
                        <h3 className="font-display text-lg font-medium text-[#0D1829]">
                          {matched.title}
                        </h3>
                        <p className="text-xs text-[#4A576B] mt-1 leading-relaxed">{rec.reason}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onQuickAdd(matched, defaultVariant?.id ?? 'standard')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        Add to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectProduct(matched, defaultVariant?.id ?? 'standard')}
                        className="px-3 py-2 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
