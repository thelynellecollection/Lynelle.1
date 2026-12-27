import { useEffect, useState } from 'react';
import { CalendarClock, X } from 'lucide-react';
import type { Product } from '../types';
import { calculateLayawaySchedule, formatCurrency } from '../utils/commerce';

interface ProductDrawerProps {
  product: Product | null;
  initialVariantId?: string;
  onClose: () => void;
  onAddToBag: (product: Product, variantId: string) => void;
  onStartLayaway: (product: Product, variantId: string, installments: number) => void;
}

export function ProductDrawer({
  product,
  initialVariantId,
  onClose,
  onAddToBag,
  onStartLayaway,
}: ProductDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariantId ?? product?.variants[0]?.id ?? ''
  );
  const [installments, setInstallments] = useState(4);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(initialVariantId ?? product.variants[0].id);
      setImgFailed(false);
    }
  }, [product, initialVariantId]);

  if (!product) return null;

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const price = product.basePrice + variant.priceDelta;
  const layaway = calculateLayawaySchedule(price, installments, 0.25);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0D1829]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#F7F7F9] h-full overflow-y-auto border-l border-[#D4D8E2] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F7F7F9]/95 backdrop-blur-sm border-b border-[#D4D8E2] px-6 py-4 flex items-center justify-between">
          <span className="text-xs font-medium text-[#4A576B]">
            {product.category} · {product.editionNote}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-9 h-9 inline-flex items-center justify-center rounded-sm hover:bg-[#ECEEF2] text-[#0D1829] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-[4/3] w-full bg-[#ECEEF2] shrink-0 overflow-hidden">
          {!imgFailed ? (
            <img
              src={product.image}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#0D1829] font-display text-xl">
              {product.title}
            </div>
          )}
        </div>

        <div className="p-6 md:p-8 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h2 id="pdp-title" className="font-display text-2xl md:text-3xl font-medium text-[#0D1829] leading-tight">
              {product.title}
            </h2>
            <span className="font-mono text-xl font-medium text-[#0D1829] tabular-nums shrink-0">
              {formatCurrency(price)}
            </span>
          </div>

          <p className="text-sm text-[#4A576B] mb-5">{product.subtitle}</p>
          <p className="text-sm text-[#0D1829] leading-relaxed mb-6">{product.description}</p>

          <div className="mb-6">
            <div className="flex items-center justify-between text-xs text-[#4A576B] mb-2.5">
              <span className="font-medium text-[#0D1829]">Finish: {variant.name}</span>
              <span className="tabular-nums">{variant.stock} in stock</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`inline-flex items-center gap-2 px-3 py-2 text-xs rounded-sm border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#10233F] bg-[#ECEEF2] text-[#0D1829] font-medium'
                        : 'border-[#D4D8E2] bg-white text-[#4A576B] hover:text-[#0D1829]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full ring-1 ring-[#0D1829]/20"
                      style={{ backgroundColor: v.swatchHex }}
                      aria-hidden="true"
                    />
                    {v.name}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onAddToBag(product, variant.id);
              onClose();
            }}
            className="w-full py-3 px-5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
          >
            Add to bag — {formatCurrency(price)}
          </button>

          <div className="mt-5 p-4 bg-[#ECEEF2] border border-[#D4D8E2] rounded-sm">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-sm font-medium text-[#0D1829]">
                <CalendarClock className="w-4 h-4 text-[#846427]" aria-hidden="true" />
                <span>Reserve on Layaway (25% down)</span>
              </div>
              <select
                aria-label="Number of installments"
                value={installments}
                onChange={(e) => setInstallments(Number(e.target.value))}
                className="bg-white border border-[#D4D8E2] rounded-sm px-2 py-1 text-xs text-[#0D1829]"
              >
                <option value={2}>2 payments</option>
                <option value={4}>4 payments</option>
                <option value={6}>6 payments</option>
              </select>
            </div>
            <p className="text-xs text-[#4A576B] mb-3 tabular-nums">
              Pay {formatCurrency(layaway.deposit)} today to hold this item, then{' '}
              {installments} interest-free payments of {formatCurrency(layaway.installmentAmount)}.
            </p>
            <button
              type="button"
              onClick={() => {
                onStartLayaway(product, variant.id, installments);
                onClose();
              }}
              className="w-full py-2 px-4 text-xs font-medium border border-[#10233F] text-[#10233F] rounded-sm hover:bg-[#10233F] hover:text-[#F7F7F9] transition-colors cursor-pointer"
            >
              Start Layaway ({formatCurrency(layaway.deposit)} deposit)
            </button>
          </div>

          <dl className="mt-8 pt-6 border-t border-[#D4D8E2] space-y-4 text-sm">
            <div>
              <dt className="text-xs font-semibold text-[#0D1829] mb-1">Materials</dt>
              <dd className="text-[#4A576B]">{product.materials.join(' · ')}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#0D1829] mb-1">Dimensions</dt>
              <dd className="text-[#4A576B] tabular-nums">{product.dimensions}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#0D1829] mb-1">Care Note</dt>
              <dd className="text-[#4A576B]">{product.careNote}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
