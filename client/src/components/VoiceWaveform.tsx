/**
 * VoiceWaveform Component — Animated audio waveform visualization
 * Design: Neural Core — Holographic Sci-Fi HUD
 */

import { useEffect, useRef, useState } from 'react';

interface VoiceWaveformProps {
  isActive: boolean;
  barCount?: number;
}

export default function VoiceWaveform({ isActive, barCount = 32 }: VoiceWaveformProps) {
  const [heights, setHeights] = useState<number[]>([]);

  useEffect(() => {
    if (!isActive) {
      setHeights(Array(barCount).fill(3));
      return;
    }

    const interval = setInterval(() => {
      setHeights(
        Array.from({ length: barCount }, () => {
          const base = Math.random() * 40;
          const wave = Math.sin(Date.now() * 0.008) * 15;
          return Math.max(3, base + wave);
        })
      );
    }, 80);

    return () => clearInterval(interval);
  }, [isActive, barCount]);

  return (
    <div className="flex items-center justify-center gap-[2px] h-[50px]">
      {heights.map((h, i) => (
        <div
          key={i}
          style={{
            width: '2.5px',
            height: `${h}px`,
            backgroundColor: isActive ? '#00E5FF' : 'rgba(0,229,255,0.15)',
            borderRadius: '1px',
            transition: isActive ? 'height 80ms ease-out, background-color 300ms' : 'height 500ms ease-out, background-color 500ms',
            boxShadow: isActive ? `0 0 6px rgba(0,229,255,${0.3 + (h / 80) * 0.4})` : 'none',
          }}
        />
      ))}
    </div>
  );
}
