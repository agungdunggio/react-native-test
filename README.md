# Employee Attendance App — Candidate Setup

## Firebase Setup (Required)

1. Go to [Firebase Console](https://console.firebase.google.com) and create a new project
2. Enable **Email/Password** authentication under Authentication > Sign-in method
3. Create a **Firestore** database (Start in test mode for development)
4. Register an Android/iOS app and download:
   - Android: `google-services.json` → place in `android/app/`
   - iOS: `GoogleService-Info.plist` → place in `ios/`
5. Open `src/services/firebase.js` and replace the placeholder config values with your project's Firebase SDK config (found in Project Settings > Your apps)

## Seed Data

Create at least one user in Firebase Authentication (email/password), then add a document to the `users` Firestore collection with the matching `uid`:

```
users/{uid}
  name: "Your Name"
  email: "your@email.com"
  department: "Engineering"
```

## Running the App

```bash
yarn install
npx react-native run-android   # or run-ios
```

### iOS Additional Step

```bash
cd ios && pod install && cd ..
```

### Firestore Index

The attendance query requires a composite index. On first run, Firestore will throw an error with a link to create it automatically. Click the link in the error output to create the index, then restart the app.

## Task

Review the codebase and identify any bugs you find. Be prepared to explain:
- What the bug is
- Why it causes incorrect behavior
- How you would fix it
