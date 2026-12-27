import { useMemo, useState, type FormEvent } from 'react';
import { CheckSquare, Download, Plus, Save, ShieldCheck, Square } from 'lucide-react';
import { LEGAL_LAUNCH_STEPS } from '../../data/businessSeed';
import type {
  BusinessConfig,
  LayawayPlan,
  LedgerEntry,
  LedgerEntryType,
  OrderRecord,
  PaymentSystemStatus,
  ViewRoute,
} from '../../types';
import { formatCurrency } from '../../utils/commerce';

interface BusinessBooksPanelProps {
  orders: OrderRecord[];
  layawayPlans: LayawayPlan[];
  ledgerEntries: LedgerEntry[];
  businessConfig: BusinessConfig;
  paymentStatus: PaymentSystemStatus;
  onUpdateOrderStatus: (orderId: string, status: OrderRecord['status']) => Promise<void>;
  onAddLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'ownerId'>) => Promise<void>;
  onToggleLedgerStatus: (entry: LedgerEntry) => Promise<void>;
  onSaveBusinessConfig: (next: BusinessConfig) => Promise<void>;
  onNavigate: (view: ViewRoute) => void;
}

function escapeCsvCell(raw: string | number): string {
  let str = String(raw);
  // Prevent CSV formula injection in spreadsheet software
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function BusinessBooksPanel({
  orders,
  layawayPlans,
  ledgerEntries,
  businessConfig,
  paymentStatus,
  onUpdateOrderStatus,
  onAddLedgerEntry,
  onToggleLedgerStatus,
  onSaveBusinessConfig,
  onNavigate,
}: BusinessBooksPanelProps) {
  const [subTab, setSubTab] = useState<'books' | 'orders' | 'legal'>('books');

  // Add ledger form state
  const [entryType, setEntryType] = useState<LedgerEntryType>('expense');
  const [category, setCategory] = useState('Operating Supplies');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [taxAmount, setTaxAmount] = useState('0');
  const [counterparty, setCounterparty] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [ledgerNotice, setLedgerNotice] = useState('');
  const [ledgerError, setLedgerError] = useState('');

  // Business config draft
  const [configDraft, setConfigDraft] = useState<BusinessConfig>(businessConfig);
  const [configNotice, setConfigNotice] = useState('');

  // Financial KPIs computed cleanly from real ledger entries + orders
  const metrics = useMemo(() => {
    const orderRevenue = orders.reduce((s, o) => s + o.total, 0);
    const ledgerSales = ledgerEntries
      .filter((e) => e.entryType === 'sale')
      .reduce((s, e) => s + e.amount, 0);
    const grossRevenue = Math.round((orderRevenue + ledgerSales) * 100) / 100;

    const cogs = ledgerEntries
      .filter((e) => e.entryType === 'wholesale_po')
      .reduce((s, e) => s + e.amount, 0);
    const opExpenses = ledgerEntries
      .filter((e) => e.entryType === 'expense')
      .reduce((s, e) => s + e.amount, 0);
    const taxPaid = ledgerEntries
      .filter((e) => e.entryType === 'tax_payment')
      .reduce((s, e) => s + e.amount, 0);

    const netProfit = Math.round((grossRevenue - cogs - opExpenses) * 100) / 100;
    const estSalesTax =
      Math.round(grossRevenue * (businessConfig.salesTaxRate / 100) * 100) / 100;
    const estIncomeTaxReserve =
      netProfit > 0
        ? Math.round(netProfit * (businessConfig.incomeTaxReserveRate / 100) * 100) / 100
        : 0;
    const layawayReceivable = layawayPlans
      .filter((p) => p.status === 'active')
      .reduce((s, p) => s + p.remainingBalance, 0);

    return {
      grossRevenue,
      cogs,
      opExpenses,
      taxPaid,
      netProfit,
      estSalesTax,
      estIncomeTaxReserve,
      layawayReceivable,
    };
  }, [orders, ledgerEntries, layawayPlans, businessConfig]);

  const completedLegalCount = businessConfig.completedStepIds.length;
  const legalPct = Math.round((completedLegalCount / LEGAL_LAUNCH_STEPS.length) * 100);

  const handleAddEntry = async (e: FormEvent) => {
    e.preventDefault();
    setLedgerError('');
    setLedgerNotice('');
    const numAmount = Number(amount);
    const numTax = Number(taxAmount || 0);
    if (description.trim().length < 3 || counterparty.trim().length < 1) {
      setLedgerError('Please enter a brief description and vendor/customer name.');
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0 || !Number.isFinite(numTax) || numTax < 0) {
      setLedgerError('Please enter a valid positive amount.');
      return;
    }

    const todayLabel = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });

    await onAddLedgerEntry({
      entryType,
      category: category.trim() || 'General Business',
      description: description.trim(),
      amount: Math.round(numAmount * 100) / 100,
      taxAmount: Math.round(numTax * 100) / 100,
      counterparty: counterparty.trim(),
      referenceCode: referenceCode.trim() || `REF-${Date.now().toString().slice(-4)}`,
      dateLabel: todayLabel,
      status: entryType === 'wholesale_po' ? 'ordered' : 'recorded',
    });

    setDescription('');
    setAmount('');
    setTaxAmount('0');
    setCounterparty('');
    setReferenceCode('');
    setLedgerNotice('Entry recorded in your business ledger.');
  };

  const handleExportCsv = () => {
    const headers = [
      'Date',
      'Type',
      'Category',
      'Counterparty',
      'Description',
      'Reference',
      'Amount_USD',
      'Tax_USD',
      'Status',
    ];
    const rows = [
      ...ledgerEntries.map((e) => [
        e.dateLabel,
        e.entryType,
        e.category,
        e.counterparty,
        e.description,
        e.referenceCode,
        e.amount.toFixed(2),
        e.taxAmount.toFixed(2),
        e.status,
      ]),
      ...orders.map((o) => [
        o.createdAtLabel,
        'storefront_order',
        'Storefront Sales',
        o.customerName,
        o.summary,
        o.id,
        o.total.toFixed(2),
        ((o.total * businessConfig.salesTaxRate) / 100).toFixed(2),
        o.status,
      ]),
    ];

    const csv = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((r) => r.map(escapeCsvCell).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ss-whitmins-books-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleToggleLegalStep = async (stepId: string) => {
    const exists = businessConfig.completedStepIds.includes(stepId);
    const nextSteps = exists
      ? businessConfig.completedStepIds.filter((id) => id !== stepId)
      : [...businessConfig.completedStepIds, stepId];
    const nextConfig: BusinessConfig = {
      ...configDraft,
      completedStepIds: nextSteps,
    };
    setConfigDraft(nextConfig);
    await onSaveBusinessConfig(nextConfig);
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    setConfigNotice('');
    await onSaveBusinessConfig({
      ...configDraft,
      completedStepIds: businessConfig.completedStepIds,
      dailyTasks: businessConfig.dailyTasks,
      completedTaskIds: businessConfig.completedTaskIds,
      salesTaxRate: Math.min(25, Math.max(0, Number(configDraft.salesTaxRate) || 0)),
      incomeTaxReserveRate: Math.min(50, Math.max(0, Number(configDraft.incomeTaxReserveRate) || 0)),
    });
    setConfigNotice('Business entity, tax rates, and legal notes saved.');
  };

  return (
    <div className="space-y-8">
      {/* Financial KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/35 rounded-sm p-5">
          <p className="text-xs text-[#DFC28B]">Gross Sales Revenue</p>
          <p className="font-mono text-2xl font-medium mt-1 tabular-nums">
            {formatCurrency(metrics.grossRevenue)}
          </p>
          <p className="text-[11px] text-[#94A2B8] mt-1">
            +{formatCurrency(metrics.layawayReceivable)} active layaway balance
          </p>
        </div>

        <div className="bg-white border border-[#D4D8E2] rounded-sm p-5">
          <p className="text-xs text-[#4A576B]">Wholesale COGS & Expenses</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {formatCurrency(metrics.cogs + metrics.opExpenses)}
          </p>
          <p className="text-[11px] text-[#4A576B] mt-1">
            COGS {formatCurrency(metrics.cogs)} · Ops {formatCurrency(metrics.opExpenses)}
          </p>
        </div>

        <div className="bg-white border border-[#D4D8E2] rounded-sm p-5">
          <p className="text-xs text-[#4A576B]">Net Operating Profit</p>
          <p
            className={`font-mono text-2xl font-medium mt-1 tabular-nums ${
              metrics.netProfit >= 0 ? 'text-[#1D5C4B]' : 'text-[#9B2C2C]'
            }`}
          >
            {formatCurrency(metrics.netProfit)}
          </p>
          <p className="text-[11px] text-[#4A576B] mt-1">
            Taxes remitted: {formatCurrency(metrics.taxPaid)}
          </p>
        </div>

        <div className="bg-white border border-[#D4D8E2] rounded-sm p-5">
          <p className="text-xs text-[#846427]">Tax Reserve Estimate</p>
          <p className="font-mono text-2xl font-medium text-[#0D1829] mt-1 tabular-nums">
            {formatCurrency(metrics.estSalesTax + metrics.estIncomeTaxReserve)}
          </p>
          <p className="text-[11px] text-[#4A576B] mt-1">
            Sales ({businessConfig.salesTaxRate}%): {formatCurrency(metrics.estSalesTax)} · Income ({businessConfig.incomeTaxReserveRate}%): {formatCurrency(metrics.estIncomeTaxReserve)}
          </p>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#ECEEF2] rounded-sm">
          {(
            [
              ['books', 'Books & Taxes'],
              ['orders', `Sales Orders (${orders.length})`],
              ['legal', `Legal Launch Readiness (${legalPct}%)`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSubTab(key)}
              className={`px-4 py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                subTab === key ? 'bg-white text-[#0D1829]' : 'text-[#4A576B] hover:text-[#0D1829]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D4D8E2] bg-white text-[#0D1829] rounded-sm hover:bg-[#ECEEF2] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#846427]" aria-hidden="true" />
          Export Books CSV for CPA / Taxes
        </button>
      </div>

      {/* Tab 1: Bookkeeping & Tax Ledger */}
      {subTab === 'books' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <form
              onSubmit={handleAddEntry}
              className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
            >
              <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                Record Transaction
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Transaction type"
                  value={entryType}
                  onChange={(e) => setEntryType(e.target.value as LedgerEntryType)}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                >
                  <option value="sale">Sale / Revenue</option>
                  <option value="wholesale_po">Wholesale Inventory (COGS)</option>
                  <option value="expense">Business Expense</option>
                  <option value="tax_payment">Tax Payment</option>
                </select>
                <input
                  type="text"
                  placeholder="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  maxLength={60}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <input
                type="text"
                placeholder="Vendor, Wholesaler, or Customer Name"
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                maxLength={120}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Description (e.g., Shipping boxes, Q1 Sales Tax)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={240}
                className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  placeholder="Amount ($)"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Tax ($)"
                  value={taxAmount}
                  onChange={(e) => setTaxAmount(e.target.value)}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                />
                <input
                  type="text"
                  placeholder="Invoice / Ref #"
                  value={referenceCode}
                  onChange={(e) => setReferenceCode(e.target.value)}
                  maxLength={64}
                  className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                />
              </div>

              {ledgerError && <p role="alert" className="text-xs text-[#9B2C2C]">{ledgerError}</p>}
              {ledgerNotice && <p role="status" className="text-xs text-[#1D5C4B]">{ledgerNotice}</p>}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Add to Books
              </button>
            </form>

            {/* Tax Rate Settings */}
            <form
              onSubmit={handleSaveConfig}
              className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
            >
              <h3 className="font-display text-xl font-medium text-[#0D1829]">
                Tax Reserve Rates
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#4A576B] mb-1">Sales Tax Rate (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={25}
                    step="0.05"
                    value={configDraft.salesTaxRate}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({
                        ...prev,
                        salesTaxRate: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#4A576B] mb-1">
                    Income Tax Set-Aside (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step="1"
                    value={configDraft.incomeTaxReserveRate}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({
                        ...prev,
                        incomeTaxReserveRate: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
              {configNotice && <p role="status" className="text-xs text-[#1D5C4B]">{configNotice}</p>}
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" />
                Save Tax Rates
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              General Ledger ({ledgerEntries.length} entries)
            </h3>
            <div className="divide-y divide-[#ECEEF2]">
              {ledgerEntries.map((entry) => {
                const isInflow = entry.entryType === 'sale';
                return (
                  <div
                    key={entry.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-medium text-[#846427]">
                        {entry.dateLabel} · {entry.category} · {entry.referenceCode}
                      </p>
                      <p className="text-sm font-medium text-[#0D1829] mt-0.5">
                        {entry.description}
                      </p>
                      <p className="text-xs text-[#4A576B]">
                        {entry.counterparty} · Tax {formatCurrency(entry.taxAmount)}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          isInflow ? 'text-[#1D5C4B]' : 'text-[#0D1829]'
                        }`}
                      >
                        {isInflow ? '+' : '−'}
                        {formatCurrency(entry.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => void onToggleLedgerStatus(entry)}
                        className="px-2.5 py-1 text-[11px] font-medium border border-[#D4D8E2] rounded-sm text-[#4A576B] hover:text-[#0D1829] cursor-pointer"
                      >
                        {entry.status === 'reconciled' || entry.status === 'received'
                          ? `Verified (${entry.status})`
                          : `Mark ${entry.entryType === 'wholesale_po' ? 'received' : 'reconciled'}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Customer Sales Orders Fulfillment & Online Payment Processing */}
      {subTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/40 rounded-sm p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Online Payment Processing & Security Safeguards
              </p>
              <h3 className="font-display text-2xl font-medium">
                {paymentStatus.stripeConfigured
                  ? `Stripe ${paymentStatus.stripeMode === 'live' ? 'Live' : 'Test'} Processing Connected`
                  : 'PCI-Safe Tokenized Vault Ready · Connect Stripe for Live Card Payouts'}
              </h3>
              <p className="text-xs text-[#CBD3DF] leading-relaxed">
                {paymentStatus.stripeConfigured
                  ? `Hosted Stripe Checkout, server-authoritative pricing, rate limiting, and ${
                      paymentStatus.webhookConfigured ? 'verified webhook signatures' : 'session verification'
                    } are active.`
                  : 'Your checkout enforces server-side price validation, rate limiting, HTTPS/TLS, and zero raw card storage. Add STRIPE_SECRET_KEY (and optional STRIPE_WEBHOOK_SECRET) in Settings > Secrets to deposit real customer payments into your Missouri business bank account.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('legal')}
                className="px-4 py-2 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                Missouri Licenses & Funding
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lawyers')}
                className="px-4 py-2 text-xs font-medium border border-[#C9A96E]/50 text-[#F7F2E7] rounded-sm hover:bg-[#10233F] cursor-pointer"
              >
                Lawyer Lookup
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4">
            <h3 className="font-display text-2xl font-medium text-[#0D1829]">
              Storefront Order Fulfillment ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <p className="text-sm text-[#4A576B]">
                No customer orders have been placed yet. Complete a bag checkout on the storefront to see live order fulfillment and automatic tax totals here.
              </p>
            ) : (
            <div className="divide-y divide-[#ECEEF2]">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#4A576B]">
                      {order.id} · {order.customerName} · {order.createdAtLabel}
                    </p>
                    <p className="text-sm font-medium text-[#0D1829] mt-0.5">{order.summary}</p>
                    <p className="text-xs text-[#4A576B] mt-0.5 tabular-nums">
                      Total {formatCurrency(order.total)} · Est. Sales Tax{' '}
                      {formatCurrency((order.total * businessConfig.salesTaxRate) / 100)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label htmlFor={`order-status-${order.id}`} className="sr-only">
                      Order status
                    </label>
                    <select
                      id={`order-status-${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        void onUpdateOrderStatus(
                          order.id,
                          e.target.value as OrderRecord['status']
                        )
                      }
                      className="bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-1.5 text-xs font-medium text-[#0D1829]"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="shipped">Shipped</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Legal Business Formation & Launch Readiness Hub */}
      {subTab === 'legal' && (
        <div className="space-y-6">
          <div className="bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/35 rounded-sm p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#DFC28B] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Legal Business & Publish Readiness
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-medium">
                {completedLegalCount} of {LEGAL_LAUNCH_STEPS.length} Legal & Operational Milestones Complete ({legalPct}%)
              </h3>
              <p className="text-xs text-[#B7C2D1] leading-relaxed">
                Track every legal, tax, banking, and wholesale readiness step so S.S. Whitmins Company launches cleanly and stays compliant. (Informational organizer — consult a licensed CPA or attorney for state-specific filings.)
              </p>
            </div>
            <div className="w-full md:w-52 shrink-0 space-y-1.5">
              <div className="h-2 bg-[#162742] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#C9A96E] transition-all"
                  style={{ width: `${legalPct}%` }}
                />
              </div>
              <p className="text-[11px] font-mono text-[#DFC28B] text-right">{legalPct}% Ready</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              {LEGAL_LAUNCH_STEPS.map((step) => {
                const done = businessConfig.completedStepIds.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => void handleToggleLegalStep(step.id)}
                    className={`w-full text-left p-5 rounded-sm border transition-colors cursor-pointer flex items-start gap-4 ${
                      done
                        ? 'bg-[#F7F7F9] border-[#C9A96E]/60'
                        : 'bg-white border-[#D4D8E2] hover:border-[#10233F]'
                    }`}
                  >
                    {done ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#1D5C4B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-[#6A7689] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium text-[#846427]">{step.category}</p>
                      <p
                        className={`text-sm font-medium ${
                          done ? 'text-[#4A576B] line-through' : 'text-[#0D1829]'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-[#4A576B] leading-relaxed">{step.summary}</p>
                      <p className="text-[11px] text-[#324054] pt-1">{step.actionHint}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleSaveConfig}
              className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4 h-fit"
            >
              <h3 className="font-display text-2xl font-medium text-[#0D1829]">
                Company Registration Profile
              </h3>
              <div>
                <label className="block text-xs font-medium text-[#4A576B] mb-1">
                  Legal Business & DBA Name
                </label>
                <input
                  type="text"
                  value={configDraft.legalBusinessName}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({ ...prev, legalBusinessName: e.target.value }))
                  }
                  maxLength={120}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Entity Structure
                  </label>
                  <select
                    value={configDraft.entityType}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({
                        ...prev,
                        entityType: e.target.value as BusinessConfig['entityType'],
                      }))
                    }
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  >
                    <option value="LLC">LLC</option>
                    <option value="Sole Proprietorship">Sole Proprietorship</option>
                    <option value="S-Corp">S-Corp</option>
                    <option value="Partnership">Partnership</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A576B] mb-1">
                    Business Phone Line
                  </label>
                  <input
                    type="tel"
                    value={configDraft.businessPhone}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, businessPhone: e.target.value }))
                    }
                    maxLength={40}
                    className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A576B] mb-1">
                  Official Business Email
                </label>
                <input
                  type="email"
                  value={configDraft.businessEmail}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({ ...prev, businessEmail: e.target.value }))
                  }
                  maxLength={160}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A576B] mb-1">
                  Compliance & CPA Filing Notes
                </label>
                <textarea
                  rows={4}
                  value={configDraft.stepNotesSummary}
                  onChange={(e) =>
                    setConfigDraft((prev) => ({ ...prev, stepNotesSummary: e.target.value }))
                  }
                  maxLength={1500}
                  className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2 text-sm"
                />
                <p className="text-[11px] text-[#6A7689] mt-1">
                  Store dates, permit renewal months, and advisor contacts here—keep raw SSNs and bank passwords offline.
                </p>
              </div>

              {configNotice && <p role="status" className="text-xs text-[#1D5C4B]">{configNotice}</p>}

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#DFC28B]" aria-hidden="true" />
                Save Business Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
