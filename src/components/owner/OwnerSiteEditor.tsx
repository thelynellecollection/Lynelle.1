import { useEffect, useState, type FormEvent } from 'react';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import type { Product, ProductCategory, SiteContent } from '../../types';
import { DEFAULT_SITE_CONTENT } from '../../data/businessSeed';
import { HERO_IMAGE } from '../../data/seedData';
import { formatCurrency } from '../../utils/commerce';

interface OwnerSiteEditorProps {
  siteContent: SiteContent;
  customProducts: Product[];
  isAdmin: boolean;
  onSaveSiteContent: (next: SiteContent) => Promise<void>;
  onAddStoreProduct: (input: {
    title: string;
    subtitle: string;
    category: Exclude<ProductCategory, 'All'>;
    basePrice: number;
    wholesaleCost: number;
    supplierName: string;
    sku: string;
    editionNote: string;
    image: string;
    imageAlt: string;
    description: string;
    careNote: string;
    dimensions: string;
    stock: number;
  }) => Promise<void>;
  onDeleteStoreProduct: (productId: string) => Promise<void>;
  onJumpToGreeting: () => void;
}

const IMAGE_PRESETS = [
  { label: 'Housekeeping Collection', url: HERO_IMAGE },
  { label: 'Stoneware Candle', url: '/src/assets/images/product_amber_candle_1798266586983.jpg' },
  { label: 'Belgian Linen Throw', url: '/src/assets/images/product_linen_throw_1798266587497.jpg' },
  { label: 'Saddle Leather Tote', url: '/src/assets/images/product_leather_tote_1798266590064.jpg' },
  { label: 'Stoneware Tea Service', url: '/src/assets/images/product_tea_set_1798266588367.jpg' },
  { label: 'Eau de Parfum Flacon', url: '/src/assets/images/product_parfum_bottle_1798266588977.jpg' },
];

