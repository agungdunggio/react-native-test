# Design: Employee Check-In/Check-Out App (Intentional Bugs for Candidate Assessment)

**Date:** 2026-07-13  
**Purpose:** React Native app with intentional medium-to-hard bugs for use in technical hiring assessments. Candidates are given the codebase and must identify and fix bugs.

---

## Overview

An employee-facing React Native mobile app for daily attendance tracking. Employees log in, check in at the start of their shift (with GPS location and optional notes), and check out at the end. Overtime is flagged when work duration exceeds 8 hours. The app uses Firebase Auth for authentication and Firestore as the database. Candidates are expected to set up their own Firebase project.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.64+ |
| Navigation | React Navigation (stack) |
| Global state | Redux + redux-thunk |
| Auth & DB | Firebase (Auth + Firestore) |
| Location | react-native-geolocation-service |
| Language | JavaScript (existing project pattern) |

---

## Screens

### 1. LoginScreen
Email/password login via Firebase Auth. "Remember me" toggle persists auth state to `AsyncStorage` so the user is auto-logged in on next launch. Displays error/success feedback.

### 2. HomeScreen
Shows today's check-in status. Single button toggles between "Check In" and "Check Out" based on current state. On check-in: captures GPS location, optional notes, writes record to Firestore, dispatches Redux action. On check-out: same flow with type `out`.

### 3. HistoryScreen
Scrollable list of the employee's past attendance records, ordered by most recent. Each row shows date, type (in/out), and duration if paired.

### 4. DetailScreen
Full detail view of a single attendance record: formatted timestamp, location (lat/lng), notes, and duration.

### 5. ProfileScreen
Displays employee info (name, department) pulled from Firestore `users` collection. Shows overtime summary: total overtime hours this month, calculated client-side. Uses Redux selector.

---

## Data Model (Firestore)

```
users/{uid}
  name:       string
  email:      string
  department: string

attendance/{docId}
  uid:       string         // employee's Firebase uid
  type:      "in" | "out"
  timestamp: Timestamp      // Firestore server timestamp
  location:  { lat: number, lng: number }
  notes:     string
```

Overtime is calculated client-side by pairing check-in/check-out records. If total worked hours exceed 8, the excess is counted as overtime in full 1-hour increments (floored). Example: 10h 45m worked → 2h overtime. Exactly 8h → 0h overtime.

---

## Redux Store Shape

```js
{
  auth: {
    user: { uid, email, name, department },
    rememberMe: boolean,
    isLoggedIn: boolean,
  },
  attendance: {
    todayStatus: "in" | "out" | null,
    records: [],
    loading: false,
  }
}
```

---

## Navigation Structure

```
Stack Navigator
  └── LoginScreen        (no header)
  └── HomeScreen         (header: "Attendance")
  └── HistoryScreen      (header: "My History")
  └── DetailScreen       (header: "Record Detail")
  └── ProfileScreen      (header: "Profile")
```

---

## Firebase Setup (Candidate Responsibility)

Candidates must:
1. Create a Firebase project
2. Enable Email/Password Auth
3. Create a Firestore database
4. Add `google-services.json` (Android) / `GoogleService-Info.plist` (iOS)
5. Configure `src/services/firebase.js` with their project credentials

A `README.md` in the repo will instruct candidates to do this. The `firebase.js` config file will contain a deliberate bug (duplicate `initializeApp` call without a guard, causing a crash on hot reload) — this counts as bug #13 and is included by default.

---

## File Structure

```
src/
  actions/
    authActions.js
    attendanceActions.js
  reducers/
    authReducer.js
    attendanceReducer.js
    index.js
  services/
    firebase.js
  views/
    LoginScreen.js
    HomeScreen.js
    HistoryScreen.js
    DetailScreen.js
    ProfileScreen.js
  constants/
    Colors.js
    Styles.js
App.tsx
index.js
```

---

## What Is NOT Included

- No answer key or bug documentation (assessors are expected to know the bugs)
- No admin panel or HR dashboard
- No push notifications
- No offline support
- No test suite
