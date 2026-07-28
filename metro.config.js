/**
 * Metro configuration for React Native
 * https://github.com/facebook/react-native
 *
 * @format
 */

const exclusionList = require('metro-config/src/defaults/exclusionList');

module.exports = {
  resolver: {
    // ponytail: exclude tool worktrees/docs so their package.json doesn't
    // collide with the root haste module name. Drop if .claude moves outside repo.
    blockList: exclusionList([/\.claude\/.*/, /docs\/.*/]),
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};
