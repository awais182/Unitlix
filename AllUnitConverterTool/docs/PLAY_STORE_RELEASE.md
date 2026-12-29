# Google Play release notes

## App identity

- Store name: Unitlix
- Android application ID: `com.shahzaindevelopmentstudio.allunitconvertortool`
- The Android application ID and namespace are configured in
  `android/app/build.gradle`.
- Enter the application ID when creating the app in Google Play Console. The
  application ID cannot be changed after the app is created.

## Store listing files

- Store title, short description, and long description:
  `play-store-description.txt`
- 512 × 512 store icon: `Unitlix-logo-512.png`
- 1024 × 500 feature graphic: `feature-banner.png`
- Privacy policy text: `docs/PRIVACY_POLICY.md`

Host the privacy policy at a publicly accessible HTTPS URL and enter that URL
in the Play Console. The Markdown file in this project is the source copy, not
a hosted policy URL.

## Signing and upload

This project uses a locally generated Android upload key for release builds.
The private keystore and its password properties are stored only under
`android/app/` and are excluded from source control and the Play Store package
archive. Keep a separate, secure backup of the keystore and its credentials.
Do not share the private key or upload it to source control.

- Keystore: `android/app/upload-key.keystore`
- Alias: `unitlix-upload`
- Local Gradle credentials: `android/app/upload-key.properties`

In Play Console, enroll the app in Play App Signing and use the generated key
as the upload key. Upload the signed Android App Bundle (`.aab`) to a testing
track first. The APK is provided for direct device installation and testing;
Google Play publishing uses the AAB.

The signed bundle and APK are written to:

- `android/app/build/outputs/bundle/release/app-release.aab`
- `android/app/build/outputs/apk/release/app-release.apk`

Before each subsequent release, increase `versionCode` in
`android/app/build.gradle`. Complete the Play Console content rating, target
audience, data safety, app access, and store listing forms before submitting
the release for review.
