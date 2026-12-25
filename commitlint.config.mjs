export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Long lines in the body are fine: links and trailers don't wrap.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
    // The parts of the library. A scope is optional, for changes that touch none or all of them.
    'scope-enum': [2, 'always', ['tokens', 'theme', 'components', 'native', 'web', 'deps', 'release']],
  },
};
