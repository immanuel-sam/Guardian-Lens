'use client'

export function Tabs({ tabs = [], active, onChange }) {
  return (
    <div className="flex items-center border-2 border-retro-border bg-black">
      {tabs.map((tab, index) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-6 py-2 text-sm font-bold uppercase tracking-wider transition-colors duration-200 focus:outline-none ${ 
            active === tab.key 
              ? 'bg-retro-primary text-black'
              : 'text-retro-primary/70 hover:bg-retro-border'
          } ${index > 0 ? 'border-l-2 border-retro-border' : ''}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
