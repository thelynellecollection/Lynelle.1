import { useMemo, useState } from 'react';
import { Check, PackagePlus, Search, ShoppingCart, Star } from 'lucide-react';
import { WHOLESALERS, WHOLESALE_CATALOG } from '../../data/businessSeed';
import type { ProductCategory, WholesaleCatalogItem } from '../../types';
import { formatCurrency } from '../../utils/commerce';

interface WholesalerMarketplaceProps {
  importedSkus: Set<string>;
  onImportToCatalog: (item: WholesaleCatalogItem, retailPrice: number, initialStock: number) => Promise<void>;
  onPlaceWholesalePo: (
    item: WholesaleCatalogItem,
    quantity: number,
    retailPrice: number
  ) => Promise<void>;
}

export function WholesalerMarketplace({
  importedSkus,
  onImportToCatalog,
  onPlaceWholesalePo,
}: WholesalerMarketplaceProps) {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [retailOverrides, setRetailOverrides] = useState<Record<string, number>>({});
  const [qtyOverrides, setQtyOverrides] = useState<Record<string, number>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WHOLESALE_CATALOG.filter((item) => {
      const supMatch = selectedSupplierId === 'all' || item.supplierId === selectedSupplierId;
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.supplierName.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return supMatch && catMatch && qMatch;
    });
  }, [selectedSupplierId, selectedCategory, search]);

  const handleImport = async (item: WholesaleCatalogItem) => {
    setBusyId(item.id);
    setNotice('');
    try {
      const retail = retailOverrides[item.id] ?? item.suggestedRetail;
      const qty = Math.max(item.moqUnits, qtyOverrides[item.id] ?? item.moqUnits);
      await onImportToCatalog(item, retail, qty);
      setNotice(`Imported "${item.title}" to your live store catalog at ${formatCurrency(retail)}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleOrderPo = async (item: WholesaleCatalogItem) => {
    setBusyId(`po-${item.id}`);
    setNotice('');
    try {
      const retail = retailOverrides[item.id] ?? item.suggestedRetail;
      const qty = Math.max(item.moqUnits, qtyOverrides[item.id] ?? item.moqUnits);
      await onPlaceWholesalePo(item, qty, retail);
      setNotice(
        `Wholesale PO logged for ${qty}× ${item.title} (${formatCurrency(
          qty * item.wholesaleCost
        )}) in Bookkeeping & added to your store catalog.`
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top-Rated Vetted Wholesaler Directory */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-medium text-[#846427]">Hassle-Free Trade Sourcing</p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
              Top-Rated Wholesale Catalogs
            </h2>
            <p className="text-sm text-[#4A576B] mt-1">
              Browse vetted wholesale suppliers, set your retail markup, import items straight into your store catalog, and log stock purchase orders into your books in one click.
            </p>
          </div>
          {selectedSupplierId !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedSupplierId('all')}
              className="text-xs font-medium text-[#10233F] border-b border-[#10233F] pb-0.5 self-start md:self-auto cursor-pointer"
            >
              Show all 5 wholesalers
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {WHOLESALERS.map((ws) => {
            const active = selectedSupplierId === ws.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setSelectedSupplierId(active ? 'all' : ws.id)}
                className={`text-left p-4 rounded-sm border transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#080E17] text-[#F7F2E7] border-[#C9A96E]'
                    : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2] hover:border-[#10233F]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-mono inline-flex items-center gap-1 ${
                      active ? 'text-[#DFC28B]' : 'text-[#846427]'
                    }`}
                  >
                    <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                    {ws.rating.toFixed(1)}
                  </span>
                  <span className={`text-[11px] ${active ? 'text-[#B7C2D1]' : 'text-[#4A576B]'}`}>
                    MOQ ${ws.minOrderUsd}
                  </span>
                </div>
                <p className="text-xs font-semibold leading-snug">{ws.name}</p>
                <p className={`text-[11px] leading-snug ${active ? 'text-[#CBD3DF]' : 'text-[#4A576B]'}`}>
                  {ws.specialty}
                </p>
                <p className={`text-[10px] ${active ? 'text-[#94A2B8]' : 'text-[#6A7689]'}`}>
                  {ws.location} · {ws.leadTime}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Ready-Loaded Wholesale Products */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                'All',
                'Luxury Apparel',
                'Home Decor',
                'Gift Sets',
                'Home Fragrance',
                'Textiles',
                'Leather Goods',
                'Tableware',
                'Apothecary',
              ] as ProductCategory[]
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                    : 'bg-white text-[#4A576B] border-[#D4D8E2] hover:text-[#0D1829]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="w-4 h-4 text-[#4A576B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search wholesale catalog"
              placeholder="Search SKU, item, supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-[#D4D8E2] rounded-sm pl-9 pr-3 py-2 text-xs text-[#0D1829]"
            />
          </div>
        </div>

        {notice && (
          <p role="status" className="text-xs text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-2.5 rounded-sm">
            {notice}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredItems.map((item) => {
            const retailPrice = retailOverrides[item.id] ?? item.suggestedRetail;
            const qty = Math.max(item.moqUnits, qtyOverrides[item.id] ?? item.moqUnits);
            const profitPerUnit = Math.max(0, retailPrice - item.wholesaleCost);
            const marginPct =
              retailPrice > 0 ? Math.round((profitPerUnit / retailPrice) * 100) : 0;
            const poTotal = qty * item.wholesaleCost;
            const isImported = importedSkus.has(item.sku);

            return (
              <article
                key={item.id}
                className="bg-white border border-[#D4D8E2] rounded-sm p-5 flex flex-col sm:flex-row gap-5"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  className="w-full sm:w-28 h-40 sm:h-28 object-cover rounded-sm border border-[#ECEEF2] shrink-0"
                />

                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-[11px] font-medium text-[#846427]">
                      {item.supplierName} · SKU {item.sku}
                    </p>
                    <h3 className="font-display text-xl font-medium text-[#0D1829] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4A576B] mt-0.5">{item.subtitle}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#F7F7F9] border border-[#ECEEF2] rounded-sm text-xs tabular-nums">
                    <div>
                      <span className="block text-[10px] text-[#4A576B]">Wholesale</span>
                      <span className="font-mono font-medium text-[#0D1829]">
                        {formatCurrency(item.wholesaleCost)}
                      </span>
                    </div>
                    <div>
                      <label htmlFor={`retail-${item.id}`} className="block text-[10px] text-[#4A576B]">
                        Your Retail ($)
                      </label>
                      <input
                        id={`retail-${item.id}`}
                        type="number"
                        min={item.wholesaleCost + 1}
                        value={retailPrice}
                        onChange={(e) =>
                          setRetailOverrides((prev) => ({
                            ...prev,
                            [item.id]: Math.max(1, Number(e.target.value) || item.suggestedRetail),
                          }))
                        }
                        className="w-20 bg-white border border-[#D4D8E2] rounded-sm px-1.5 py-0.5 font-mono text-xs text-[#0D1829]"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-[#4A576B]">Profit / Margin</span>
                      <span className="font-mono font-medium text-[#1D5C4B]">
                        +{formatCurrency(profitPerUnit)} ({marginPct}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-[#4A576B]">
                      <span>Order Qty (MOQ {item.moqUnits}):</span>
                      <input
                        type="number"
                        min={item.moqUnits}
                        max={500}
                        value={qty}
                        onChange={(e) =>
                          setQtyOverrides((prev) => ({
                            ...prev,
                            [item.id]: Math.max(item.moqUnits, Number(e.target.value) || item.moqUnits),
                          }))
                        }
                        className="w-16 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-2 py-1 font-mono text-xs text-[#0D1829]"
                      />
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleImport(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      {isImported ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                          In Store Catalog
                        </>
                      ) : (
                        <>
                          <PackagePlus className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                          Import to Store
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === `po-${item.id}`}
                      onClick={() => void handleOrderPo(item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      Buy Stock PO ({formatCurrency(poTotal)})
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
