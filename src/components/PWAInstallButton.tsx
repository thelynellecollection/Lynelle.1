import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'banner' | 'compact';
}

export function PWAInstallButton({ variant = 'footer' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  const buttonClass =
    variant === 'banner'
      ? 'inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : variant === 'compact'
      ? 'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#C9A96E]/60 text-[#DFC28B] bg-[#080E17] rounded-sm hover:bg-[#10233F] transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#C9A96E]/60 text-[#DFC28B] bg-[#101C2E] rounded-sm hover:bg-[#1A2B45] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{isInstallable ? 'Install App' : isIOS ? 'Add App to iPhone' : 'Get the App'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-app-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/50 rounded-sm p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Lynelle app icon"
                  className="w-12 h-12 rounded-sm object-cover border border-[#C9A96E]/40 shrink-0"
                />
                <div>
                  <p className="text-[11px] font-medium text-[#DFC28B]">
                    Phone & Computer App
                  </p>
                  <h3
                    id="install-app-title"
                    className="font-display text-2xl font-medium text-[#F7F2E7]"
                  >
                    Install The Lynelle App
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="text-[#94A2B8] hover:text-[#F7F2E7] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[#CBD3DF] leading-relaxed list-decimal list-inside">
                <li>
                  Open this site in <strong>Safari</strong> on your iPhone or iPad.
                </li>
                <li>
                  Tap the <strong className="inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 text-[#DFC28B]" aria-hidden="true" /></strong> button at the bottom or top bar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </li>
              </ol>
            ) : (
              <div className="space-y-3 text-sm text-[#CBD3DF] leading-relaxed">
                <p>
                  <strong className="text-[#DFC28B]">Android (Chrome):</strong> Tap the{' '}
                  <strong>⋮ menu</strong> in the top corner and choose{' '}
                  <strong>Add to Home screen</strong> or <strong>Install app</strong>.
                </p>
                <p>
                  <strong className="text-[#DFC28B]">iPhone / iPad (Safari):</strong> Tap{' '}
                  <strong>Share</strong> → <strong>Add to Home Screen</strong> →{' '}
                  <strong>Add</strong>.
                </p>
                <p>
                  <strong className="text-[#DFC28B]">Computer (Chrome / Edge):</strong> Click the{' '}
                  <strong>Install</strong> icon inside the right side of the address bar.
                </p>
              </div>
            )}

            <p className="text-xs text-[#94A2B8] border-t border-[#1D2B40] pt-3">
              Once installed, The Lynelle Collection opens full-screen from your home screen with its royal crest icon—no app store download required.
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-xs font-semibold bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
