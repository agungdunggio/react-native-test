import { db, auth } from '../services/firebase';
import firebase from '../services/firebase';

export const SET_TODAY_STATUS = 'SET_TODAY_STATUS';
export const SET_RECORDS = 'SET_RECORDS';
export const SET_LOADING = 'SET_LOADING';
export const SET_STATUS_LOADING = 'SET_STATUS_LOADING';
export const SET_STATUS_ERROR = 'SET_STATUS_ERROR';
export const SET_RECORDS_ERROR = 'SET_RECORDS_ERROR';

export const setTodayStatus = (status) => ({
  type: SET_TODAY_STATUS,
  payload: status,
});

export const setRecords = (records) => ({
  type: SET_RECORDS,
  payload: records,
});

export const fetchTodayStatus = () => async (dispatch) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  dispatch({ type: SET_STATUS_LOADING, payload: true });
  dispatch({ type: SET_STATUS_ERROR, payload: false });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    const snapshot = await db
      .collection('attendance')
      .where('uid', '==', uid)
      .where('timestamp', '>=', firebase.firestore.Timestamp.fromDate(today))
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    dispatch(setTodayStatus(snapshot.empty ? null : snapshot.docs[0].data().type));
  } catch (e) {
    console.warn('[attendance] fetchTodayStatus failed', e?.message || e);
    dispatch({ type: SET_STATUS_ERROR, payload: true });
  } finally {
    dispatch({ type: SET_STATUS_LOADING, payload: false });
  }
};

export const retryTodayStatus = () => fetchTodayStatus();
export const retryFetchRecords = () => fetchRecords();

export const fetchRecords = () => async (dispatch) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  dispatch({ type: SET_LOADING, payload: true });
  dispatch({ type: SET_RECORDS_ERROR, payload: false });

  try {
    const snapshot = await db
      .collection('attendance')
      .where('uid', '==', uid)
      .orderBy('timestamp', 'desc')
      .get();

    const records = snapshot.docs.map((doc) => ({
      docId: doc.id,
      ...doc.data(),
    }));

    dispatch(setRecords(records));
  } catch (e) {
    console.warn('[attendance] fetchRecords failed', e?.message || e);
    dispatch({ type: SET_RECORDS_ERROR, payload: true });
  } finally {
    dispatch({ type: SET_LOADING, payload: false });
  }
};

export const checkIn = (location, notes) => async (dispatch) => {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    console.warn('[attendance] checkIn skipped: no authenticated user');
    return false;
  }
  try {
    await db.collection('attendance').add({
      uid,
      type: 'in',
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      location,
      notes,
    });
    dispatch(setTodayStatus('in'));
    dispatch(fetchRecords());
    return true;
  } catch (e) {
    console.warn('[attendance] checkIn failed', e?.message || e);
    return false;
  }
};

export const checkOut = (location, notes) => async (dispatch) => {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    console.warn('[attendance] checkOut skipped: no authenticated user');
    return false;
  }
  try {
    await db.collection('attendance').add({
      uid,
      type: 'out',
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      location,
      notes,
    });
    dispatch(setTodayStatus('out'));
    dispatch(fetchRecords());
    return true;
  } catch (e) {
    console.warn('[attendance] checkOut failed', e?.message || e);
    return false;
  }
};
