const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * Supports .tflite assets and Realm DB binaries.
 */
const config = {
  resolver: {
    assetExts: ['tflite', 'bin', 'txt', 'jpg', 'png', 'json', 'ttf', 'otf'],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
