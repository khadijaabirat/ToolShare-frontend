// Jest ne connaît pas le JSX ni le JavaScript moderne par défaut.
// Babel traduit nos fichiers pour qu'ils puissent être testés sous Node.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
