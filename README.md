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

Sebanyak **31 bug terdokumentasi**.

- Bug #1–#8 dan #10–#31: **FIXED**.
- Bug #9 (Firestore timeout): **MITIGATED** melalui long-polling; status dipertahankan sesuai catatan investigasi.

Detail lengkap setup issues, features, dan bug list tersedia inline di bawah dan di folder `docs/`.

---

# Appendix — Features

Fitur aplikasi yang bukan bug atau setup issue.

## Bottom Navigation 3 Tab

**Status:** ✅ Implemented (2026-07-29)

**Tujuan:**
Menyediakan navigasi utama yang selalu terlihat di bagian bawah aplikasi setelah user login.

**Tab:**

- `Home` — check-in/check-out dan status hari ini.
- `History` — daftar attendance records.
- `Profile` — data user dan overtime bulan berjalan.

**Implementasi:**

- `App.tsx` memakai `createBottomTabNavigator` melalui `MainTabs`.
- `@react-navigation/bottom-tabs@6.6.1` ditambahkan sebagai dependency.
- `Detail` tetap berada pada root stack dan dibuka dari item di `History`.
- Link navigasi Home ke History/Profile dihapus karena sudah digantikan bottom tab.
- Icon tab memakai Material Icons: `home`, `history`, dan `person`.

## Android Edge Color

**Status:** ✅ Implemented (2026-07-29)

**Tujuan:**
Menyamakan warna area edge native Android dengan UI aplikasi agar tidak muncul garis atau area abu-abu yang berbeda.

**Implementasi:**

- Header stack dan tab bar: background putih.
- Tab bar: border atas putih, elevation/shadow dihapus.
- Status bar: putih dengan system icon gelap.
- Native navigation bar Android: putih dengan navigation icon gelap.

**File terkait:**

- `App.tsx`
- `android/app/src/main/java/com/coding_guideline/MainActivity.java`
- `android/app/src/main/res/values/styles.xml`

**Catatan device:**
Android OS tertentu dapat menambahkan contrast scrim pada navigation bar gesture/3-button. Validasi akhir harus dilakukan setelah APK terbaru di-install ke device.

---

# Appendix — Setup Issues

Daftar issue yang ditemukan saat setup proyek (`find-bug` branch), lengkap dengan gejala, akar penyebab, perbaikan, dan cara verifikasi. Urutan = urutan deteksi.

> **Catatan keamanan:** file `.env` berisi kredensial Firebase dan **di-ignore oleh `.gitignore`**. Jangan pernah commit `.env`, `google-services.json`, atau `GoogleService-Info.plist`. Gunakan `.env.example` sebagai template.

## Setup Issue #1 — `react-native-config` Tidak Terhubung ke Gradle (BuildConfig kosong)

**File:** `android/app/build.gradle`

**Gejala:**

- Aplikasi build sukses tapi saat dijalankan muncul **white screen**.
- `Config.FIREBASE_API_KEY` dan kawan-kawan `undefined` saat runtime.
- Firebase init gagal diam-diam di `src/services/firebase.js` → `onAuthStateChanged` tidak pernah fire.

**Akar penyebab:**
Package `react-native-config` sudah ter-autolink, tetapi **Gradle tidak memanggil `dotenv.gradle`**, sehingga field `BuildConfig` tidak pernah di-generate dari file `.env`.

**Perbaikan:**
Tambahkan satu baris di bagian atas `android/app/build.gradle`:

```groovy
apply plugin: "com.android.application"
apply from: project(':react-native-config').projectDir.getPath() + "/dotenv.gradle"
```

**Verifikasi:**

```bash
cd android && ./gradlew :app:assembleDebug
# > Configure project :app
#   Reading env from: .env          <-- berarti dotenv aktif
```

## Setup Issue #2 — `NoClassDefFoundError: FlipperImageTracker` (Crash di Debug Build)

**File:** `android/app/src/debug/java/com/coding_guideline/ReactNativeFlipper.java`

**Gejala:**

- Aplikasi langsung crash saat startup di build **debug** (build release tidak terdampak).

