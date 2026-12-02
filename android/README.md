# Rekha for Android

A Trusted Web Activity: a small Android app that opens https://rekha.io full-screen in Chrome.
Package name: `io.rekha.app`. Generated with `@bubblewrap/core` from `twa-manifest.json`.

The site proves it owns the app at `/.well-known/assetlinks.json`. That file lists the upload key
below plus any fingerprints in the `ANDROID_CERT_SHA256` environment variable on the host, Render (comma separated).
After the first upload, copy the "App signing key certificate" SHA-256 from Play Console
(Test and release > App integrity) into that variable, or the app shows a browser bar.

Upload key SHA-256: 95:9E:1D:7C:C0:32:8E:5B:34:F3:26:A1:74:A9:AE:1F:69:B0:1A:C8:C5:3D:29:44:A2:89:8F:2E:6A:40:97:A3

The keystore and its password are NOT in this repository. Keep them somewhere safe.

To build: set `sdk.dir` in `local.properties`, then `./gradlew bundleRelease`, and sign the
bundle with the upload key. Raise `appVersionCode` in `twa-manifest.json` and `versionCode`
in `app/build.gradle` for every new upload.
