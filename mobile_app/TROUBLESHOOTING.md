# SignBridge – Troubleshooting

## "Failed to resolve the Android SDK path"

**Cause:** Android Studio / Android SDK is not installed or not configured.

**Fix:**
1. Install [Android Studio](https://developer.android.com/studio)
2. During setup, install Android SDK
3. Set environment variables (add to `~/.zshrc` or `~/.bash_profile`):
   ```bash
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
4. Restart terminal

---

## "eas: command not found" when building

**Fix:** Use `npm run build:apk` – it runs EAS via `npx` automatically.  
Or install globally: `npm install -g eas-cli`

---

## "spawn adb ENOENT"

**Cause:** ADB (Android Debug Bridge) is not in your PATH. It comes with the Android SDK.

**Fix:** Same as "Android SDK path" above – install Android Studio and add `platform-tools` to PATH.

---

## Run without Android SDK

Use the web version for quick testing:
```bash
npm run web
```
Opens the app in your browser at http://localhost:8081

---

## Common typos

- `npm run andriod` → use `npm run android`
- `npm run bulid` → use `npm run build` or `npm run build:apk`
