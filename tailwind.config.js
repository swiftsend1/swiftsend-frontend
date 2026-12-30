export default {
  darkMode: 'class', // Enables class-based dark mode
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      // Tailwind 3.3 has no spacing sizes for min-height; 3.4 adds them.
      fontFamily: { display: ['"Bricolage Grotesque Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      minHeight: { 9: '2.25rem', 10: '2.5rem', 11: '2.75rem', 12: '3rem', 14: '3.5rem' },
      colors: {
        // Stellar-inspired brand thematics
        stellar: {
          black: '#0F0F0F',
          offwhite: '#F8F7F3',
          gray: '#969696',
          yellow: '#E4B638',
          orange: '#C99316',
          teal: '#B88712',
        },
        // SwiftSend core, tuned to blend with Stellar contrast
        swift: {
          navy: '#171717',
          blue: '#A7790C',
          blueDark: '#8A650B',
          sky: '#F1CF72',
        },
      },
    },
  },
  plugins: [],
}
