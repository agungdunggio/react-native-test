import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, PermissionsAndroid, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Geolocation from 'react-native-geolocation-service';
import { fetchTodayStatus, checkIn, checkOut } from '../actions/attendanceActions';
import Colors from '../constants/Colors';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const todayStatus = useSelector((state) => state.attendance.todayStatus);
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
      PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    }
    const location = await getLocation();
    return location;
  };

  const handleCheckIn = async () => {
    setLocationLoading(true);
    const location = await requestLocationPermission();
    setLocationLoading(false);

    const { db, auth } = require('../services/firebase');
    const firebase = require('../services/firebase').default;
    await db.collection('attendance').add({
      uid: auth.currentUser?.uid,
      type: 'in',
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      location,
      notes,
    });
    setNotes('');
  };

  const handleCheckOut = async () => {
    setLocationLoading(true);
    const location = await requestLocationPermission();
    setLocationLoading(false);
    dispatch(checkOut(location, notes));
    setNotes('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hello, {user?.name || 'Employee'}</Text>
      <Text style={styles.status}>
        Today: {todayStatus ? `Checked ${todayStatus}` : 'Not checked in'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
      />

      {/* BUG #3: disabled when !isCheckedIn — should be disabled when isCheckedIn */}
      <TouchableOpacity
        style={[styles.button, !isCheckedIn && styles.buttonDisabled]}
        onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
        disabled={!isCheckedIn}
      >
        <Text style={styles.buttonText}>
          {locationLoading ? 'Getting location...' : isCheckedIn ? 'Check Out' : 'Check In'}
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
  linkButton: { padding: 12, alignItems: 'center' },
  linkText: { color: Colors.accent, fontSize: 16 },
});

export default HomeScreen;
