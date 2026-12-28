import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  PackagePlus,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { HERO_IMAGE } from '../../data/seedData';
import { WHOLESALERS, WHOLESALE_CATALOG } from '../../data/businessSeed';
import type {
  AiScoutProductSuggestion,
  Product,
  ProductCategory,
  WholesaleCatalogItem,
  WholesaleOrderRecord,
} from '../../types';
import { formatCurrency } from '../../utils/commerce';

interface WholesalerMarketplaceProps {
  allProducts?: Product[];
  importedSkus: Set<string>;
  wholesaleOrders?: WholesaleOrderRecord[];
  onImportToCatalog: (
    item: WholesaleCatalogItem,
    retailPrice: number,
    initialStock: number
  ) => Promise<void>;
  onPlaceWholesalePo: (
    item: WholesaleCatalogItem,
    quantity: number,
    retailPrice: number
  ) => Promise<void>;
  onRestockProduct?: (productId: string, addUnits: number) => Promise<void>;
  onUpdateWholesaleOrderStatus?: (
    poId: string,
    status: WholesaleOrderRecord['status']
  ) => Promise<void>;
}

const SCOUT_PRESETS = [
  'Restock fast-selling stoneware candles & linen throws',
  'Luxury mulberry silk loungewear & cashmere gifts',
  'Turnkey anniversary & hostess gift boxes',
  'Botanical apothecary & table vessels with 65% margin',
];

