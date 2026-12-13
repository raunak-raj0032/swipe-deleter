const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Native build output has nothing to bundle. Skipping it also avoids a crash under
// Termux/PRoot, where hard-linked build files look like broken symlinks to Metro.
config.resolver.blockList = [
  ...[config.resolver.blockList ?? []].flat(),
  /[/\\]android[/\\](app[/\\])?(build|\.cxx)[/\\].*/,
];

module.exports = config;
