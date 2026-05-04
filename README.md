# Pixel Crew App Starter

WebView+ template for turning an existing Pixel Crew website into a real iOS + Android app.

## What's in the box

- **Expo SDK 51** + **expo-router** for native shell + navigation
- **react-native-webview** rendering the live site (one source of truth — site changes auto-show in app)
- **Expo Notifications** with iOS + Android channels and a token-registration helper
- **Native share** bridge — any element with `[data-share]` on the site triggers iOS/Android native share
- **EAS Build** profiles for development / preview (TestFlight + Android internal) / production
- **EAS Submit** profiles for App Store + Play Store

## First-time setup (per project)

```bash
# 1. Create a private repo from this template
gh repo create seanc2c/<client-slug>-app --template seanc2c/pixel-crew-app-starter --private --clone

# 2. Install
cd <client-slug>-app
npm install

# 3. Set the bundle ID + site URL via the Pixel Crew portal (App tab)
#    OR edit app.json directly:
#    - expo.ios.bundleIdentifier
#    - expo.android.package
#    - expo.extra.siteUrl
#    - expo.name + expo.slug

# 4. Initialize EAS
npx eas-cli@latest init       # writes expo.extra.eas.projectId

# 5. First TestFlight + internal-testing build
npm run build:preview
```

## Environment / config

| Setting | Where | Example |
|---|---|---|
| Bundle ID | `app.json` → `expo.ios.bundleIdentifier` + `expo.android.package` | `com.mortgagesource.app` |
| App name | `app.json` → `expo.name` | `The Mortgage Source` |
| Site URL | `app.json` → `expo.extra.siteUrl` | `https://the-mortgage-source.vercel.app` |
| EAS Project ID | `app.json` → `expo.extra.eas.projectId` | `auto-set by eas init` |
| Apple ID | `eas.json` → `submit.production.ios.appleId` | `client@example.com` |

## Native polish included for App Store review

Apple is wary of pure WebView wrappers. This starter ships three things that clear review:

1. **Push notifications** — `lib/notifications.ts` requests permission on first launch, registers an Expo push token, and POSTs it to `<siteUrl>/api/app/register-device-token`. Wire that endpoint up on your site to enable targeted pushes.
2. **Native share** — any link/button on the site with `data-share` triggers the iOS/Android native share sheet via the WebView bridge in `app/index.tsx`.
3. **Native splash + status bar** — controlled by `expo-splash-screen` with proper hide-on-ready, and `expo-status-bar` for theme-correct status text.

## Build cheat sheet

```bash
npm run build:preview        # iOS .ipa for TestFlight + Android internal testing
npm run build:production     # Production builds for store submission
npm run submit:ios           # Submit to App Store Connect / TestFlight
npm run submit:android       # Submit to Play Console
```

## What this does NOT include

- Authentication (the WebView shares cookies with the site, so site-level auth works as-is)
- Native payments (Stripe runs through the WebView; for in-app purchases use Expo IAP)
- Offline mode (add `expo-asset` + service-worker style caching if needed)
- Native deep links beyond the default expo-router scheme

Layer those in as the client's needs grow.

## License

UNLICENSED — internal Pixel Crew Labs starter.
