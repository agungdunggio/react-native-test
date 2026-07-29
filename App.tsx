import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware } from 'redux';
import ReduxThunk from 'redux-thunk';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import rootReducer from './src/reducers/index';
import { auth, db } from './src/services/firebase';
import { loginSuccess } from './src/actions/authActions';
import { fetchRecords } from './src/actions/attendanceActions';

import LoginScreen from './src/views/LoginScreen';
import HomeScreen from './src/views/HomeScreen';
import HistoryScreen from './src/views/HistoryScreen';
import DetailScreen from './src/views/DetailScreen';
import ProfileScreen from './src/views/ProfileScreen';

const store = createStore(rootReducer, applyMiddleware(ReduxThunk));
const Stack = createNativeStackNavigator();

const App = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = () => {};
    // ponytail: timeout fallback — onAuthStateChanged silently never fires;
    // drop loading so user sees Login instead of white screen
    const t = setTimeout(() => {
      console.warn('[firebase] auth onAuthStateChanged timed out');
      setLoading(false);
    }, 5000);
    let authGeneration = 0;
    try {
      unsubscribe = auth.onAuthStateChanged((u) => {
        const generation = ++authGeneration;
        clearTimeout(t);
        setUser(u);
        setLoading(false);

        if (u) {
          // ponytail: profile + records load in background so a slow Firestore
          // read never blanks/flickers the authenticated UI. Drop the async
          // wrapper if the app ever needs to block on full profile availability.
          (async () => {
            try {
              const userDoc = await db.collection('users').doc(u.uid).get();
              if (generation !== authGeneration) return;
              store.dispatch(loginSuccess({ uid: u.uid, email: u.email, ...userDoc.data() }));
              store.dispatch(fetchRecords());
            } catch (e) {
              console.warn('[firebase] user profile load failed', e);
            }
          })();
        }
      });
    } catch (e) {
      clearTimeout(t);
      console.warn('[firebase] auth init failed', e);
      setLoading(false);
    }
    return () => {
      clearTimeout(t);
      try { unsubscribe(); } catch {}
    };
  }, []);

  if (loading) return null;

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <NavigationContainer>
          <Stack.Navigator>
            {user ? (
              <>
                <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Attendance' }} />
                <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'My History' }} />
                <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Record Detail' }} />
                <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
              </>
            ) : (
              <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </Provider>
    </SafeAreaProvider>
  );
};

export default App;
