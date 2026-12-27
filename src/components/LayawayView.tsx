import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import type { LayawayPlan, PaymentMethodRecord, Product } from '../types';
import { calculateLayawaySchedule, formatCurrency } from '../utils/commerce';

interface LayawayViewProps {
  products: Product[];
  plans: LayawayPlan[];
  paymentMethods: PaymentMethodRecord[];
  onStartLayaway: (product: Product, variantId: string, installments: number) => Promise<void>;
  onPayInstallment: (planId: string) => Promise<void>;
  onManagePaymentMethods: () => void;
  feedback: string;
}

export function LayawayView({
  products,
  plans,
  paymentMethods,
  onStartLayaway,
  onPayInstallment,
  onManagePaymentMethods,
  feedback,
}: LayawayViewProps) {
  const [selectedProductId, setSelectedProductId] = useState(products[2]?.id ?? products[0].id);
  const [installments, setInstallments] = useState(4);
  const defaultMethod = paymentMethods.find((m) => m.isDefault) ?? paymentMethods[0] ?? null;

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];
  const variant = product.variants[0];
  const price = product.basePrice + variant.priceDelta;
  const schedule = calculateLayawaySchedule(price, installments, 0.25);

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-12 md:py-16 space-y-14">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#846427] mb-2">
          Interest-Free Layaway
        </p>
        <h1 className="font-display text-3xl md:text-5xl font-medium text-[#0D1829] leading-tight mb-4">
          Reserve what you love, pay steadily over time
        </h1>
        <p className="text-base text-[#4A576B] leading-relaxed">
          Hold any piece from The Lynelle Collection with a 25% deposit and zero interest. Split the remaining balance across 2, 4, or 6 scheduled installments and earn full rewards points when completed.
        </p>
        <div className="mt-4 inline-flex flex-wrap items-center gap-3 px-4 py-2.5 bg-white border border-[#D4D8E2] rounded-sm text-xs">
          <CreditCard className="w-4 h-4 text-[#846427]" aria-hidden="true" />
          <span className="text-[#0D1829]">
            {defaultMethod
              ? `Active layaway payment method: ${defaultMethod.brand} ${
                  defaultMethod.provider === 'apple_pay' || defaultMethod.provider === 'google_pay'
                    ? 'Express Wallet'
                    : `•••• ${defaultMethod.last4}`
                }`
              : 'No payment method saved in vault yet'}
          </span>
          <button
            type="button"
            onClick={onManagePaymentMethods}
            className="font-medium text-[#846427] hover:underline cursor-pointer"
          >
            {defaultMethod ? 'Change method →' : 'Add payment method →'}
          </button>
        </div>
        {feedback && (
          <p role="status" className="text-sm text-[#1D5C4B] mt-3">
            {feedback}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Calculator */}
        <div className="lg:col-span-5 bg-white border border-[#D4D8E2] rounded-sm p-6 md:p-7 space-y-5">
          <h2 className="font-display text-2xl font-medium text-[#0D1829]">
            Plan Calculator
          </h2>

          <div>
            <label htmlFor="layaway-product" className="block text-xs font-medium text-[#0D1829] mb-1.5">
              Choose an item
            </label>
            <select
              id="layaway-product"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-[#F7F7F9] border border-[#D4D8E2] rounded-sm px-3 py-2.5 text-sm text-[#0D1829]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatCurrency(p.basePrice + p.variants[0].priceDelta)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#0D1829] mb-1.5">
              Installment schedule
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[2, 4, 6].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setInstallments(count)}
                  className={`py-2 text-xs font-medium rounded-sm border transition-colors cursor-pointer ${
                    installments === count
                      ? 'bg-[#10233F] text-[#F7F7F9] border-[#10233F]'
                      : 'bg-[#F7F7F9] text-[#0D1829] border-[#D4D8E2] hover:bg-[#ECEEF2]'
                  }`}
                >
                  {count} payments
                </button>
              ))}
            </div>
          </div>

          <dl className="pt-4 border-t border-[#ECEEF2] space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-[#4A576B]">Item price</dt>
              <dd className="font-mono text-[#0D1829]">{formatCurrency(price)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#4A576B]">25% deposit today</dt>
              <dd className="font-mono font-medium text-[#10233F]">
                {formatCurrency(schedule.deposit)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#4A576B]">{installments} bi-weekly payments</dt>
              <dd className="font-mono text-[#0D1829]">
                {formatCurrency(schedule.installmentAmount)} each
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#4A576B]">Interest & fees</dt>
              <dd className="font-mono text-[#1D5C4B]">$0</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => void onStartLayaway(product, variant.id, installments)}
            className="w-full py-3 px-4 text-sm font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer"
          >
            Reserve with {formatCurrency(schedule.deposit)} deposit
          </button>
        </div>

        {/* Active plans */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-medium text-[#0D1829]">
              Your Layaway Reservations
            </h2>
            <span className="text-xs text-[#4A576B] tabular-nums">
              {plans.length} {plans.length === 1 ? 'plan' : 'plans'}
            </span>
          </div>

          {plans.length === 0 ? (
            <div className="bg-[#ECEEF2] border border-[#D4D8E2] rounded-sm p-8 text-center">
              <p className="font-display text-lg text-[#0D1829] mb-1">
                No active layaway plans yet
              </p>
              <p className="text-sm text-[#4A576B]">
                Choose an item in the calculator or inside any product drawer to reserve it with 25% down.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {plans.map((plan) => {
                const progressPct = Math.min(
                  100,
                  Math.round((plan.amountPaid / plan.totalAmount) * 100)
                );
                const nextPayment = Math.min(
                  plan.remainingBalance,
                  Math.round(
                    ((plan.totalAmount - plan.depositPaid) / plan.installmentCount) * 100
                  ) / 100
                );
                return (
                  <article
                    key={plan.id}
                    className="bg-white border border-[#D4D8E2] rounded-sm p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#4A576B]">
                          {plan.id} · {plan.status === 'completed' ? 'Completed' : 'Active'}
                        </p>
                        <h3 className="font-display text-xl font-medium text-[#0D1829]">
                          {plan.productTitle}
                        </h3>
                        <p className="text-xs text-[#4A576B]">{plan.variantName}</p>
                      </div>
                      <div className="sm:text-right tabular-nums">
                        <p className="font-mono text-lg font-medium text-[#0D1829]">
                          {formatCurrency(plan.remainingBalance)} left
                        </p>
                        <p className="text-xs text-[#4A576B]">
                          Next due: {plan.nextDueDate}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-[#4A576B] mb-1.5 tabular-nums">
                        <span>
                          Paid {formatCurrency(plan.amountPaid)} of {formatCurrency(plan.totalAmount)}
                        </span>
                        <span>
                          {plan.installmentsPaid}/{plan.installmentCount} installments
                        </span>
                      </div>
                      <div className="h-2 bg-[#ECEEF2] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#10233F] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {plan.status === 'active' ? (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => void onPayInstallment(plan.id)}
                          className="px-4 py-2 text-xs font-medium bg-[#10233F] text-[#F7F7F9] rounded-sm hover:bg-[#091528] transition-colors cursor-pointer tabular-nums"
                        >
                          Make installment payment ({formatCurrency(nextPayment)})
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs font-medium text-[#1D5C4B]">
                        Paid in full — ready for complimentary studio pickup or shipping.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
