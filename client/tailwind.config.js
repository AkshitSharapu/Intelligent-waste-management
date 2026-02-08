/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#39FF14",
                "neon-green": "#39FF14",
                "deep-black": "#050505",
                "charcoal": "#0D0D0D",
                "dark-bg": "#050a06",
                "sage-dim": "#4a6352",
                "mint-green": "#E0FFF0",
            },
            fontFamily: {
                "display": ["Space Grotesk", "sans-serif"],
                "sans": ["Space Grotesk", "sans-serif"],
            },
            borderRadius: {
                "DEFAULT": "0.15rem",
                "lg": "0.4rem",
                "xl": "1rem",
                "full": "9999px"
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-15px)' },
                }
            }
        },
    },
    plugins: [],
}
