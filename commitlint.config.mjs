export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // The parts of the library. A scope is optional, for changes that touch none or all of them.
    'scope-enum': [2, 'always', ['tokens', 'theme', 'components', 'native', 'web', 'deps', 'release']],
  },
};
