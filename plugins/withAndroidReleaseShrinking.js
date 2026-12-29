const { withGradleProperties } = require('expo/config-plugins');

/**
 * Configure release-time Android size optimizations in generated gradle.properties.
 *
 * - R8 code minification (`android.enableMinifyInReleaseBuilds`) is kept enabled.
 * - Resource shrinking (`android.enableShrinkResourcesInReleaseBuilds`) strips unused res/ entries.
 * - Unused Fresco native image decoders (`expo.gif.enabled`, `expo.webp.enabled`) are disabled
 *   because Flappy Block renders no <Image> GIF or WebP assets.
 * - Compressed jniLibs packaging (`expo.useLegacyPackaging=true`) shrinks direct-shared APKs
 *   (preview/internal) while keeping Play Store AAB builds (`production`) uncompressed.
 */
module.exports = function withAndroidReleaseShrinking(config) {
  return withGradleProperties(config, (mod) => {
    const isProductionAab = process.env.EAS_BUILD_PROFILE === 'production';
    const settings = {
      'android.enableMinifyInReleaseBuilds': 'true',
      'android.enableShrinkResourcesInReleaseBuilds': 'true',
      'expo.gif.enabled': 'false',
      'expo.webp.enabled': 'false',
      'expo.useLegacyPackaging': isProductionAab ? 'false' : 'true',
    };

    mod.modResults = mod.modResults.filter(
      (entry) => entry.type !== 'property' || !(entry.key in settings),
    );
    for (const [key, value] of Object.entries(settings)) {
      mod.modResults.push({ type: 'property', key, value });
    }
    return mod;
  });
};