export function OwnerSiteEditor({
  siteContent,
  customProducts,
  isAdmin,
  onSaveSiteContent,
  onAddStoreProduct,
  onDeleteStoreProduct,
  onJumpToGreeting,
}: OwnerSiteEditorProps) {
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [activeGroup, setActiveGroup] = useState<'home' | 'story' | 'greeting' | 'catalog'>('home');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [formError, setFormError] = useState('');

  // New custom store product form
  const [prodTitle, setProdTitle] = useState('');
  const [prodSubtitle, setProdSubtitle] = useState('');
  const [prodCategory, setProdCategory] = useState<Exclude<ProductCategory, 'All'>>('Home Fragrance');
  const [prodPrice, setProdPrice] = useState('85');
  const [prodWholesaleCost, setProdWholesaleCost] = useState('32');
  const [prodSupplier, setProdSupplier] = useState('S.S. Whitmins Direct');
  const [prodSku, setProdSku] = useState('');
  const [prodStock, setProdStock] = useState('12');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImage, setProdImage] = useState(IMAGE_PRESETS[0].url);
  const [addingProduct, setAddingProduct] = useState(false);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const updateField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveContent = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaveMessage('');
    if (draft.brandName.trim().length < 2 || draft.heroHeadline.trim().length < 3) {
      setFormError('Brand name and hero headline are required.');
      return;
    }
    setSaving(true);
    try {
      await onSaveSiteContent({
        ...draft,
        brandName: draft.brandName.trim(),
        heroEyebrow: draft.heroEyebrow.trim(),
        heroHeadline: draft.heroHeadline.trim(),
        heroSubtitle: draft.heroSubtitle.trim(),
        heroPrimaryCta: draft.heroPrimaryCta.trim(),
        heroSecondaryCta: draft.heroSecondaryCta.trim(),
        dedicationEyebrow: draft.dedicationEyebrow.trim(),
        dedicationPoem: draft.dedicationPoem.trim(),
        featuredHeading: draft.featuredHeading.trim(),
        featuredSubtitle: draft.featuredSubtitle.trim(),
        catalogEyebrow: draft.catalogEyebrow.trim(),
        catalogHeading: draft.catalogHeading.trim(),
        footerTitle: draft.footerTitle.trim(),
        footerSubtitle: draft.footerSubtitle.trim(),
        lifeStoryTitle: draft.lifeStoryTitle.trim(),
        lifeStorySubtitle: draft.lifeStorySubtitle.trim(),
        lifeStoryChapter1Title: draft.lifeStoryChapter1Title.trim(),
        lifeStoryChapter1Body: draft.lifeStoryChapter1Body.trim(),
        lifeStoryChapter2Title: draft.lifeStoryChapter2Title.trim(),
        lifeStoryChapter2Body: draft.lifeStoryChapter2Body.trim(),
        lifeStoryChapter3Title: draft.lifeStoryChapter3Title.trim(),
        lifeStoryChapter3Body: draft.lifeStoryChapter3Body.trim(),
        lifeStoryQuote: draft.lifeStoryQuote.trim(),
        greetingTitle: draft.greetingTitle.trim(),
        greetingSubtitle: draft.greetingSubtitle.trim(),
        greetingMessage: draft.greetingMessage.trim(),
        greetingHostSignature: draft.greetingHostSignature.trim(),
        greetingVideoUrl: draft.greetingVideoUrl.trim(),
        greetingVideoCaption: draft.greetingVideoCaption.trim(),
      });
      setSaveMessage(
        isAdmin
          ? 'Website text boxes saved and published live across your store.'
          : 'Website text updated in preview. Sign in as Owner to publish live.'
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save website changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaveMessage('');
    const price = Number(prodPrice);
    const cost = Number(prodWholesaleCost);
    const stock = Number(prodStock);

    if (prodTitle.trim().length < 2 || prodSubtitle.trim().length < 2 || prodDescription.trim().length < 10) {
      setFormError('Please enter a product title, short subtitle, and description (10+ characters).');
      return;
    }
    if (!Number.isFinite(price) || price < 1 || !Number.isFinite(cost) || cost < 0) {
      setFormError('Please enter valid retail price and cost values.');
      return;
    }

    setAddingProduct(true);
    try {
      await onAddStoreProduct({
        title: prodTitle.trim(),
        subtitle: prodSubtitle.trim(),
        category: prodCategory,
        basePrice: Math.round(price * 100) / 100,
        wholesaleCost: Math.round(cost * 100) / 100,
        supplierName: prodSupplier.trim() || 'S.S. Whitmins Direct',
        sku: prodSku.trim() || `SSW-${Date.now().toString().slice(-4)}`,
        editionNote: 'Owner Selection',
        image: prodImage,
        imageAlt: prodTitle.trim(),
        description: prodDescription.trim(),
        careNote: 'Handled with care by S.S. Whitmins Company. Eligible for 25% interest-free layaway.',
        dimensions: 'Standard House Edition',
        stock: Math.max(0, Math.round(stock || 10)),
      });
      setProdTitle('');
      setProdSubtitle('');
      setProdSku('');
      setProdDescription('');
      setSaveMessage('New product added to your live store catalog.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not add product.');
    } finally {
      setAddingProduct(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#ECEEF2] pb-5">
          <div>
            <p className="text-xs font-medium text-[#846427]">Full Website Content Manager</p>
            <h2 className="font-display text-2xl md:text-3xl font-medium text-[#0D1829]">
              Edit Every Section & Text Box
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 bg-[#ECEEF2] rounded-sm">
            {(
              [
                ['home', 'Home & Footer'],
                ['story', 'Our Life Story'],
                ['greeting', 'Video & Greeting'],
                ['catalog', 'What I Sell'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveGroup(key)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  activeGroup === key
                    ? 'bg-white text-[#0D1829]'
                    : 'text-[#4A576B] hover:text-[#0D1829]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-xs text-[#9B2C2C]">
            {formError}
          </p>
        )}
        {saveMessage && (
          <p role="status" className="text-xs text-[#1D5C4B]">
            {saveMessage}
          </p>
        )}

        {activeGroup !== 'catalog' ? (
          <form onSubmit={handleSaveContent} className="space-y-5">
            {activeGroup === 'home' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Header Brand Name
                    </label>
                    <input
                      type="text"
                      value={draft.brandName}
                      onChange={(e) => updateField('brandName', e.target.value)}
                      maxLength={80}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Hero Eyebrow Text
                    </label>
                    <input
                      type="text"
                      value={draft.heroEyebrow}
                      onChange={(e) => updateField('heroEyebrow', e.target.value)}
                      maxLength={120}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Hero Main Headline
                  </label>
                  <input
                    type="text"
                    value={draft.heroHeadline}
                    onChange={(e) => updateField('heroHeadline', e.target.value)}
                    maxLength={140}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Hero Description (What You Sell)
                  </label>
                  <textarea
                    rows={3}
                    value={draft.heroSubtitle}
                    onChange={(e) => updateField('heroSubtitle', e.target.value)}
                    maxLength={400}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Primary Hero Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.heroPrimaryCta}
                      onChange={(e) => updateField('heroPrimaryCta', e.target.value)}
                      maxLength={48}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Secondary Hero Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.heroSecondaryCta}
                      onChange={(e) => updateField('heroSecondaryCta', e.target.value)}
                      maxLength={48}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#ECEEF2] space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Opening Dedication Eyebrow
                    </label>
                    <input
                      type="text"
                      value={draft.dedicationEyebrow}
                      onChange={(e) => updateField('dedicationEyebrow', e.target.value)}
                      maxLength={100}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Opening Dedication Poem
                    </label>
                    <textarea
                      rows={3}
                      value={draft.dedicationPoem}
                      onChange={(e) => updateField('dedicationPoem', e.target.value)}
                      maxLength={600}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#ECEEF2] grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Featured Collection Heading
                    </label>
                    <input
                      type="text"
                      value={draft.featuredHeading}
                      onChange={(e) => updateField('featuredHeading', e.target.value)}
                      maxLength={80}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Featured Collection Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.featuredSubtitle}
                      onChange={(e) => updateField('featuredSubtitle', e.target.value)}
                      maxLength={220}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Catalog Page Heading
                    </label>
                    <input
                      type="text"
                      value={draft.catalogHeading}
                      onChange={(e) => updateField('catalogHeading', e.target.value)}
                      maxLength={80}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Footer Dispatch Title
                    </label>
                    <input
                      type="text"
                      value={draft.footerTitle}
                      onChange={(e) => updateField('footerTitle', e.target.value)}
                      maxLength={80}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Footer Dispatch Description
                  </label>
                  <input
                    type="text"
                    value={draft.footerSubtitle}
                    onChange={(e) => updateField('footerSubtitle', e.target.value)}
                    maxLength={280}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>
              </div>
            )}

            {activeGroup === 'story' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Life Story Page Title
                    </label>
                    <input
                      type="text"
                      value={draft.lifeStoryTitle}
                      onChange={(e) => updateField('lifeStoryTitle', e.target.value)}
                      maxLength={120}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Life Story Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.lifeStorySubtitle}
                      onChange={(e) => updateField('lifeStorySubtitle', e.target.value)}
                      maxLength={320}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Featured Dedication Quote
                  </label>
                  <textarea
                    rows={2}
                    value={draft.lifeStoryQuote}
                    onChange={(e) => updateField('lifeStoryQuote', e.target.value)}
                    maxLength={500}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                {(
                  [
                    ['lifeStoryChapter1Title', 'lifeStoryChapter1Body', 'Chapter 1'],
                    ['lifeStoryChapter2Title', 'lifeStoryChapter2Body', 'Chapter 2'],
                    ['lifeStoryChapter3Title', 'lifeStoryChapter3Body', 'Chapter 3'],
                  ] as const
                ).map(([titleKey, bodyKey, label]) => (
                  <div key={label} className="p-4 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm space-y-3">
                    <label className="block text-xs font-semibold text-[#846427]">{label}</label>
                    <input
                      type="text"
                      value={draft[titleKey]}
                      onChange={(e) => updateField(titleKey, e.target.value)}
                      maxLength={120}
                      className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                    <textarea
                      rows={4}
                      value={draft[bodyKey]}
                      onChange={(e) => updateField(bodyKey, e.target.value)}
                      maxLength={2500}
                      className="w-full bg-white border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeGroup === 'greeting' && (
              <div className="space-y-4">
                <div className="p-4 bg-[#ECEEF2] border border-[#D4D8E2] rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-[#324054]">
                    Want to upload an MP4/WebM video file or record a live greeting from your camera? Open the Store Video & Greeting Studio directly.
                  </p>
                  <button
                    type="button"
                    onClick={onJumpToGreeting}
                    className="px-3.5 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] shrink-0 cursor-pointer"
                  >
                    Open Video Upload Studio
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Greeting Page Headline
                    </label>
                    <input
                      type="text"
                      value={draft.greetingTitle}
                      onChange={(e) => updateField('greetingTitle', e.target.value)}
                      maxLength={120}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Host Signature
                    </label>
                    <input
                      type="text"
                      value={draft.greetingHostSignature}
                      onChange={(e) => updateField('greetingHostSignature', e.target.value)}
                      maxLength={120}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Greeting Subtitle
                  </label>
                  <input
                    type="text"
                    value={draft.greetingSubtitle}
                    onChange={(e) => updateField('greetingSubtitle', e.target.value)}
                    maxLength={260}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Store Welcome Message
                  </label>
                  <textarea
                    rows={5}
                    value={draft.greetingMessage}
                    onChange={(e) => updateField('greetingMessage', e.target.value)}
                    maxLength={2500}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Video Link (YouTube, Vimeo, or Uploaded Clip)
                    </label>
                    <input
                      type="text"
                      value={draft.greetingVideoUrl}
                      onChange={(e) => updateField('greetingVideoUrl', e.target.value)}
                      maxLength={500}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A576B] mb-1">
                      Video Caption
                    </label>
                    <input
                      type="text"
                      value={draft.greetingVideoCaption}
                      onChange={(e) => updateField('greetingVideoCaption', e.target.value)}
                      maxLength={240}
                      className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm text-[#0D1829]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                {saving ? 'Publishing changes...' : 'Save & Publish Website Text'}
              </button>
              <button
                type="button"
                onClick={() => setDraft(DEFAULT_SITE_CONTENT)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] hover:text-[#0D1829] rounded-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset draft to defaults
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-8">
            <form onSubmit={handleCreateProduct} className="space-y-4 border-b border-[#ECEEF2] pb-8">
              <h3 className="font-display text-xl font-medium text-[#0D1829]">
                Add a Product Directly to Your Store
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Product name"
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  maxLength={120}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Short subtitle"
                  value={prodSubtitle}
                  onChange={(e) => setProdSubtitle(e.target.value)}
                  maxLength={180}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
                <select
                  aria-label="Product category"
                  value={prodCategory}
                  onChange={(e) =>
                    setProdCategory(e.target.value as Exclude<ProductCategory, 'All'>)
                  }
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                >
                  <option value="Luxury Apparel">Luxury Apparel</option>
                  <option value="Home Decor">Home Decor</option>
                  <option value="Gift Sets">Gift Sets</option>
                  <option value="Home Fragrance">Home Fragrance</option>
                  <option value="Textiles">Textiles</option>
                  <option value="Leather Goods">Leather Goods</option>
                  <option value="Tableware">Tableware</option>
                  <option value="Apothecary">Apothecary</option>
                </select>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] text-[#4A576B] mb-1">Retail Price ($)</label>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4A576B] mb-1">Unit Cost ($)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={prodWholesaleCost}
                    onChange={(e) => setProdWholesaleCost(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4A576B] mb-1">Stock Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4A576B] mb-1">Supplier</label>
                  <input
                    type="text"
                    value={prodSupplier}
                    onChange={(e) => setProdSupplier(e.target.value)}
                    maxLength={100}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#4A576B] mb-1">Gallery Image</label>
                  <select
                    aria-label="Gallery image preset"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  >
                    {IMAGE_PRESETS.map((img) => (
                      <option key={img.label} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Optional SKU (e.g., SSW-104)"
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  maxLength={48}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                />
                <input
                  type="text"
                  placeholder="Full product description (materials, story, why guests love it)..."
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  maxLength={1200}
                  className="md:col-span-3 bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={addingProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                {addingProduct ? 'Adding...' : 'Publish Product to Storefront'}
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="font-display text-xl font-medium text-[#0D1829]">
                Your Custom & Wholesaler-Imported Listings ({customProducts.length})
              </h3>
              {customProducts.length === 0 ? (
                <p className="text-sm text-[#4A576B]">
                  No custom or wholesaler-imported items added yet. Use the form above or import ready-loaded products in one click from the Wholesale Sourcing tab.
                </p>
              ) : (
                <div className="divide-y divide-[#ECEEF2] border border-[#D4D8E2] rounded-sm">
                  {customProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.imageAlt}
                          className="w-12 h-12 object-cover rounded-sm border border-[#D4D8E2] shrink-0"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#0D1829]">{p.title}</p>
                          <p className="text-xs text-[#4A576B]">
                            {p.category} · {p.supplierName || 'Direct'} · Retail {formatCurrency(p.basePrice)}
                            {typeof p.wholesaleCost === 'number'
                              ? ` · Cost ${formatCurrency(p.wholesaleCost)}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteStoreProduct(p.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D4D8E2] text-[#4A576B] hover:text-[#9B2C2C] rounded-sm cursor-pointer self-start sm:self-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
