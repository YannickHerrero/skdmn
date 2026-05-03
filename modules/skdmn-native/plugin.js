const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

const REQUIRED_PERMISSIONS = [
  'android.permission.QUERY_ALL_PACKAGES',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
  'android.permission.POST_NOTIFICATIONS',
];

const withSkdmnPermissions = (config) =>
  AndroidConfig.Permissions.withPermissions(config, REQUIRED_PERMISSIONS);

/** Backstop visibility for systems where QUERY_ALL_PACKAGES is unavailable. */
const withSkdmnQueries = (config) =>
  withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest.queries = manifest.queries || [];
    const exists = manifest.queries.some((q) =>
      q.intent?.some((i) =>
        i.action?.some((a) => a.$['android:name'] === 'android.intent.action.MAIN'),
      ),
    );
    if (!exists) {
      manifest.queries.push({
        intent: [
          {
            action: [{ $: { 'android:name': 'android.intent.action.MAIN' } }],
            category: [{ $: { 'android:name': 'android.intent.category.LAUNCHER' } }],
          },
        ],
      });
    }
    return cfg;
  });

const withSkdmn = (config) => {
  config = withSkdmnPermissions(config);
  config = withSkdmnQueries(config);
  return config;
};

module.exports = withSkdmn;
