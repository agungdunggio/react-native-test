import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutAction } from '../actions/authActions';
import Colors from '../constants/Colors';
import calculateOvertime from '../utils/overtime';

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  const records = useSelector((state) => state.attendance.records);
  const recordsLoading = useSelector((state) => state.attendance.loading);
  const recordsError = useSelector((state) => state.attendance.recordsError);

  const overtimeHours = calculateOvertime(records);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.department}>{user?.department}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.overtimeCard}>
        <Text style={styles.overtimeLabel}>Overtime This Month</Text>
        <Text style={styles.overtimeValue}>
          {recordsLoading ? '—' : recordsError ? 'Unavailable' : `${overtimeHours}h`}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => dispatch(logoutAction())}
      >
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: 'white' },
  card: { backgroundColor: Colors.ligthBlue, borderRadius: 12, padding: 20, marginBottom: 24 },
  department: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  name: { fontSize: 22, fontWeight: 'bold', color: Colors.primary },
  email: { fontSize: 14, color: Colors.greyDark, marginTop: 8 },
  overtimeCard: { backgroundColor: '#FFF8E1', borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 24 },
  overtimeLabel: { fontSize: 14, color: Colors.grey },
  overtimeValue: { fontSize: 36, fontWeight: 'bold', color: Colors.secondary, marginTop: 4 },
  logoutButton: { backgroundColor: Colors.error, borderRadius: 8, padding: 14, alignItems: 'center' },
  logoutText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});

export default ProfileScreen;
