import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        hero: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        scada: {
          bg: 'rgb(var(--scada-bg) / <alpha-value>)',
          secondary: 'rgb(var(--scada-secondary) / <alpha-value>)',
          sidebar: 'rgb(var(--sidebar-bg) / <alpha-value>)',
          panel: 'rgb(var(--scada-panel) / <alpha-value>)',
          'panel-elevated': 'rgb(var(--scada-panel-elevated) / <alpha-value>)',
          border: 'rgb(var(--scada-border) / <alpha-value>)',
          primary: 'rgb(var(--scada-primary) / <alpha-value>)',
          bright: 'rgb(var(--brand-bright) / <alpha-value>)',
          'brand-dark': 'rgb(var(--brand-primary) / <alpha-value>)',
          'brand-forest': 'rgb(var(--brand-secondary) / <alpha-value>)',
          success: 'rgb(var(--scada-success) / <alpha-value>)',
          warning: 'rgb(var(--scada-warning) / <alpha-value>)',
          danger: 'rgb(var(--scada-danger) / <alpha-value>)',
          text: 'rgb(var(--scada-text) / <alpha-value>)',
          muted: 'rgb(var(--scada-muted) / <alpha-value>)',
          subtle: 'rgb(var(--scada-subtle) / <alpha-value>)',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      boxShadow: {
        'emerald-glow': '0 0 18px rgba(16, 185, 129, 0.28)',
        'emerald-glow-sm': '0 0 10px rgba(16, 185, 129, 0.34)',
        'card-depth':
          '0 10px 28px -12px rgba(2, 10, 7, 0.72), inset 0 1px 0 rgba(52, 211, 153, 0.09)',
        'card-depth-hover':
          '0 16px 34px -12px rgba(2, 10, 7, 0.82), 0 0 0 1px rgba(16, 185, 129, 0.24), inset 0 1px 0 rgba(52, 211, 153, 0.16)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
