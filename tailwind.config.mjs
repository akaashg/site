/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,md,mdx,js,jsx,ts,tsx}'],
  theme: {
    extend: {
      /* The palette lives in src/styles/global.css as custom properties. */
      colors: {
        ground: 'var(--ground)',
        panel: 'var(--panel)',
        ink: 'var(--ink)',
        soft: 'var(--soft)',
        line: 'var(--line)',
        accent: 'var(--accent)',
      },
    },
  },
  plugins: [],
};
