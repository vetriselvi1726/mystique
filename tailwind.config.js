/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-green': '#1B2A1E',
        'emerald-green': '#064E3B',
        'deep-olive': '#364135',
        'accent-gold': '#C5A059',
        'champagne-gold': '#E6D5B8',
        'text-primary': '#1A1A1A',
        'text-secondary': '#4A4A4A',
        'bg-cream': '#eae0c9',
        'bg-white': '#FAF9F6',
        'border-color': '#DED6C8',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        alt: ['var(--font-alt)', 'sans-serif'],
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(135deg, rgba(245, 241, 232, 0.85) 0%, rgba(250, 249, 246, 0.9) 100%)',
      },
    },
  },
  corePlugins: {
    preflight: false,
  },
  plugins: [],
}
