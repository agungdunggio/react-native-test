import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/firestore';
import Config from 'react-native-config';

const firebaseConfig = {
  apiKey: Config.FIREBASE_API_KEY,
  authDomain: Config.FIREBASE_AUTH_DOMAIN,
  projectId: Config.FIREBASE_PROJECT_ID,
  storageBucket: Config.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: Config.FIREBASE_MESSAGING_SENDER_ID,
  appId: Config.FIREBASE_APP_ID,
};

firebase.initializeApp(firebaseConfig);

export const auth = firebase.auth();
export const db = firebase.firestore();
// ponytail: firebase v8 default grpc-web streaming channel hangs on RN's
// fetch/XHR (10s "Could not reach backend"). Force long-polling = HTTP biasa.
// Drop experimentalForceLongPolling once on firebase v9+ modular SDK.
db.settings({ experimentalForceLongPolling: true, merge: true });
export default firebase;
