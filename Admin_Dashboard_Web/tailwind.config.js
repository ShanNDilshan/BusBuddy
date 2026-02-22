import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#eef7f5',
                    100: '#d5ede8',
                    200: '#aedbd3',
                    300: '#7ec4b8',
                    400: '#4D9B8A',
                    500: '#3D7A6E',
                    600: '#316258',
                    700: '#294f48',
                    800: '#23403b',
                    900: '#1e3532',
                },
                accent: {
                    50: '#fdf9e8',
                    100: '#faf0c3',
                    200: '#f5e08a',
                    300: '#E8B931',
                    400: '#d4a41c',
                    500: '#b8870f',
                    600: '#96690b',
                    700: '#784e0d',
                    800: '#643f13',
                    900: '#553415',
                },
                surface: {
                    light: '#FFFFFF',
                    dark: '#1E293B',
                },
                background: {
                    light: '#F5F7FA',
                    dark: '#0F172A',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
            borderRadius: {
                xl: '0.75rem',
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
            boxShadow: {
                soft: '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
                card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
                elevated: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'slide-in': 'slideIn 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideIn: {
                    '0%': { opacity: '0', transform: 'translateX(-10px)' },
                    '100%': { opacity: '1', transform: 'translateX(0)' },
                },
            },
        },
    },
    plugins: [
        forms,
    ],
};
