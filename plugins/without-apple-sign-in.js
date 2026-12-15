// expo-apple-authentication is installed for the optional auth module, and Expo applies its
// plugin whenever the package is installed, which adds the Sign in with Apple entitlement even
// with `auth` off. app.config.ts adds this plugin only while features.auth is false.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = (config) =>
  withEntitlementsPlist(config, (mod) => {
    delete mod.modResults['com.apple.developer.applesignin'];
    return mod;
  });
