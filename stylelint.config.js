// Only `declaration-no-important` is enabled: new CSS must win by specificity or
// @layer order, not `!important`. Keep one only to override third-party CSS, with a
// `stylelint-disable-next-line declaration-no-important -- <reason>` comment.
export default {
  rules: {
    'declaration-no-important': true,
  },
  overrides: [{ files: ['**/*.scss'], customSyntax: 'postcss-scss' }],
};
