'use client'

export function RiskGauge({ score = 0 }) {
  const clamped = Math.max(0, Math.min(100, score));
  const percent = clamped / 100;
  const circumference = 2 * Math.PI * 54; // 54 is the radius
  const dash = circumference * (1 - percent); // Stroke moves backwards

  let colorClass = 'text-retro-green';
  if (clamped >= 75) colorClass = 'text-retro-red';
  else if (clamped >= 40) colorClass = 'text-retro-yellow';

  let colorHex = '#00ff00'; // low
  if (clamped >= 75) colorHex = '#ff0000'; // high
  else if (clamped >= 40) colorHex = '#ffff00'; // medium

  return (
    <div className="flex flex-col items-center justify-center space-y-2 p-4 card h-full">
      <div className="relative w-32 h-32" aria-label={`Risk score ${clamped} out of 100`}>
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {/* Background track */}
          <circle cx="60" cy="60" r="54" stroke="rgba(0, 255, 0, 0.1)" strokeWidth="8" fill="none" />
          {/* Foreground progress */}
          <circle
            cx="60"
            cy="60"
            r="54"
            stroke={colorHex}
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dash}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            style={{ transition: 'stroke-dashoffset 600ms ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-bold ${colorClass}`}>{clamped}</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-bold tracking-widest text-retro-green">Risk Score</p>
        <p className="text-xs text-retro-green/80">Out of 100</p>
      </div>
    </div>
  );
}


