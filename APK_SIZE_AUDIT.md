# Android APK Size Audit

## Phase 1: Audit Findings

No prebuilt `.apk` file is present in the workspace, so exact per-entry APK byte counts require inspecting a built artifact with `scripts/audit-apk.py`. The Expo SDK 58 template, configuration and Android export suggest the following contributors to the reported 68 MB baseline:

1. **Universal 4-ABI native libraries (biggest contributor)**
   - The `preview` profile in `eas.json` sets `"buildType": "apk"` without an ABI restriction.
   - Expo SDK 58's Android template sets `reactNativeArchitectures=armeabi-v7a,arm64-v8a,x86,x86_64`.
  - Native libraries can be packaged for each of the four ABIs. Actual inclusion depends on each library's available binaries and build settings.

2. **Uncompressed native `.so` libraries in the APK (`expo.useLegacyPackaging=false`)**
   - Expo SDK 58's template `gradle.properties` sets `expo.useLegacyPackaging=false`, which sets `packagingOptions.jniLibs.useLegacyPackaging false` in `android/app/build.gradle`.
   - That stores all `.so` libraries across all 4 ABIs **uncompressed** inside the APK (meant for Play Store `.aab` distribution, not direct `.apk` sharing).

3. **Unused Fresco native decoders (`expo.gif.enabled=true`, `expo.webp.enabled=true`)**
   - The template pulls `com.facebook.fresco:animated-gif` and `com.facebook.fresco:webpsupport` (and their native `.so` code across all 4 ABIs).
   - Flappy Block renders all game visuals with React Native `View`/`Animated` components and uses no `<Image>`, `.gif`, or `.webp` assets.

4. **Android resource shrinking disabled by default**
   - `android.enableMinifyInReleaseBuilds=true` (R8) and `android.enablePngCrunchInReleaseBuilds=true` and `hermesEnabled=true` are already enabled in the Expo SDK 58 template.
   - However, `android.enableShrinkResourcesInReleaseBuilds` defaults to `false` in `android/app/build.gradle`, leaving unused resources from transitive AndroidX/Media3 libraries (`expo-audio` pulls `androidx.media3:*`) inside the APK.

5. **App code and bundled assets are tiny (~1.6 MB total)**
   - `npx expo export --platform android` produces a 1.5 MB (1.6 MB decimal) Hermes `.hbc` bytecode bundle (993 KB plain JS, 641 modules).
   - `assets/sounds/*.wav`: `crash.wav` (15,038 B), `flap.wav` (5,336 B), `score.wav` (9,746 B) — ~30 KB total.
   - `assets/branding/*.png`: `icon.png` (15,127 B, 1024x1024), `launch.png` (4,991 B, 512x512) — ~20 KB total.
   - No custom fonts are bundled.

6. **All direct dependencies are genuinely used**
   - `expo`, `react`, `react-native`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, `expo-audio`, `expo-haptics`, `expo-splash-screen`, and `expo-asset` (peer dependency of `expo-audio` and transitive dependency of `expo`).
   - Transitive Expo autolinked modules (`expo-constants`, `expo-file-system`, `expo-font`, `expo-keep-awake`, `@expo/dom-webview`, `expo-modules-core`, `expo-modules-jsi`, `@expo/log-box`) come from `expo` itself; none were removed.

## Phase 2: Applied Safe Optimizations

Updated [withAndroidReleaseShrinking.js](plugins/withAndroidReleaseShrinking.js) (registered in [app.json](app.json)) to configure `gradle.properties` during prebuild:

- `android.enableMinifyInReleaseBuilds=true` — ensures R8 Java/Kotlin shrinking stays enabled.
- `android.enableShrinkResourcesInReleaseBuilds=true` — strips unused Android `res/` files from transitive libraries (e.g., Media3/AndroidX).
- `expo.gif.enabled=false` & `expo.webp.enabled=false` — omits unused Fresco GIF/WebP native & Java dependencies.
- `expo.useLegacyPackaging=true` (when `EAS_BUILD_PROFILE !== 'production'`) — compresses `.so` libraries in direct-shared APKs (`preview`, `development`, local prebuilds) while keeping `false` for Play Store `production` AAB builds.

### Universal vs. Architecture-Specific APK Trade-Off (Unchanged Pending Approval)

The `preview` build remains a **universal APK** (`armeabi-v7a,arm64-v8a,x86,x86_64`) for hassle-free sharing across all Android phones and emulators. If you want an even smaller APK and are willing to drop some targets, we can restrict `reactNativeArchitectures` on approval:

- **Universal (4 ABIs, current + compressed `.so`)**: works on every Android device and emulator; largest of the three options, though substantially smaller than 68 MB due to `.so` compression.
- **Physical devices only (`armeabi-v7a,arm64-v8a`)**: drops `x86` and `x86_64` (mostly emulators/Chromebooks), roughly halving native `.so` size while supporting ~99%+ of physical Android phones.
- **Modern 64-bit phones only (`arm64-v8a`)**: smallest possible APK (~70–75% less native `.so` code than 4-ABI), but will fail to install on older 32-bit `armeabi-v7a` phones and x86 emulators.

## Measure the Result

1. Run `eas build --platform android --profile preview` to generate the optimized APK.
2. Inspect the baseline (if kept) and new APK with:
   ```sh
   python3 scripts/audit-apk.py path/to/flappy-block.apk
   ```
3. Verify on an Android device: gameplay physics, flap/score/crash audio, haptics, high score + sound + color persistence, pause/resume, app icon, and splash screen.
