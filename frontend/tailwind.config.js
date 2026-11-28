/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        twisty: {
          canvas: '#EBEFF3',
          canvasAlt: '#F3F6F9',
          card: '#FFFFFF',
          ink: '#161B26',
          inkMuted: '#5F6878',
          inkSubtle: '#8C95A4',
          coral: '#E85426',
          coralHover: '#D4461B',
          coralLight: '#FFF0EB',
          blue: '#5588C9',
          blueLight: '#EEF4FC',
          border: '#DFE4EA',
          borderSubtle: '#EDF1F5',
          pill: '#E3E7ED',
          pillDark: '#161B26',
        },
        obsidian: {
          950: '#06090F',
          900: '#080C14',
          850: '#0B101B',
          800: '#0F172A',
          700: '#1E293B',
          600: '#334155',
          500: '#475569',
        },
        risa: {
          emerald: '#10B981',
          emeraldLight: '#34D399',
          cyan: '#06B6D4',
          cyanLight: '#22D3EE',
          indigo: '#6366F1',
          indigoLight: '#818CF8',
          amber: '#F59E0B',
          rose: '#F43F5E',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'twisty-card': '0 10px 30px -5px rgba(22, 27, 38, 0.05), 0 2px 6px -2px rgba(22, 27, 38, 0.03)',
        'twisty-elevated': '0 20px 40px -10px rgba(22, 27, 38, 0.08)',
        'twisty-inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.04)',
        'glow-emerald': '0 0 20px -5px rgba(16, 185, 129, 0.25)',
        'glow-cyan': '0 0 20px -5px rgba(6, 182, 212, 0.25)',
        'glow-indigo': '0 0 20px -5px rgba(99, 102, 241, 0.25)',
      }
    },
  },
  plugins: [],
}
