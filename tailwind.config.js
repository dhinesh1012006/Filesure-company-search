export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      keyframes: { drop: { from: { opacity: 0, transform: 'translateY(-6px)' } } },
      animation: { drop: 'drop .15s ease-out' }
    }
  }
};