```
E/AndroidRuntime: FATAL EXCEPTION: mqt_native_modules
java.lang.NoClassDefFoundError: Failed resolution of: Lcom/facebook/imagepipeline/debug/FlipperImageTracker;
```

**Akar penyebab:**
Plugin Flipper `FrescoFlipperPlugin` mereferensikan class yang tidak ada pada versi Fresco RN 0.64.

**Perbaikan:**
Hapus blok inisialisasi `FrescoFlipperPlugin` beserta import-nya dari `ReactNativeFlipper.java` (plugin debug-only).

## Setup Issue #3 — Device Tidak Bisa Terhubung ke Metro (`Unable to load script`)

**Gejala:**
Aplikasi ter-install tapi layar merah / blank.

**Akar penyebab:**
Device fisik tidak bisa langsung menjangkau `localhost:8081` di komputer.

**Perbaikan:**
Jalankan sekali setiap kali device dicolok:

```bash
adb reverse tcp:8081 tcp:8081
```

## Setup Issue #4 — `EADDRINUSE: address already in use :::8081`

**Gejala:**
Saat menjalankan Metro kedua kali, keluar `error listen EADDRINUSE: address already in use :::8081`.

**Akar penyebab:**
Sudah ada proses Metro lain yang memegang port 8081. Bukan bug aplikasi.

**Perbaikan:**

```bash
lsof -nP -iTCP:8081 -sTCP:LISTEN
kill $(lsof -tiTCP:8081 -sTCP:LISTEN)
NODE_OPTIONS=--openssl-legacy-provider npx react-native start
```

## Setup Issue #5 — `NODE_OPTIONS=--openssl-legacy-provider` Wajib untuk Metro

**File:** `package.json` (script `start`)

**Gejala:**
Metro gagal start di Node 17+ dengan error `ERR_OSSL_EVP_UNSUPPORTED`.

**Akar penyebab:**
RN 0.64 memakai versi Metro lama yang memakai hash OpenSSL yang sudah deprecated di OpenSSL 3.0 (Node 17+).

**Perbaikan:**
Script `start` di `package.json` sudah diberi flag ini:

```json
"start": "NODE_OPTIONS=--openssl-legacy-provider react-native start"
```

## Setup Issue #6 — `Haste module naming collision` / `Duplicated files or mocks`

**File:** `metro.config.js`

**Gejala:**
Metro gagal membangun dependency graph dengan error `jest-haste-map: Haste module naming collision`.

**Akar penyebab:**
Folder `.claude/worktrees/` ikut dipindai Metro sehingga Haste map melihat duplikat `package.json`.

**Perbaikan:**
Tambah `blockList` di `metro.config.js`:

```js
const exclusionList = require('metro-config/src/defaults/exclusionList');

module.exports = {
  resolver: {
    blockList: exclusionList([/\.claude\/.*/, /docs\/.*/]),
  },
};
```

```bash
kill $(lsof -tiTCP:8081 -sTCP:LISTEN)
NODE_OPTIONS=--openssl-legacy-provider npx react-native start --reset-cache
```

---

# Appendix — Bug List

Setiap bug terdokumentasi dengan nomor, file/layar, gejala, akar penyebab, perbaikan, dan verifikasi. Status saat ini: **31 bug terdokumentasi**.

## Bug #1 — Pesan Sukses dan Error Tertukar di LoginScreen ✅ FIXED

**File:** `src/views/LoginScreen.js`

Pesan "Login successful!" dimasukkan ke `setErrorMessage` (merah) dan pesan error Firebase ke `setSuccessMessage` (hijau) — kebalikan. Diperbaiki dengan menukar pemanggilan setter.

## Bug #2 — Tombol Check In Selalu Disabled ✅ FIXED

**File:** `src/views/HomeScreen.js`

Tombol memakai `disabled={!isCheckedIn}` sehingga selalu nonaktif saat belum check in. Diperbaiki: tombol hanya disabled saat `locationLoading`.

## Bug #3 — handleCheckIn Tidak Update State Redux ✅ FIXED

