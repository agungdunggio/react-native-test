import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../services/firebase';
import StorageKey from '../constants/StorageKey';

export const SET_USER = 'SET_USER';
export const CLEAR_USER = 'CLEAR_USER';
export const SET_REMEMBER_ME = 'SET_REMEMBER_ME';

export const loginSuccess = (user) => ({
  type: SET_USER,
  payload: user,
});

export const logoutAction = () => async (dispatch) => {
  try {
    await auth.signOut();
    await AsyncStorage.multiRemove([
      StorageKey.KEY_USER_ID,
      StorageKey.KEY_REMEMBER_ME,
    ]);
  } catch (error) {
    console.warn('[auth] logout cleanup failed', error?.message || error);
  } finally {
    dispatch({ type: CLEAR_USER });
  }
};

export const setRememberMe = (value) => async (dispatch) => {
  try {
    if (value) await AsyncStorage.setItem(StorageKey.KEY_REMEMBER_ME, 'true');
    else await AsyncStorage.removeItem(StorageKey.KEY_REMEMBER_ME);
  } catch (error) {
    console.warn('[auth] remember-me persistence failed', error?.message || error);
  } finally {
    dispatch({ type: SET_REMEMBER_ME, payload: value });
  }
};
