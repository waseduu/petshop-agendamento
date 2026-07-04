const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 10000,
    pool: 'forks',
    hookTimeout: 15000,
  },
});
