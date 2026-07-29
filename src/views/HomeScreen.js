import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Geolocation from 'react-native-geolocation-service';
import { fetchTodayStatus, retryTodayStatus, checkIn, checkOut } from '../actions/attendanceActions';
import Colors from '../constants/Colors';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const todayStatus = useSelector((state) => state.attendance.todayStatus);
  const statusLoading = useSelector((state) => state.attendance.statusLoading);
  const statusError = useSelector((state) => state.attendance.statusError);
  const user = useSelector((state) => state.auth.user);
  const isCheckedIn = todayStatus === 'in';
  const [notes, setNotes] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchTodayStatus());
  }, []);

  const getLocation = () =>
    new Promise((resolve) => {
      Geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      if (result !== PermissionsAndroid.RESULTS.GRANTED) return null;
    }
    return getLocation();
  };

  const handleCheckIn = async () => {
    setLocationLoading(true);
    const location = await requestLocationPermission();
    if (!location) {
      setLocationLoading(false);
      Alert.alert('Location required', 'Please grant location permission to check in.');
      return;
    }
    const saved = await dispatch(checkIn(location, notes));
    setLocationLoading(false);
    if (saved) setNotes('');
  };

  const handleCheckOut = async () => {
    setLocationLoading(true);
    const location = await requestLocationPermission();
    if (!location) {
      setLocationLoading(false);
      Alert.alert('Location required', 'Please grant location permission to check out.');
      return;
    }
    const saved = await dispatch(checkOut(location, notes));
    setLocationLoading(false);
    if (saved) setNotes('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hello, {user?.name || 'Employee'}</Text>
      <Text style={styles.status}>
        {statusLoading
          ? 'Loading today status...'
          : statusError
            ? 'Unable to load today status'
            : `Today: ${todayStatus ? `Checked ${todayStatus}` : 'Not checked in'}`}
      </Text>

      {statusError ? (
        <TouchableOpacity style={styles.linkButton} onPress={() => dispatch(retryTodayStatus())}>
          <Text style={styles.linkText}>Retry</Text>
        </TouchableOpacity>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
      />

      <TouchableOpacity
        style={[styles.button, (locationLoading || statusLoading || statusError) && styles.buttonDisabled]}
        onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
        disabled={locationLoading || statusLoading || statusError}
      >
        <Text style={styles.buttonText}>
          {statusLoading
            ? 'Loading status...'
            : statusError
              ? 'Tap Retry above'
              : locationLoading
                ? 'Getting location...'
                : isCheckedIn ? 'Check Out' : 'Check In'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('History')}>
        <Text style={styles.linkText}>View History</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('Profile')}>
        <Text style={styles.linkText}>My Profile</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: 'white' },
  greeting: { fontSize: 22, fontWeight: 'bold', color: Colors.primary, marginTop: 32, marginBottom: 8 },
  status: { fontSize: 16, color: Colors.greyDark, marginBottom: 24 },
  input: { borderWidth: 1, borderColor: Colors.greyLight, borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  button: { backgroundColor: Colors.primary, borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 16 },
  buttonDisabled: { backgroundColor: Colors.greyLight },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  linkButton: { alignSelf: 'center', marginTop: 8, padding: 12, alignItems: 'center' },
  linkText: { color: Colors.accent, fontSize: 16, fontWeight: 'bold' },
});

export default HomeScreen;
