import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../services/firebase';
import StorageKey from '../constants/StorageKey';

export const SET_USER = 'SET_USER';
export const CLEAR_USER = 'CLEAR_USER';
export const SET_REMEMBER_ME = 'SET_REMEMBER_ME';

export const loginSuccess = (user) => ({
  type: SET_USER,
  payload: user,
});

export const logoutAction = () => async (dispatch) => {
  await auth.signOut();
  await AsyncStorage.removeItem(StorageKey.KEY_USER_ID);
  await AsyncStorage.removeItem(StorageKey.KEY_REMEMBER_ME);
  dispatch({ type: CLEAR_USER });
};

export const setRememberMe = (value) => (dispatch) => {
  dispatch({ type: SET_REMEMBER_ME, payload: value });
};
