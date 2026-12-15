// iOS privacy manifest for the app target (ios.privacyManifests). Required-reason APIs used by
// the app's own code and by SDKs without their own manifest. Checked against each package's
// PrivacyInfo.xcprivacy, see docs/DECISIONS.md ("Privacy manifest"). Plain data, no imports.
export const privacyManifests = {
  NSPrivacyTracking: false,
  NSPrivacyTrackingDomains: [] as string[],
  NSPrivacyCollectedDataTypes: [],
  NSPrivacyAccessedAPITypes: [
    // React Native and MMKV read NSUserDefaults; app-only access.
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
    // expo-file-system, expo-sqlite and React Native read file timestamps of app container files.
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['C617.1', '0A2A.1', '3B52.1'] },
    // React Native and Sentry measure elapsed time with system boot time.
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
    // expo-file-system and Sentry read available disk space.
    { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['E174.1', '85F4.1'] },
  ],
};
