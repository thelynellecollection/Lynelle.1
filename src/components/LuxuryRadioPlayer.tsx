import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music2,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  LUXURY_RADIO_CHANNELS,
  luxuryRadioEngine,
} from '../utils/luxuryRadioEngine';

export function LuxuryRadioPlayer() {
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [channelIdx, setChannelIdx] = useState(0);
  const [volume, setVolume] = useState(0.38);
  const [muted, setMuted] = useState(false);

  const currentChannel = LUXURY_RADIO_CHANNELS[channelIdx];

  useEffect(() => {
    return () => {
      luxuryRadioEngine.stop();
    };
  }, []);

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
    <aside
      aria-label="S.S. Whitmins Free Luxury Salon Radio"
      className="fixed bottom-5 left-5 z-40 max-w-[320px] sm:max-w-[350px]"
    >
      {expanded && (
        <div className="mb-2 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/55 rounded-sm p-4 shadow-xl space-y-3.5">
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
              onClick={() => setExpanded(false)}
              aria-label="Collapse radio panel"
              className="p-1 text-[#CBD3DF] hover:text-[#DFC28B] cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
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
                  <span className="text-[10px] text-[#DFC28B] font-mono shrink-0">ON AIR</span>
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
                className="w-9 h-8 inline-flex items-center justify-center bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] cursor-pointer"
              >
                {playing ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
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

            <div className="flex items-center gap-2 flex-1 max-w-[140px]">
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
        </div>
      )}

      {/* Compact Always-Accessible Salon Radio Bar */}
      <div className="inline-flex items-center gap-2 bg-[#080E17] text-[#F7F2E7] border border-[#C9A96E]/60 rounded-sm px-3 py-2 shadow-lg">
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={playing ? 'Pause Luxury Salon Radio' : 'Play Luxury Salon Radio'}
          className="w-7 h-7 inline-flex items-center justify-center bg-[#C9A96E] text-[#080E17] rounded-sm hover:bg-[#D9BC84] transition-colors cursor-pointer shrink-0"
        >
          {playing ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 text-left cursor-pointer min-w-0 pr-1"
        >
          <Music2 className="w-3.5 h-3.5 text-[#DFC28B] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#F7F2E7] leading-tight truncate max-w-[140px] sm:max-w-[175px]">
              {playing ? currentChannel.name : 'Luxury Salon Radio'}
            </p>
            <p className="text-[10px] text-[#DFC28B] leading-tight">
              {playing ? 'Playing · Free Channel' : 'Listen while you browse'}
            </p>
          </div>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#CBD3DF] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-[#CBD3DF] shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
}
