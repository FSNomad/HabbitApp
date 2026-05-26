module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Replace import.meta with a plain object so Zustand devtools work in Chrome
      // (Metro serves bundles as plain <script>, not <script type="module">, so
      // import.meta throws "Cannot use 'import.meta' outside a module" at runtime)
      function importMetaPlugin({ types: t }) {
        return {
          visitor: {
            MetaProperty(path) {
              if (
                path.node.meta.name === 'import' &&
                path.node.property.name === 'meta'
              ) {
                path.replaceWith(
                  t.objectExpression([
                    t.objectProperty(
                      t.identifier('env'),
                      t.objectExpression([
                        t.objectProperty(
                          t.identifier('MODE'),
                          t.stringLiteral('development')
                        ),
                      ])
                    ),
                  ])
                );
              }
            },
          },
        };
      },
      'react-native-reanimated/plugin',
    ],
  };
};
