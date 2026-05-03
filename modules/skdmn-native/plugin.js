const fs = require('fs');
const path = require('path');
const {
  AndroidConfig,
  withAndroidManifest,
  withDangerousMod,
  withStringsXml,
} = require('expo/config-plugins');

const ACCESSIBILITY_SERVICE_CLASS = 'expo.modules.skdmnnative.KeyDaemonService';
const ACCESSIBILITY_XML_RESOURCE = 'skdmn_accessibility_service';

const ACCESSIBILITY_XML_BODY = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes=""
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagRequestFilterKeyEvents"
    android:canRequestFilterKeyEvents="true"
    android:description="@string/skdmn_a11y_description"
    android:notificationTimeout="0" />
`;

const REQUIRED_PERMISSIONS = [
  'android.permission.QUERY_ALL_PACKAGES',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
  'android.permission.POST_NOTIFICATIONS',
];

const withSkdmnPermissions = (config) =>
  withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    manifest['uses-permission'] = manifest['uses-permission'] || [];
    const present = new Set(
      manifest['uses-permission'].map((p) => p.$['android:name']),
    );
    for (const name of REQUIRED_PERMISSIONS) {
      if (!present.has(name)) {
        manifest['uses-permission'].push({ $: { 'android:name': name } });
        present.add(name);
      }
    }
    return cfg;
  });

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

const withSkdmnStrings = (config) =>
  withStringsXml(config, (cfg) => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [
        {
          $: { name: 'skdmn_a11y_description', translatable: 'false' },
          _: 'skdmn binds hardware keyboard shortcuts to launch installed apps.',
        },
      ],
      cfg.modResults,
    );
    return cfg;
  });

const withSkdmnAccessibilityXml = (config) =>
  withDangerousMod(config, [
    'android',
    async (cfg) => {
      const xmlDir = path.join(
        cfg.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'xml',
      );
      fs.mkdirSync(xmlDir, { recursive: true });
      fs.writeFileSync(
        path.join(xmlDir, `${ACCESSIBILITY_XML_RESOURCE}.xml`),
        ACCESSIBILITY_XML_BODY,
      );
      return cfg;
    },
  ]);

const withSkdmnAccessibilityService = (config) =>
  withAndroidManifest(config, (cfg) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    application.service = (application.service || []).filter(
      (s) => s.$['android:name'] !== ACCESSIBILITY_SERVICE_CLASS,
    );
    application.service.push({
      $: {
        'android:name': ACCESSIBILITY_SERVICE_CLASS,
        'android:exported': 'true',
        'android:label': '@string/app_name',
        'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
      },
      'intent-filter': [
        {
          action: [
            { $: { 'android:name': 'android.accessibilityservice.AccessibilityService' } },
          ],
        },
      ],
      'meta-data': [
        {
          $: {
            'android:name': 'android.accessibilityservice',
            'android:resource': `@xml/${ACCESSIBILITY_XML_RESOURCE}`,
          },
        },
      ],
    });
    return cfg;
  });

const FOREGROUND_SERVICE_CLASS = 'expo.modules.skdmnnative.DaemonForegroundService';
const TOGGLE_RECEIVER_CLASS = 'expo.modules.skdmnnative.ToggleReceiver';
const TOGGLE_ACTION = 'expo.modules.skdmnnative.ACTION_TOGGLE';

const withSkdmnForegroundService = (config) =>
  withAndroidManifest(config, (cfg) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    application.service = (application.service || []).filter(
      (s) => s.$['android:name'] !== FOREGROUND_SERVICE_CLASS,
    );
    application.service.push({
      $: {
        'android:name': FOREGROUND_SERVICE_CLASS,
        'android:exported': 'false',
        'android:foregroundServiceType': 'specialUse',
      },
      property: [
        {
          $: {
            'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
            'android:value': 'Hardware keyboard shortcut launcher daemon (sideload-only)',
          },
        },
      ],
    });
    return cfg;
  });

const withSkdmnToggleReceiver = (config) =>
  withAndroidManifest(config, (cfg) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    application.receiver = (application.receiver || []).filter(
      (r) => r.$['android:name'] !== TOGGLE_RECEIVER_CLASS,
    );
    application.receiver.push({
      $: {
        'android:name': TOGGLE_RECEIVER_CLASS,
        'android:exported': 'false',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': TOGGLE_ACTION } }],
        },
      ],
    });
    return cfg;
  });

const withSkdmn = (config) => {
  config = withSkdmnPermissions(config);
  config = withSkdmnQueries(config);
  config = withSkdmnStrings(config);
  config = withSkdmnAccessibilityXml(config);
  config = withSkdmnAccessibilityService(config);
  config = withSkdmnForegroundService(config);
  config = withSkdmnToggleReceiver(config);
  return config;
};

module.exports = withSkdmn;
