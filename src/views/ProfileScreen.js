import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRecords } from '../actions/attendanceActions';
import { logoutAction } from '../actions/authActions';
import Colors from '../constants/Colors';

const calculateOvertime = (records) => {
  const ins = records.filter((r) => r.type === 'in');
  const usedOutIndices = new Set();
  const sortedOuts = records
    .filter((r) => r.type === 'out')
    .map((r, i) => ({ ...r, _idx: i }));

  let totalOvertimeHours = 0;

  ins.forEach((inRecord) => {
    if (!inRecord.timestamp?.toDate) return;
    const inTime = inRecord.timestamp.toDate();

    const matchIdx = sortedOuts.findIndex(
      (o, i) =>
        !usedOutIndices.has(i) &&
        o.timestamp?.toDate &&
        o.timestamp.toDate() > inTime
    );
    if (matchIdx === -1) return;

    usedOutIndices.add(matchIdx);
    const outTime = sortedOuts[matchIdx].timestamp.toDate();
    const workedHours = (outTime - inTime) / 3600000;

    if (workedHours > 8) {
      totalOvertimeHours += Math.ceil(workedHours - 8);
    }
  });

  return totalOvertimeHours;
};

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth);

  const records = useSelector((state) => state.attendance.records);

  useEffect(() => {
    dispatch(fetchRecords());
  }, []);

  const overtimeHours = calculateOvertime(records);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* BUG #12: styles swapped — department style on name, name style on department */}
        <Text style={styles.department}>{user?.name}</Text>
        <Text style={styles.name}>{user?.department}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <View style={styles.overtimeCard}>
        <Text style={styles.overtimeLabel}>Overtime This Month</Text>
        <Text style={styles.overtimeValue}>{overtimeHours}h</Text>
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
  name: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  department: { fontSize: 22, fontWeight: 'bold', color: Colors.primary },
  email: { fontSize: 14, color: Colors.greyDark, marginTop: 8 },
  overtimeCard: { backgroundColor: '#FFF8E1', borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 24 },
  overtimeLabel: { fontSize: 14, color: Colors.grey },
  overtimeValue: { fontSize: 36, fontWeight: 'bold', color: Colors.secondary, marginTop: 4 },
  logoutButton: { backgroundColor: Colors.error, borderRadius: 8, padding: 14, alignItems: 'center' },
  logoutText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});

export default ProfileScreen;