export function WholesalerMarketplace({
  allProducts = [],
  importedSkus,
  wholesaleOrders = [],
  onImportToCatalog,
  onPlaceWholesalePo,
  onRestockProduct,
  onUpdateWholesaleOrderStatus,
}: WholesalerMarketplaceProps) {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [retailOverrides, setRetailOverrides] = useState<Record<string, number>>({});
  const [qtyOverrides, setQtyOverrides] = useState<Record<string, number>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  // AI Wholesale Product Scout state
  const [scoutFocus, setScoutFocus] = useState(
    'High-margin luxury home decor, robes, and gift suites'
  );
  const [scoutCategory, setScoutCategory] = useState<ProductCategory>('All');
  const [scouting, setScouting] = useState(false);
  const [scoutError, setScoutError] = useState('');
  const [scoutItems, setScoutItems] = useState<AiScoutProductSuggestion[]>([]);

  const lowStockProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const totalStock = p.variants.reduce((sum, v) => sum + v.stock, 0);
      return totalStock <= 8;
    });
  }, [allProducts]);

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
      setNotice(`Added "${item.title}" to the live storefront catalog at ${formatCurrency(retail)}.`);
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
        `Wholesale order placed for ${qty}× ${item.title} (${formatCurrency(
          qty * item.wholesaleCost
        )}) and synced to catalog.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRunScout = async (e?: FormEvent, presetFocus?: string) => {
    if (e) e.preventDefault();
    const activeFocus = (presetFocus ?? scoutFocus).trim();
    if (activeFocus.length < 2) {
      setScoutError('Enter what kind of wholesale products you want to find.');
      return;
    }
    setScoutError('');
    setScouting(true);
    try {
      const resp = await fetch('/api/ai/wholesale-scout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focus: activeFocus,
          category: scoutCategory,
          lowStockTitles: lowStockProducts.slice(0, 6).map((p) => p.title),
        }),
      });
      const data = (await resp.json()) as {
        items?: AiScoutProductSuggestion[];
        error?: string;
      };
      if (!resp.ok || !Array.isArray(data.items)) {
        setScoutError(data.error || 'Could not reach AI Wholesale Scout right now.');
        return;
      }
      setScoutItems(data.items);
    } catch {
      setScoutError('Unable to reach AI Wholesale Scout right now.');
    } finally {
      setScouting(false);
    }
  };

  const toWholesaleItem = (s: AiScoutProductSuggestion, idx: number): WholesaleCatalogItem => ({
    id: `ai-scout-${idx}-${s.sku.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    supplierId: 'ws-ai-scout',
    supplierName: s.supplierName,
    sku: s.sku,
    title: s.title,
    subtitle: s.subtitle,
    category: s.category,
    wholesaleCost: s.wholesaleCost,
    suggestedRetail: s.suggestedRetail,
    moqUnits: Math.max(2, s.moqUnits || 4),
    image: HERO_IMAGE,
    imageAlt: s.title,
    description: s.description,
    careNote: s.careNote,
    dimensions: s.dimensions,
  });

  return (
    <div className="space-y-8">
      {/* Low Stock Monitor + Quick Shelf Restock */}
      {lowStockProducts.length > 0 && onRestockProduct && (
        <div className="bg-white border border-[#C9A96E]/60 rounded-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEEF2] pb-3">
            <div>
              <p className="text-xs font-semibold text-[#846427] inline-flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                Live Inventory Replenishment Watch
              </p>
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Items Running Low ({lowStockProducts.length})
              </h2>
            </div>
            <p className="text-xs text-[#4A576B]">
              Click +10 Units when physical stock is unpacked or order a fresh wholesale PO below.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.slice(0, 6).map((prod) => {
              const qty = prod.variants.reduce((sum, v) => sum + v.stock, 0);
              return (
                <div
                  key={prod.id}
                  className="p-3.5 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0D1829] truncate">{prod.title}</p>
                    <p className="text-xs text-[#4A576B] font-mono tabular-nums">
                      {qty} left · {prod.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === `restock-${prod.id}`}
                    onClick={async () => {
                      setBusyId(`restock-${prod.id}`);
                      try {
                        await onRestockProduct(prod.id, 10);
                        setNotice(`Added +10 units to "${prod.title}" inventory.`);
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    10 Stock
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Wholesale Product Scout */}
      <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/45 rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1D2B40] pb-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#DFC28B] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              AI Product Finder & Margin Planner
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7]">
              AI Wholesale Product Scout
            </h2>
            <p className="text-xs text-[#CBD3DF] leading-relaxed">
              Describe what new products you need for customers—seasonal candles, robes, dinnerware, leather, or gift sets—and AI sources ready-to-import SKUs with wholesale costs and 2.5x–3x retail profit targets.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SCOUT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={scouting}
                onClick={() => {
                  setScoutFocus(preset);
                  void handleRunScout(undefined, preset);
                }}
                className="px-2.5 py-1.5 text-[11px] font-medium bg-[#101C2E] border border-[#2D4569] text-[#E5E9F0] rounded-sm hover:border-[#C9A96E] cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={(e) => void handleRunScout(e)} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            aria-label="Wholesale product search trend"
            value={scoutFocus}
            onChange={(e) => setScoutFocus(e.target.value)}
            placeholder="Describe what new products to source (e.g., Botanical room sprays & silk robes)..."
            className="md:col-span-7 bg-[#101C2E] border border-[#2A3B54] rounded-sm px-4 py-2.5 text-sm text-[#F7F2E7] placeholder:text-[#8E9BB0]"
          />
          <select
            aria-label="Preferred category"
            value={scoutCategory}
            onChange={(e) => setScoutCategory(e.target.value as ProductCategory)}
            className="md:col-span-3 bg-[#101C2E] border border-[#2A3B54] rounded-sm px-3 py-2.5 text-xs text-[#F7F2E7]"
          >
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
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={scouting}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            {scouting ? 'Scouting...' : 'Find Products'}
          </button>
        </form>

        {scoutError && (
          <p role="alert" className="text-xs text-[#F2A6A6]">
            {scoutError}
          </p>
        )}

        {scoutItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {scoutItems.map((sug, idx) => {
              const wsItem = toWholesaleItem(sug, idx);
              const poTotal = wsItem.moqUnits * wsItem.wholesaleCost;
              const marginPct =
                sug.suggestedRetail > 0
                  ? Math.round(((sug.suggestedRetail - sug.wholesaleCost) / sug.suggestedRetail) * 100)
                  : 0;
              return (
                <div
                  key={`${sug.sku}-${idx}`}
                  className="bg-[#0F1B2E] border border-[#C9A96E]/45 rounded-sm p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <p className="text-[11px] font-mono text-[#DFC28B]">
                      {sug.supplierName} · SKU {sug.sku}
                    </p>
                    <h3 className="font-display text-lg font-medium text-[#F7F2E7]">{sug.title}</h3>
                    <p className="text-xs text-[#CBD3DF]">{sug.subtitle}</p>
                    <div className="grid grid-cols-3 gap-2 p-2 bg-[#080E17] border border-[#243652] rounded-sm text-[11px] tabular-nums">
                      <div>
                        <span className="block text-[#8E9BB0]">Cost</span>
                        <span className="font-mono text-[#F7F2E7]">
                          {formatCurrency(sug.wholesaleCost)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#8E9BB0]">Retail</span>
                        <span className="font-mono text-[#DFC28B]">
                          {formatCurrency(sug.suggestedRetail)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[#8E9BB0]">Margin</span>
                        <span className="font-mono text-[#8FE0B5]">{marginPct}%</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#B7C2D1] leading-relaxed">
                      <strong>Buyer Note:</strong> {sug.replenishAdvice}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleImport(wsItem)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium bg-[#182B49] border border-[#2D4569] text-[#F7F7F9] rounded-sm hover:border-[#C9A96E] cursor-pointer"
                    >
                      <PackagePlus className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                      Add to Catalog
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleOrderPo(wsItem)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                      PO ({formatCurrency(poTotal)})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Wholesale Purchase Orders Tracker */}
      {wholesaleOrders.length > 0 && (
        <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECEEF2] pb-3">
            <div>
              <p className="text-xs font-medium text-[#846427] inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                Live Shipment & Receiving Log
              </p>
              <h2 className="font-display text-2xl font-medium text-[#0D1829]">
                Wholesale Purchase Orders ({wholesaleOrders.length})
              </h2>
            </div>
            <p className="text-xs text-[#4A576B]">
              Marking a shipment Received automatically restocks inventory for customers.
            </p>
          </div>
          <div className="divide-y divide-[#ECEEF2]">
            {wholesaleOrders.map((po) => (
              <div
                key={po.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <p className="text-xs text-[#4A576B]">
                    {po.supplierName} · SKU {po.sku} · {po.createdAtLabel || 'Active PO'}
                  </p>
                  <p className="text-sm font-medium text-[#0D1829]">
                    {po.quantity}× {po.productTitle} —{' '}
                    <span className="font-mono">{formatCurrency(po.totalWholesaleCost)}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="text-xs font-mono uppercase px-2.5 py-1 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm text-[#0D1829]">
                    {po.status.replace('_', ' ')}
                  </span>
                  {onUpdateWholesaleOrderStatus && po.status !== 'received' && (
                    <button
                      type="button"
                      onClick={() =>
                        void onUpdateWholesaleOrderStatus(
                          po.id,
                          po.status === 'ordered' ? 'in_transit' : 'received'
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                      {po.status === 'ordered' ? 'Mark In Transit' : 'Mark Received & Restock'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top-Rated Vetted Wholesaler Directory */}
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ECEEF2] pb-4">
          <div>
            <p className="text-xs font-medium text-[#846427]">Hassle-Free Trade Sourcing</p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
              Top-Rated Wholesale Catalogs
            </h2>
            <p className="text-sm text-[#4A576B] mt-1">
              Browse vetted wholesale suppliers, set retail pricing, add items to your store catalog, and place wholesale restock orders in one click.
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
          <p
            role="status"
            className="text-xs text-[#1D5C4B] bg-white border border-[#D4D8E2] px-4 py-2.5 rounded-sm"
          >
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
                            [item.id]: Math.max(
                              item.moqUnits,
                              Number(e.target.value) || item.moqUnits
                            ),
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
