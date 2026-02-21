const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Exclude datasets and ai_model directories from being watched
config.watchFolders = [path.resolve(__dirname)];
config.resolver.blockList = [
  /datasets\/.*/,
  /ai_model\/.*/,
  /\.git\/.*/,
  /node_modules\/.*\/node_modules\/.*/,
];

module.exports = config;
