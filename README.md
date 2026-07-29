# Employee Attendance App

React Native attendance app untuk check-in/check-out berbasis Firebase.

## Features

- Firebase Email/Password login.
- Remember Me persisten via AsyncStorage.
- Check-in dan check-out dengan permission serta koordinat lokasi.
- Status attendance hari ini.
- Riwayat attendance dengan detail record.
- Profile user dan perhitungan overtime bulan berjalan.
- Bottom navigation: Home, History, Profile.
- Loading, error, dan retry state untuk status, riwayat, dan detail attendance.
- Android status bar dan navigation bar putih dengan icon gelap.

### Overtime Rules

- Hanya record pada bulan kalender berjalan berdasarkan timezone device.
- Check-in dan check-out dipasangkan pada tanggal yang sama.
- Shift lintas tengah malam atau lupa check-out menghasilkan `0` overtime.
- Overtime dihitung dari durasi kerja di atas 8 jam, dibulatkan ke bawah.

## Requirements

- Node.js
- Yarn
- Android SDK dan emulator/device Android
- Xcode + CocoaPods untuk iOS
- Firebase project

Versi React Native lama mungkin memerlukan:

```bash
export NODE_OPTIONS=--openssl-legacy-provider
```

## Setup

### 1. Install dependencies

```bash
yarn install
```

### 2. Configure Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com).
2. Aktifkan **Email/Password** di Authentication → Sign-in method.
3. Buat database Firestore.
4. Register aplikasi Android/iOS.
5. Salin konfigurasi environment dari `.env.example` ke `.env`.
6. Letakkan `google-services.json` di `android/app/` untuk Android.
7. Letakkan `GoogleService-Info.plist` di `ios/` untuk iOS.

Jangan commit file berikut:

- `.env`
- `google-services.json`
- `GoogleService-Info.plist`
- Firebase credentials atau API key pribadi

Tambahkan user Firebase Authentication, lalu buat dokumen Firestore berikut:

```text
users/{uid}
  name: "Your Name"
  email: "your@email.com"
  department: "Engineering"
```

### 3. Deploy Firestore index

Attendance memakai composite index `uid` ascending + `timestamp` descending:

```bash
npx firebase deploy --only firestore:indexes --project react-native-test-76587
```

Tunggu index berstatus **Enabled** sebelum menguji query attendance.

## Run

### Android emulator/device

Terminal 1 — Metro:

```bash
NODE_OPTIONS=--openssl-legacy-provider npx react-native start
```

Terminal 2 — device fisik via USB:

```bash
adb reverse tcp:8081 tcp:8081
cd android && ./gradlew :app:installDebug
adb shell monkey -p com.coding_guideline 1
```

Lihat log JavaScript:

```bash
adb logcat -s ReactNativeJS:V
```

Atau jalankan langsung:

```bash
npx react-native run-android
```

### iOS

```bash
cd ios && pod install && cd ..
npx react-native run-ios
```

## Troubleshooting

### Metro gagal start dengan `ERR_OSSL_EVP_UNSUPPORTED`

Gunakan flag OpenSSL legacy:

```bash
NODE_OPTIONS=--openssl-legacy-provider npx react-native start
```

### `EADDRINUSE` pada port 8081

Metro lain masih berjalan:

```bash
lsof -nP -iTCP:8081 -sTCP:LISTEN
kill $(lsof -tiTCP:8081 -sTCP:LISTEN)
```

### Device menampilkan `Unable to load script`

Pastikan Metro aktif, lalu jalankan:

```bash
adb reverse tcp:8081 tcp:8081
```

### Haste module naming collision

Worktree tooling/docs tidak boleh dipindai Metro. Restart dengan cache bersih:

```bash
kill $(lsof -tiTCP:8081 -sTCP:LISTEN)
NODE_OPTIONS=--openssl-legacy-provider npx react-native start --reset-cache
```

### Debug build crash dengan `FlipperImageTracker`

Flipper Fresco plugin tidak kompatibel dengan kombinasi React Native/Fresco ini. Plugin tersebut sengaja dinonaktifkan di debug build; bukan bagian runtime aplikasi.

### Firestore timeout

Firestore memakai long-polling HTTP untuk kompatibilitas React Native. Jika masalah tetap muncul, periksa koneksi device, Firebase config, permission, dan status Firestore.

## Verification

Focused overtime test:

```bash
npx jest __tests__/overtime.test.js --runInBand
```

Android debug build:

```bash
./android/gradlew -p android :app:assembleDebug
```

## Bug Status

Sebanyak **31 bug terdokumentasi** di `docs/bug-list.md`.

- Bug #1–#8 dan #10–#31: **FIXED**.
- Bug #9 (Firestore timeout): **MITIGATED** melalui long-polling; status dipertahankan sesuai catatan investigasi.

Dokumentasi lengkap:

- [Bug list](docs/bug-list.md)
- [Features](docs/features.md)
- [Setup issues](docs/setup-issues.md)
