/**
 * SystemStats Component — Displays simulated system monitoring stats
 * Design: Neural Core — Holographic Sci-Fi HUD
 */

import { useState, useEffect } from 'react';
import { Cpu, HardDrive, Wifi, Activity } from 'lucide-react';

interface StatItem {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

export default function SystemStats() {
  const [stats, setStats] = useState<StatItem[]>([
    { icon: <Cpu className="w-3.5 h-3.5" />, label: 'CPU', value: '—', color: '#00E5FF' },
    { icon: <HardDrive className="w-3.5 h-3.5" />, label: 'MEM', value: '—', color: '#7C4DFF' },
    { icon: <Wifi className="w-3.5 h-3.5" />, label: 'NET', value: '—', color: '#00E5FF' },
    { icon: <Activity className="w-3.5 h-3.5" />, label: 'SYS', value: '—', color: '#FF6D00' },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats([
        { icon: <Cpu className="w-3.5 h-3.5" />, label: 'CPU', value: `${Math.floor(15 + Math.random() * 40)}%`, color: '#00E5FF' },
        { icon: <HardDrive className="w-3.5 h-3.5" />, label: 'MEM', value: `${Math.floor(40 + Math.random() * 30)}%`, color: '#7C4DFF' },
        { icon: <Wifi className="w-3.5 h-3.5" />, label: 'NET', value: `${Math.floor(50 + Math.random() * 500)} Mbps`, color: '#00E5FF' },
        { icon: <Activity className="w-3.5 h-3.5" />, label: 'SYS', value: `${Math.floor(98 + Math.random() * 2)}%`, color: '#FF6D00' },
      ]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-2">
      <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/70 font-mono mb-2">System Status</div>
      {stats.map((stat, i) => (
        <div key={stat.label} className="glass-panel rounded-md px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span style={{ color: stat.color }}>{stat.icon}</span>
            <span className="text-[11px] font-mono text-slate-400">{stat.label}</span>
          </div>
          <span className="text-[11px] font-mono font-semibold" style={{ color: stat.color }}>
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
