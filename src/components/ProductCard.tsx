import { useState } from 'react';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { formatCurrency } from '../utils/commerce';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product, variantId: string) => void;
  onQuickAdd: (product: Product, variantId: string) => void;
  isSaved?: boolean;
  onToggleSave?: (productId: string) => void;
}

export function ProductCard({
  product,
  onInspect,
  onQuickAdd,
  isSaved = false,
  onToggleSave,
}: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const currentPrice = product.basePrice + activeVariant.priceDelta;

  return (
    <article className="group flex flex-col bg-white border border-[#D4D8E2] rounded-sm overflow-hidden transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full bg-[#ECEEF2] overflow-hidden">
        <button
          type="button"
          onClick={() => onInspect(product, activeVariant.id)}
          aria-label={`View details for ${product.title}`}
          className="w-full h-full cursor-pointer text-left block"
        >
          {!imgFailed ? (
            <img
              src={product.image}
              alt={product.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#ECEEF2] p-6 text-center">
              <span className="font-display text-lg text-[#0D1829]">{product.title}</span>
            </div>
          )}
        </button>

        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={isSaved ? `Remove ${product.title} from favorites` : `Save ${product.title} to favorites`}
            aria-pressed={isSaved}
            className={`absolute top-2.5 right-2.5 w-8 h-8 inline-flex items-center justify-center rounded-sm border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#080E17] border-[#C9A96E] text-[#DFC28B]'
                : 'bg-white/90 border-[#D4D8E2] text-[#4A576B] hover:text-[#080E17] hover:bg-white'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isSaved ? 'fill-[#DFC28B]' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs text-[#4A576B] mb-1.5">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.editionNote}</span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(product, activeVariant.id)}
          className="text-left cursor-pointer"
        >
          <h3 className="font-display text-lg font-medium text-[#0D1829] leading-snug group-hover:text-[#10233F] transition-colors">
            {product.title}
          </h3>
        </button>

        <p className="text-xs text-[#4A576B] mt-1 mb-4 line-clamp-2">
          {product.subtitle}
        </p>

        <div className="mt-auto pt-3 border-t border-[#ECEEF2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="group" aria-label={`Finishes for ${product.title}`}>
            {product.variants.map((variant) => {
              const active = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  title={variant.name}
                  aria-label={`${variant.name} finish`}
                  aria-pressed={active}
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`w-5 h-5 rounded-full cursor-pointer transition-transform ${
                    active
                      ? 'ring-2 ring-offset-2 ring-[#10233F] scale-105'
                      : 'ring-1 ring-[#0D1829]/20 hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.swatchHex }}
                />
              );
            })}
          </div>

          <span className="font-mono text-sm font-medium text-[#0D1829] tabular-nums">
            {formatCurrency(currentPrice)}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickAdd(product, activeVariant.id)}
            className="flex-1 py-2 px-3 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors whitespace-nowrap cursor-pointer"
          >
            Add to bag
          </button>
          <button
            type="button"
            onClick={() => onInspect(product, activeVariant.id)}
            className="py-2 px-3 text-xs font-medium border border-[#D4D8E2] text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] transition-colors whitespace-nowrap cursor-pointer"
          >
            Details
          </button>
        </div>
      </div>
    </article>
  );
}
