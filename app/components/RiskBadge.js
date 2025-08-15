export function RiskBadge({ level, size = 'md' }) {
  const getRiskConfig = (level) => {
    switch (level) {
      case 'Low':
      case 'low':
        return {
          label: 'Low Risk',
          className: 'bg-retro-green',
          textClassName: 'text-retro-green'
        };
      case 'Medium':
      case 'medium':
        return {
          label: 'Medium Risk',
          className: 'bg-retro-yellow',
          textClassName: 'text-retro-yellow'
        };
      case 'High':
      case 'high':
        return {
          label: 'High Risk',
          className: 'bg-retro-red',
          textClassName: 'text-retro-red'
        };
      case 'Critical':
      case 'critical':
        return {
          label: 'Critical Risk',
          className: 'bg-retro-red animate-pulse',
          textClassName: 'text-retro-red animate-pulse'
        };
      default:
        return {
          label: 'Unknown',
          className: 'bg-retro-gray',
          textClassName: 'text-retro-gray'
        };
    }
  };

  const config = getRiskConfig(level);

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base tracking-widest',
  };

  return (
    <div className={`inline-flex items-center gap-2 ${sizeClasses[size]} bg-black border border-retro-green/30 text-retro-green font-bold uppercase`}>
      <span className={`w-2 h-2 ${config.className}`}></span>
      <span className={`${config.textClassName}`}>{config.label}</span>
    </div>
  );
}
