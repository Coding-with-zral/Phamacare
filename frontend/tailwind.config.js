import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    path.join(__dirname, 'index.html'),
    path.join(__dirname, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
  theme: {
    extend: {
      colors: {
        // Jumia-inspired Kenyan pharmacy marketplace palette
        clove: '#F68B1E',       // primary Jumia orange
        clove2: '#2E7D32',      // verified pharmacy / OTC / success green
        sienna: '#D46A04',      // deep orange hover / alert accent
        parchment: '#F1F1F2',   // crisp marketplace neutral grey canvas
        ink: '#313133',         // charcoal primary text
        mist: '#E5E5E7',        // hairline divider & subtle surface
        'jumia-orange': '#F68B1E',
        'jumia-hover': '#E0760C',
        'jumia-soft': '#FEF3E9',
        'jumia-dark': '#323232',
        'jumia-darker': '#282828',
        'jumia-muted': '#75757A',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
