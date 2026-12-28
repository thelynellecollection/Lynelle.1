import { useEffect, useState } from 'react';
import { Calendar, Clock, Crown, Sparkles } from 'lucide-react';

interface FoundingDayCounterProps {
  foundingDateIso?: string;
  compact?: boolean;
  onOpenSanctuary?: () => void;
}

function getSplitFlapDigits(value: number, minDigits = 4): string[] {
  return String(Math.max(0, value)).padStart(minDigits, '0').split('');
}

export function FoundingDayCounter({
  foundingDateIso = '2026-01-01T00:00:00',
  compact = false,
  onOpenSanctuary,
}: FoundingDayCounterProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const foundingMs = new Date(foundingDateIso).getTime();
  const safeFoundingMs = Number.isFinite(foundingMs)
    ? foundingMs
    : new Date('2026-01-01T00:00:00').getTime();

  const elapsedMs = Math.max(0, now.getTime() - safeFoundingMs);
  const totalDaysSinceFounding = Math.max(1, Math.floor(elapsedMs / (1000 * 60 * 60 * 24)) + 1);
  const dayDigits = getSplitFlapDigits(totalDaysSinceFounding, 4);

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const hoursRemainder = Math.floor((elapsedMs / (1000 * 60 * 60)) % 24);
  const minsRemainder = Math.floor((elapsedMs / (1000 * 60)) % 60);
  const secsRemainder = Math.floor((elapsedMs / 1000) % 60);

  return (
    <section
      aria-label="Heritage Founding Day Counter and Digital Estate Clock"
      className={
        compact
          ? 'bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/55 rounded-sm p-5'
          : 'max-w-[1280px] mx-auto px-5 md:px-8 pb-12'
      }
    >
      <div
        className={
          compact
            ? 'space-y-4'
            : 'bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/55 rounded-sm p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm'
        }
      >
        <div className={compact ? 'space-y-2' : 'lg:col-span-5 space-y-2.5'}>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFC28B]">
            <Crown className="w-3.5 h-3.5 text-[#D9A7B3]" aria-hidden="true" />
            Estate Heritage Ledger · Live Founding Counter
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-medium text-[#F7F2E7]">
            Days Since Founding &amp; Salon Clock
          </h2>
          <p className="text-xs text-[#CBD3DF] leading-relaxed">
            Every dawn since S.S. Whitmins Company opened The Lynelle Collection is counted in honor of our First Lady,{' '}
            <span className="text-[#F2D1DA] font-medium">Sherese Lynelle Sarrafian</span>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#DFC28B]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {formattedDate}
            </span>
            {onOpenSanctuary && (
              <button
                type="button"
                onClick={onOpenSanctuary}
                className="text-xs text-[#F2D1DA] border-b border-[#D9A7B3]/55 hover:text-[#F7F2E7] cursor-pointer"
              >
                Visit Sherese’s Dedication &amp; Diary →
              </button>
            )}
          </div>
        </div>

        {/* Mechanical Split-Flap Calendar Day Counter */}
        <div className={compact ? 'space-y-3' : 'lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-4'}>
          <div className="bg-[#0F1B2D] border border-[#C9A96E]/50 rounded-sm px-4 py-3.5 text-center space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9A7B3]">
              Flip-Calendar Day Count
            </p>
            <div className="flex items-center justify-center gap-1.5" aria-label={`Day ${totalDaysSinceFounding} since founding`}>
              {dayDigits.map((digit, idx) => (
                <div
                  key={`${idx}-${digit}`}
                  className="relative w-10 h-14 sm:w-11 sm:h-16 bg-[#060B13] border border-[#C9A96E]/60 rounded-sm flex items-center justify-center font-mono text-2xl sm:text-3xl font-bold text-[#F7F2E7] tabular-nums shadow-inner"
                >
                  <span>{digit}</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-1/2 h-px bg-[#C9A96E]/35"
                  />
                </div>
              ))}
            </div>
            <p className="text-[11px] font-mono text-[#DFC28B] tabular-nums">
              DAY {totalDaysSinceFounding} · +{String(hoursRemainder).padStart(2, '0')}h{' '}
              {String(minsRemainder).padStart(2, '0')}m {String(secsRemainder).padStart(2, '0')}s
            </p>
          </div>

          {/* Live Digital Clock */}
          <div className="bg-[#161020] border border-[#D9A7B3]/45 rounded-sm px-5 py-3.5 text-center flex flex-col justify-center space-y-1.5 min-w-[205px]">
            <p className="inline-flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFC28B]">
              <Clock className="w-3 h-3 text-[#D9A7B3]" aria-hidden="true" />
              Live Digital Parlor Clock
            </p>
            <p
              aria-live="off"
              className="font-mono text-2xl sm:text-[1.75rem] font-semibold tracking-wider text-[#FFFDFC] tabular-nums"
            >
              {formattedTime}
            </p>
            <p className="inline-flex items-center justify-center gap-1 text-[11px] text-[#F2D1DA]">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Founded Jan 1, 2026
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
