/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"Press Start 2P"', 'monospace'],
      },
      colors: {
        'retro-background': '#1a1a1a',
        'retro-foreground': '#00ff00',
        'retro-primary': '#ffb800', // Amber
        'retro-secondary': '#00c2c7',
        'retro-border': '#333333',
        'retro-green': '#00ff00',
        'retro-yellow': '#ffff00',
        'retro-orange': '#ff8800',
        'retro-red': '#ff0000',
        security: {
          low: '#34c759',
          medium: '#ff9500',
          high: '#ff3b30',
          critical: '#bf2a23',
        },
      },
      borderRadius: {
        'xl': '1rem',
      },
      boxShadow: {
        'subtle': '0 4px 12px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
