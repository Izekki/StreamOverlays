/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rolero: {
          bg: '#F7F3FA',          // Color base/fondo suave pastel (#F7F3FA)
          purple: '#A78BFA',      // Main Purple (#A78BFA)
          secondary: '#C4B5FD',   // Secondary Lavender (#C4B5FD)
          deep: '#6D5AA8',        // Deep Purple (#6D5AA8)
          pink: '#F286D2',        // Pink Accent (#F286D2)
          cream: '#F4D9B8',       // Warm Cream (#F4D9B8)
          cyan: '#8BDFF2',        // Cyan Accent (#8BDFF2)
          orange: '#F5A66B',      // Orange Accent (#F5A66B)
        }
      },
      fontFamily: {
        kosugi: ['"Kosugi Maru"', 'sans-serif'],
        serifJp: ['"Noto Serif JP"', 'serif'],
        cinzel: ['"Cinzel"', '"Noto Serif JP"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'rolero-soft': '0 8px 30px rgba(167, 139, 250, 0.18)',
        'rolero-card': '0 10px 25px -5px rgba(109, 90, 168, 0.12), 0 8px 10px -6px rgba(109, 90, 168, 0.06)',
        'rolero-glow': '0 0 25px rgba(242, 134, 210, 0.35)',
        'rolero-subtle': '0 4px 15px rgba(167, 139, 250, 0.1)',
        'rolero-inset': 'inset 0 2px 4px 0 rgba(109, 90, 168, 0.06)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 4s ease-in-out infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'sparkle': 'sparkle 2.5s ease-in-out infinite',
        'bounce-gentle': 'bounceGentle 2s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.85)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        }
      }
    },
  },
  plugins: [],
}
