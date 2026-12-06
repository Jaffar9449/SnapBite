import { useEffect, useState } from 'react';

export default function MacroBar({
  label,
  value,
  unit = 'g',
  max = 60,
  muted = false,
  delayMs = 0,
}) {
  const numeric = Number(value) || 0;
  const targetRatio = numeric === 0 ? 0 : Math.min(1, Math.max(0.04, numeric / max));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 30 + delayMs);
    return () => clearTimeout(timer);
  }, [delayMs, numeric]);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold text-slate-900 tabular-nums">
          {numeric}
          <span className="text-slate-400 font-normal ml-0.5">{unit}</span>
        </span>
      </div>
      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full w-full rounded-full origin-left transition-transform duration-500 ease-out will-change-transform ${
            muted ? 'bg-slate-400' : 'bg-accent'
          }`}
          style={{
            transform: `scaleX(${mounted ? targetRatio : 0})`,
          }}
        />
      </div>
    </div>
  );
}
