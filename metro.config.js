const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Metro's web resolver uses the "import" condition which resolves Zustand (and others)
// to their ESM .mjs files. Those files use `import.meta.env.MODE`, which throws
// "Cannot use 'import.meta' outside a module" in Chrome (bundle loads as plain <script>).
// Forcing "react-native" and "default" conditions picks the CJS files instead.
config.resolver.unstable_conditionNames = ['react-native', 'require', 'default'];

module.exports = config;
