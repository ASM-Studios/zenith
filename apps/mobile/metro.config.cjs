const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');
const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];
config.resolver.disableHierarchicalLookup = true;
config.resolver.unstable_enablePackageExports = true;
config.resolver.unstable_conditionNames = ['@zenith/source', 'react-native', 'require', 'default'];

if (process.env.ZENITH_SCREENSHOTS === '1') {
  config.resolver.resolveRequest = (context, moduleName, platform) =>
    context.resolveRequest(
      context,
      moduleName === './App.tsx' ? './src/screenshots/ScreenshotApp.tsx' : moduleName,
      platform,
    );
}

module.exports = config;
