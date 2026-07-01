/**
 * ArcReactor Component — Animated concentric rings simulating Iron Man's arc reactor
 * Design: Neural Core — Holographic Sci-Fi HUD
 * Colors: Electric Cyan (#00E5FF), Deep Purple, Amber accents
 */

import { useEffect, useRef, useState } from 'react';

interface ArcReactorProps {
  size?: number;
  isActive?: boolean;
  isListening?: boolean;
  isThinking?: boolean;
}

export default function ArcReactor({
  size = 280,
  isActive = false,
  isListening = false,
  isThinking = false,
}: ArcReactorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const [pulse, setPulse] = useState(1);

  // Continuous rotation animation
  useEffect(() => {
    const interval = setInterval(() => {
      setRotation((prev) => (prev + 0.3) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  // Pulse animation for thinking state
  useEffect(() => {
    if (isThinking) {
      const interval = setInterval(() => {
        setPulse((prev) => {
          const next = prev + 0.04;
          return next > 1.4 ? 0.9 : next;
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
      setPulse(1);
    }
  }, [isThinking]);

  const center = size / 2;
  const coreSize = 18;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle, rgba(0,229,255,${isThinking ? 0.15 : 0.08}) 0%, transparent 70%)`,
          transform: `scale(${pulse})`,
          transition: 'transform 0.1s',
        }}
      />

      {/* Canvas for ring animation */}
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="absolute inset-0"
      />

      {/* SVG overlay for crisp rings */}
      <svg width={size} height={size} className="absolute inset-0">
        {/* Outer ring - slow rotation */}
        <circle
          cx={center}
          cy={center}
          r={center - 12}
          fill="none"
          stroke="rgba(0,229,255,0.12)"
          strokeWidth="1"
        />

        {/* Outer rotating segments */}
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = ((rotation * 0.5) + i * 45) * (Math.PI / 180);
          const r = center - 22;
          const x1 = center + Math.cos(angle) * (r - 8);
          const y1 = center + Math.sin(angle) * (r - 8);
          const x2 = center + Math.cos(angle) * (r + 2);
          const y2 = center + Math.sin(angle) * (r + 2);
          return (
            <line
              key={`outer-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={`rgba(0,229,255,${0.3 + Math.sin(angle * 2) * 0.15})`}
              strokeWidth="1.5"
            />
          );
        })}

        {/* Middle ring */}
        <circle
          cx={center}
          cy={center}
          r={center - 35}
          fill="none"
          stroke="rgba(0,229,255,0.18)"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: `${center}px ${center}px`,
          }}
        />

        {/* Inner rotating arc - clockwise */}
        <circle
          cx={center}
          cy={center}
          r={center - 50}
          fill="none"
          stroke="rgba(0,229,255,0.3)"
          strokeWidth="2"
          strokeDasharray="40 20"
          style={{
            transform: `rotate(${-rotation * 1.5}deg)`,
            transformOrigin: `${center}px ${center}px`,
          }}
        />

        {/* Inner counter-rotating arc */}
        <circle
          cx={center}
          cy={center}
          r={center - 62}
          fill="none"
          stroke="rgba(124,77,255,0.25)"
          strokeWidth="1.5"
          strokeDasharray="25 15"
          style={{
            transform: `rotate(${rotation * 2}deg)`,
            transformOrigin: `${center}px ${center}px`,
          }}
        />

        {/* Innermost ring */}
        <circle
          cx={center}
          cy={center}
          r={center - 72}
          fill="none"
          stroke="rgba(0,229,255,0.1)"
          strokeWidth="1"
        />

        {/* Corner brackets */}
        {(() => {
          const r2 = center - 15;
          const bracketLen = 18;
          const brackets = [0, 90, 180, 270];
          return brackets.map((deg) => {
            const rad = (deg + rotation * 0.3) * (Math.PI / 180);
            const x = center + Math.cos(rad) * r2;
            const y = center + Math.sin(rad) * r2;
            const dx = Math.cos(rad + Math.PI / 2) * bracketLen;
            const dy = Math.sin(rad + Math.PI / 2) * bracketLen;
            const dx2 = Math.cos(rad) * 12;
            const dy2 = Math.sin(rad) * 12;
            return (
              <g key={`bracket-${deg}`}>
                <line
                  x1={x - dx}
                  y1={y - dy}
                  x2={x + dx}
                  y2={y + dy}
                  stroke="rgba(0,229,255,0.4)"
                  strokeWidth="1.5"
                />
                <line
                  x1={x - dx2}
                  y1={y - dy2}
                  x2={x + dx2}
                  y2={y + dy2}
                  stroke="rgba(0,229,255,0.2)"
                  strokeWidth="1"
                />
              </g>
            );
          });
        })()}

        {/* Core glow */}
        <circle
          cx={center}
          cy={center}
          r={coreSize + 4}
          fill={`rgba(0,229,255,${isThinking ? 0.3 : 0.15})`}
          style={{
            transform: `scale(${pulse})`,
            transformOrigin: `${center}px ${center}px`,
            transition: 'transform 0.1s',
          }}
        />

        {/* Center dot */}
        <circle
          cx={center}
          cy={center}
          r={coreSize}
          fill={`rgba(0,229,255,${isActive ? 0.8 : 0.4})`}
          style={{
            transform: `scale(${pulse * 0.85})`,
            transformOrigin: `${center}px ${center}px`,
            transition: 'transform 0.1s',
          }}
        />

        {/* Listening indicator */}
        {isListening && (
          <circle
            cx={center}
            cy={center}
            r={coreSize + 12}
            fill="none"
            stroke="rgba(0,229,255,0.6)"
            strokeWidth="2"
            strokeDasharray="3 6"
            style={{
              animation: 'pulse-ring 1.5s ease-in-out infinite',
            }}
          />
        )}
      </svg>

      {/* Status label */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-6 text-center">
        <div
          className="text-[10px] uppercase tracking-[0.25em] font-mono"
          style={{ color: isThinking ? '#FF6D00' : isActive ? '#00E5FF' : 'rgba(0,229,255,0.4)' }}
        >
          {isThinking ? 'Processing...' : isListening ? 'Listening...' : isActive ? 'Online' : 'Standby'}
        </div>
      </div>
    </div>
  );
}