**File:** `src/views/HomeScreen.js`

`handleCheckIn` menulis langsung ke Firestore tanpa dispatch Redux, sehingga UI tidak berubah. Diperbaiki dengan `dispatch(checkIn(...))`.

## Bug #4 — keyExtractor Menggunakan Field yang Salah di HistoryScreen ✅ FIXED

**File:** `src/views/HistoryScreen.js`

`keyExtractor={(item) => item.id}` padahal field Firestore adalah `docId`. Diperbaiki ke `item.docId`.

## Bug #5 — setRememberMe Menghapus User dari State Redux ✅ FIXED

**File:** `src/actions/authActions.js`

Action `setRememberMe` malah dispatch `CLEAR_USER`. Diperbaiki dispatch `SET_REMEMBER_ME` dengan payload.

## Bug #6 — Detail Screen Membaca Parameter yang Salah ✅ FIXED

**File:** `src/views/DetailScreen.js`

Membaca `route.params?.record_id` (underscore) padahal History mengirim `recordId`. Diperbaiki ke `recordId`.

## Bug #7 — Render Firestore Timestamp Langsung di Text (Runtime Crash) ✅ FIXED

**File:** `src/views/DetailScreen.js`

`record.timestamp` adalah object `Timestamp`, bukan string; render langsung memicu `Invariant Violation: Objects are not valid as a React child`. Diperbaiki dengan `record.timestamp?.toDate?.().toLocaleString()`.

## Bug #8 — Style Name dan Department Tertukar di Profile ✅ FIXED

**File:** `src/views/ProfileScreen.js`

`user.name` memakai style `department` dan sebaliknya. Diperbaiki dengan menukar style.

## Bug #9 — Firestore Timeout di React Native 🟡 MITIGATED

**File:** `src/services/firebase.js`

Firestore backend tidak merespons dalam 10 detik. Dimitigasi dengan `db.settings({ experimentalForceLongPolling: true })`.

## Bug #10 — Composite Index `attendance` Belum Dibuat ✅ FIXED

**File:** `src/actions/attendanceActions.js`, `firestore.indexes.json`

Query memerlukan composite index `uid` ascending + `timestamp` descending. Didefinisikan di `firestore.indexes.json` dan dideploy via Firebase CLI.

## Bug #11 — Nama User Hilang Setelah App Dibuka Ulang ✅ FIXED

**File:** `App.tsx`, `src/views/HomeScreen.js`

Saat app restart, `onAuthStateChanged` tidak mengambil ulang `users/{uid}` sehingga sapaan jatuh ke `Employee`. Diperbaiki dengan dispatch `loginSuccess` setelah fetch profile.

## Bug #12 — Profile Kosong ✅ FIXED

**File:** `src/views/ProfileScreen.js`

Selector mengambil `state.auth`, bukan `state.auth.user`. Diperbaiki.

## Bug #13 — Perhitungan Overtime Bulanan Tidak Akurat ✅ FIXED

**File:** `src/utils/overtime.js`, `__tests__/overtime.test.js`

Logika dipindah ke unit khusus dengan filter bulan berjalan, pairing tanggal sama, dan pembulatan ke bawah. Diuji dengan Jest (TDD).

## Bug #14 — Icon History Tampil sebagai Kotak ✅ FIXED

**File:** `android/app/build.gradle`

Font `MaterialIcons.ttf` belum dibundel ke APK. Diperbaiki dengan mengaktifkan `fonts.gradle` terbatas.

## Bug #15 — Logout Menyisakan Data Attendance User Lama ✅ FIXED

**File:** `src/reducers/attendanceReducer.js`

`CLEAR_USER` kini ditangani juga oleh `attendanceReducer`, mengosongkan `records`, `todayStatus`, dan `loading`.

## Bug #16 — Check In/Out Gagal Tanpa Feedback ✅ FIXED

**File:** `src/actions/attendanceActions.js`

`checkIn`/`checkOut` memakai `try/catch` dan mengembalikan `true/false`.

## Bug #17 — Check In/Out Tetap Bisa Terpicu Ganda ✅ FIXED

