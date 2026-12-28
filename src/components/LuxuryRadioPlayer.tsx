import { useEffect, useRef, useState } from 'react';
import {
  Music2,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  LUXURY_RADIO_CHANNELS,
  luxuryRadioEngine,
} from '../utils/luxuryRadioEngine';

export function LuxuryRadioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [channelIdx, setChannelIdx] = useState(0);
  const [volume, setVolume] = useState(0.38);
  const [muted, setMuted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentChannel = LUXURY_RADIO_CHANNELS[channelIdx];

  useEffect(() => {
    return () => {
      luxuryRadioEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const togglePlay = async () => {
    if (playing) {
      luxuryRadioEngine.stop();
      setPlaying(false);
    } else {
      await luxuryRadioEngine.play(currentChannel);
      luxuryRadioEngine.setVolume(muted ? 0 : volume);
      setPlaying(true);
    }
  };

  const selectChannel = (nextIdx: number) => {
    const safeIdx =
      ((nextIdx % LUXURY_RADIO_CHANNELS.length) + LUXURY_RADIO_CHANNELS.length) %
      LUXURY_RADIO_CHANNELS.length;
    setChannelIdx(safeIdx);
    const nextChannel = LUXURY_RADIO_CHANNELS[safeIdx];
    luxuryRadioEngine.setChannel(nextChannel);
    if (!playing) {
      void luxuryRadioEngine.play(nextChannel).then(() => {
        luxuryRadioEngine.setVolume(muted ? 0 : volume);
        setPlaying(true);
      });
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    setMuted(nextVol === 0);
    luxuryRadioEngine.setVolume(nextVol);
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    luxuryRadioEngine.setVolume(nextMuted ? 0 : volume);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open Luxury Salon Radio music player"
        className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          playing || open
            ? 'bg-[#10233F] border-[#C9A96E] text-[#DFC28B]'
            : 'bg-[#0E1828] border-[#2A3B54] text-[#CBD3DF] hover:border-[#C9A96E]/60 hover:text-[#F7F2E7]'
        }`}
      >
        <Music2
          className={`w-3.5 h-3.5 shrink-0 ${
            playing ? 'text-[#DFC28B]' : 'text-[#C9A96E]'
          }`}
          aria-hidden="true"
        />
        <span>Music</span>
        {playing && (
          <span
            aria-label="Music playing"
            className="w-1.5 h-1.5 rounded-full bg-[#DFC28B] animate-pulse"
          />
        )}
      </button>

      {open && (
        <aside
          aria-label="S.S. Whitmins Free Luxury Salon Radio"
          className="fixed sm:absolute right-4 sm:right-0 top-[4.25rem] sm:top-full sm:mt-2.5 w-[calc(100vw-2rem)] sm:w-[340px] max-w-[350px] z-50 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/60 rounded-sm p-4 shadow-2xl space-y-3.5"
        >
          <div className="flex items-start justify-between gap-2 border-b border-[#C9A96E]/25 pb-2.5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#DFC28B] flex items-center gap-1.5">
                <Radio className="w-3 h-3" aria-hidden="true" />
                S.S. Whitmins Salon Radio · Free
              </p>
              <p className="font-display text-base text-[#F7F2E7] mt-0.5">
                {currentChannel.name}
              </p>
              <p className="text-[11px] text-[#B7C2D1]">{currentChannel.mood}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close music player"
              className="p-1 text-[#CBD3DF] hover:text-[#DFC28B] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Channel Selector */}
          <div className="space-y-1.5">
            {LUXURY_RADIO_CHANNELS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => selectChannel(idx)}
                className={`w-full text-left px-2.5 py-2 rounded-sm border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  idx === channelIdx
                    ? 'bg-[#10233F] border-[#C9A96E]/60 text-[#F7F2E7]'
                    : 'bg-[#0E1828] border-[#1F314D] text-[#B7C2D1] hover:border-[#C9A96E]/35 hover:text-[#F7F2E7]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{ch.name}</p>
                  <p className="text-[10px] text-[#8E9BB0] truncate">{ch.mood}</p>
                </div>
                {idx === channelIdx && playing && (
                  <span className="text-[10px] text-[#DFC28B] font-mono shrink-0">
                    ON AIR
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Volume & Transport Controls */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => selectChannel(channelIdx - 1)}
                aria-label="Previous radio channel"
                className="w-8 h-8 inline-flex items-center justify-center border border-[#2A3B54] rounded-sm text-[#CBD3DF] hover:text-[#DFC28B] cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void togglePlay()}
                aria-label={playing ? 'Pause Salon Radio' : 'Play Salon Radio'}
                className="px-3 h-8 inline-flex items-center justify-center gap-1.5 bg-[#C9A96E] text-[#080E17] text-xs font-semibold rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                {playing ? (
                  <>
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => selectChannel(channelIdx + 1)}
                aria-label="Next radio channel"
                className="w-8 h-8 inline-flex items-center justify-center border border-[#2A3B54] rounded-sm text-[#CBD3DF] hover:text-[#DFC28B] cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-[120px]">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute radio' : 'Mute radio'}
                className="text-[#CBD3DF] hover:text-[#DFC28B] cursor-pointer"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                aria-label="Salon Radio volume"
                min={0}
                max={0.85}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-[#C9A96E] cursor-pointer"
              />
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
