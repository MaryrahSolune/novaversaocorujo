
import type { Config } from "tailwindcss";
import defaultTheme from 'tailwindcss/defaultTheme';

export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
      boxShadow: {
        'inner-strong': 'inset 2px 2px 5px 0px rgba(0,0,0,0.5)',
        'yellow-400/30': '0 0 25px 5px rgba(250, 204, 21, 0.3)',
        'pink-400/30': '0 0 25px 5px rgba(244, 114, 182, 0.3)',
        'blue-400/30': '0 0 25px 5px rgba(96, 165, 250, 0.3)',
        'red-400/30': '0 0 25px 5px rgba(248, 113, 113, 0.3)',
        'green-400/30': '0 0 25px 5px rgba(74, 222, 128, 0.3)',
        'amber-700/30': '0 0 25px 5px rgba(180, 83, 9, 0.3)',
        'cyan-400/30': '0 0 25px 5px rgba(34, 211, 238, 0.3)',
        'orange-400/30': '0 0 25px 5px rgba(251, 146, 60, 0.3)',
        'purple-400/30': '0 0 25px 5px rgba(192, 132, 252, 0.3)',
        'mystic-glow': '0 0 15px 3px hsl(var(--primary) / 0.4), 0 0 25px 8px hsl(var(--accent) / 0.2)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', ...defaultTheme.fontFamily.sans],
        serif: ['Georgia', 'Times New Roman', 'serif'], // Explicit system serifs
        celtic: ['var(--font-celtic)', ...defaultTheme.fontFamily.serif],
        signature: ['var(--font-signature)', ...defaultTheme.fontFamily.serif],
      },
  		backgroundImage: {
        'shiva-hero-bg': "url('/img/shiva.jpg')",
        'sacred-geometry-pattern': "url('/img/sacred_geometry_pattern.png')",
        'mesa-real-bg': "url('/img/toalha-mesa-real.jpeg')",
      },
      colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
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
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-out': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        'slide-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'subtle-pulse': {
          '0%, 100%': { opacity: '0.7', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        'pulse_slow': { 
          '0%, 100%': { opacity: '0.1', transform: 'scale(1)' },
          '50%': { opacity: '0.25', transform: 'scale(1.05)' },
        },
        'animate-background-pan': {
          '0%': { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '100% 100%' },
        },
        'subtle-glow': {
          '0%, 100%': { opacity: '0.8', filter: 'drop-shadow(0 0 5px currentColor)' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 12px currentColor)' },
        },
        'neon-glow': {
          '0%, 100%': {
            textShadow: '0 0 5px currentColor, 0 0 10px currentColor, 0 0 20px hsl(var(--accent) / 0.5), 0 0 30px hsl(var(--accent) / 0.5), 0 0 40px hsl(var(--accent) / 0.2)'
          },
          '50%': {
            textShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 40px hsl(var(--accent) / 0.7), 0 0 60px hsl(var(--accent) / 0.7), 0 0 80px hsl(var(--accent) / 0.2)'
          },
        },
        'pearl-glow': {
          '0%, 100%': {
            boxShadow: '0 0 8px 2px rgba(255,255,255,0.4), inset 0 0 5px 1px rgba(255,255,255,0.6)',
          },
          '50%': {
             boxShadow: '0 0 16px 4px rgba(255,255,255,0.5), inset 0 0 8px 2px rgba(255,255,255,0.8)',
          },
        },
        'subtle-shine': {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        'button-shine': {
          '0%': { transform: 'translateX(-100%) skewX(-30deg)' },
          '100%': { transform: 'translateX(200%) skewX(-30deg)' },
        },
        'float-up-and-fade': {
          '0%': { opacity: '1', transform: 'translateY(0px) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(-40px) scale(0.8)' },
        },
        'icon-color-flow': {
          '0%, 100%': { color: 'hsl(var(--primary))' },
          '33%': { color: 'hsl(var(--accent))' },
          '66%': { color: 'hsl(var(--secondary))' },
        },
        'text-gradient-flow': {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        'float-quad': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '25%': { transform: 'translate(-5px, -5px)' },
          '50%': { transform: 'translate(5px, -5px)' },
          '75%': { transform: 'translate(-5px, 5px)' },
        },
        'fall-and-fade': {
          '0%': {
            opacity: '0',
            transform: 'translateY(-20px) rotate(0deg) scale(0.8)',
          },
          '20%': {
            opacity: '0.8',
          },
          '80%': {
            opacity: '0.8',
          },
          '100%': {
            opacity: '0',
            transform: 'translateY(20px) rotate(70deg) scale(1)',
          },
        },
        'gentle-rotate': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'fall-and-fade-petal': {
          '0%': {
            opacity: '0',
            transform: 'translateY(-20px) rotate(0deg)',
          },
          '10%': {
            opacity: '1',
          },
          '90%': {
            opacity: '1',
          },
          '100%': {
            opacity: '0',
            transform: 'translateY(120vh) rotate(360deg)',
          },
        },
        'fall-and-fade-gift': {
          '0%': {
            opacity: '0',
            transform: 'translateY(-50px) rotate(0deg)',
          },
          '10%': {
            opacity: '1',
          },
          '90%': {
            opacity: '1',
          },
          '100%': {
            opacity: '0',
            transform: 'translateY(80vh) rotate(720deg)',
          },
        },
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
        'fade-out': 'fade-out 0.5s ease-in',
        'slide-in-up': 'slide-in-up 0.5s ease-out',
        'subtle-pulse': 'subtle-pulse 2s ease-in-out infinite',
        'pulse_slow': 'pulse_slow 6s infinite ease-in-out',
        'background-pan': 'animate-background-pan 15s linear infinite alternate',
        'subtle-glow': 'subtle-glow 3.5s ease-in-out infinite',
        'subtle-shine': 'subtle-shine 3s linear infinite',
        'button-shine': 'button-shine 1.5s infinite linear',
        'float-up': 'float-up-and-fade 1.5s ease-out forwards',
        'icon-flow': 'icon-color-flow 4s linear infinite',
        'text-gradient-flow': 'text-gradient-flow 4s ease infinite',
        'float-quad': 'float-quad 30s linear infinite alternate',
        'fall-and-fade': 'fall-and-fade linear infinite',
        'gentle-rotate': 'gentle-rotate 5s ease-out',
        'fall-and-fade-petal': 'fall-and-fade-petal linear infinite',
        'fall-and-fade-gift': 'fall-and-fade-gift linear infinite',
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