**File:** `src/views/HomeScreen.js`

HomeScreen menunggu `dispatch(checkIn/checkOut)` selesai sebelum mematikan `locationLoading`.

## Bug #18 — Permission Lokasi Ditolak Tetap Menyimpan Attendance ✅ FIXED

**File:** `src/views/HomeScreen.js`

Hasil `PermissionsAndroid.request` diperiksa; bila bukan `GRANTED`, operasi dibatalkan dengan alert `Location required`.

## Bug #19 — Attendance Records Di-fetch Dua Kali ✅ FIXED

**File:** `App.tsx`, `src/views/HistoryScreen.js`, `src/views/ProfileScreen.js`

Records di-fetch sekali saat auth dipulihkan di `App.tsx`; History/Profile membaca Redux.

## Bug #20 — Auth Bootstrap Terblokir Fetch Profile ✅ FIXED

**File:** `App.tsx`

`setUser` dan `setLoading(false)` dipanggil segera; fetch profile berjalan di background.

## Bug #21 — fetchTodayStatus Gagal Diam-diam ✅ FIXED

**File:** `src/actions/attendanceActions.js`, `src/views/HomeScreen.js`

Reducer menambah `statusLoading`/`statusError`; tombol Check In/Out dinonaktifkan saat loading/error, dengan tampilan Retry.

## Bug #22 — fetchRecords Gagal Terlihat Sebagai Data Kosong ✅ FIXED

**File:** `src/actions/attendanceActions.js`, `src/views/HistoryScreen.js`, `src/views/ProfileScreen.js`

Reducer menambah `recordsError`; History menampilkan `Unable to load records` + Retry, Profile menampilkan `Unavailable`.

## Bug #23 — Detail Error Ditampilkan sebagai "Record not found" ✅ FIXED

**File:** `src/views/DetailScreen.js`

State `error` terpisah dan fungsi `loadRecord` yang dapat diulang; error fetch menampilkan `Unable to load record.` + Retry.

## Bug #24 — Login Tidak Memiliki Submitting Guard ✅ FIXED

**File:** `src/views/LoginScreen.js`

Tombol Login disabled selama request aktif; state reset di `finally`.

## Bug #25 — Attendance Write Tidak Memvalidasi `uid` ✅ FIXED

**File:** `src/actions/attendanceActions.js`

`checkIn`/`checkOut` return `false` sebelum Firestore write jika user tidak tersedia.

## Bug #26 — Logout Tidak Memiliki Error Handling ✅ FIXED

**File:** `src/actions/authActions.js`

`logoutAction` memakai `try/catch/finally`; Redux state tetap dibersihkan.

## Bug #27 — Remember Me Belum Persisten ✅ FIXED

**File:** `src/actions/authActions.js`, `src/views/LoginScreen.js`

Preferensi Remember Me disimpan dan dipulihkan melalui AsyncStorage.

## Bug #28 — `commonReducers.js` Mengimpor Action Undefined ✅ FIXED

**File:** `src/reducers/commonReducers.js`

Import dan case action yang undefined dihapus dari reducer dead.

## Bug #29 — `baseApi.getErrorMessage` Mengasumsikan Shape Error Tetap ✅ FIXED

**File:** `src/services/baseApi.js`

Tambah fallback aman untuk response message, `err.message`, dan pesan default.

## Bug #30 — Today Status Tidak Refresh Saat Focus atau Ganti Hari ✅ FIXED

**File:** `src/views/HomeScreen.js`

Status di-fetch saat screen focus dan di-refresh berkala.

## Bug #31 — Legacy Screens Tidak Terpakai ✅ FIXED

**File:** `src/views/SplashScreen.js`, `src/views/WelcomeScreen.js`, `src/views/TarrifScreen.js`, `src/views/SearchScreen.js`

Empat screen legacy AANZFTA tariff finder yang tidak terhubung flow attendance dihapus.

---

Dokumentasi sumber:

- [Bug list](docs/bug-list.md)
- [Features](docs/features.md)
- [Setup issues](docs/setup-issues.md)
