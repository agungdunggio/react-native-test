import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-elements';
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
import Colors from './src/constants/Colors';

const store = createStore(rootReducer, applyMiddleware(ReduxThunk));
const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = { Home: 'home', History: 'history', Profile: 'person' };

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: true,
      headerStyle: { backgroundColor: 'white' },
      headerTintColor: Colors.primary,
      headerShadowVisible: false,
      tabBarActiveTintColor: Colors.primary,
      tabBarInactiveTintColor: Colors.greyLight,
      tabBarStyle: {
        backgroundColor: 'white',
        borderTopColor: 'white',
        elevation: 0,
        shadowColor: 'transparent',
      },
      tabBarIcon: ({ color, size }) => (
        <Icon name={TAB_ICONS[route.name]} type="material" size={size} color={color} />
      ),
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Attendance' }} />
    <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'My History' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Tab.Navigator>
);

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
        <StatusBar backgroundColor="white" barStyle="dark-content" />
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: 'white' },
              headerTintColor: Colors.primary,
              headerShadowVisible: false,
            }}
          >
            {user ? (
              <>
                <Stack.Screen name="Home" component={MainTabs} options={{ headerShown: false }} />
                <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Record Detail' }} />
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
