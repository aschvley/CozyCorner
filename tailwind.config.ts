import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				// Cuartel General pastel palette
				hq: {
					lavender: 'hsl(var(--hq-lavender))',
					'lavender-strong': 'hsl(var(--hq-lavender-strong))',
					blush: 'hsl(var(--hq-blush))',
					'blush-strong': 'hsl(var(--hq-blush-strong))',
					sky: 'hsl(var(--hq-sky))',
					mint: 'hsl(var(--hq-mint))',
					ink: 'hsl(var(--hq-ink))',
					'sun': 'hsl(var(--hq-sun))'
				}
			},
			fontFamily: {
				display: ['Fredoka', 'ui-rounded', 'system-ui', 'sans-serif'],
				body: ['Quicksand', 'ui-sans-serif', 'system-ui', 'sans-serif']
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				'2xl': '1.25rem',
				'3xl': '1.75rem'
			},
			boxShadow: {
				'glass': '0 8px 32px -8px hsl(var(--hq-ink) / 0.18), 0 2px 8px -4px hsl(var(--hq-ink) / 0.1)',
				'glass-strong': '0 16px 40px -12px hsl(var(--hq-ink) / 0.24)',
				'glow': '0 0 24px hsl(var(--hq-lavender-strong) / 0.45)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0) translateX(0)' },
					'50%': { transform: 'translateY(-22px) translateX(10px)' }
				},
				'bounce-soft': {
					'0%, 100%': { transform: 'translateY(0) scale(1)' },
					'50%': { transform: 'translateY(-3px) scale(1.06)' }
				},
				'fade-in-up': {
					'0%': { opacity: '0', transform: 'translateY(12px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'pulse-soft': {
					'0%, 100%': { opacity: '1', transform: 'scale(1)' },
					'50%': { opacity: '0.55', transform: 'scale(0.82)' }
				},
				'spin-slow': {
					'0%': { transform: 'rotate(0deg)' },
					'100%': { transform: 'rotate(360deg)' }
				},
				'drift': {
					'0%, 100%': { transform: 'translateX(0)' },
					'50%': { transform: 'translateX(14px)' }
				},
				'zzz': {
					'0%': { opacity: '0', transform: 'translate(0, 0) scale(0.6)' },
					'30%': { opacity: '1' },
					'100%': { opacity: '0', transform: 'translate(14px, -26px) scale(1.1)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'float': 'float 9s ease-in-out infinite',
				'bounce-soft': 'bounce-soft 1.6s ease-in-out infinite',
				'fade-in-up': 'fade-in-up 0.5s ease-out both',
				'pulse-soft': 'pulse-soft 2.4s ease-in-out infinite',
				'spin-slow': 'spin-slow 18s linear infinite',
				'drift': 'drift 12s ease-in-out infinite',
				'zzz': 'zzz 3.2s ease-in-out infinite'
			}
		}
	},
	plugins: [tailwindcssAnimate],
} satisfies Config;
