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
                brand: {
                    50: '#f0fdf4',   // Green 50
                    100: '#dcfce7',  // Green 100
                    200: '#bbf7d0',  // Green 200
                    300: '#86efac',  // Green 300
                    400: '#4ade80',  // Green 400
                    500: '#22c55e',  // Green 500 (Primary)
                    600: '#16a34a',  // Green 600
                    700: '#15803d',  // Green 700
                    800: '#166534',  // Green 800
                    900: '#14532d',  // Green 900
                },
                surface: {
                    100: '#f4f4f5',  // Light Gray
                    200: '#e4e4e7',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                serif: ['Georgia', 'Cambria', 'serif'],
            },
            boxShadow: {
                'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
            }
        },
    },
    plugins: [],
}
