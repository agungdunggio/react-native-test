import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { db } from '../services/firebase';
import Colors from '../constants/Colors';

const DetailScreen = ({ route }) => {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const recordId = route.params?.record_id;

    if (!recordId) {
      setLoading(false);
      return;
    }

    db.collection('attendance')
      .doc(recordId)
      .get()
      .then((doc) => {
        if (doc.exists) setRecord({ docId: doc.id, ...doc.data() });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  if (!record) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Record not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Type</Text>
      <Text style={styles.value}>{record.type === 'in' ? 'Check In' : 'Check Out'}</Text>

      <Text style={styles.label}>Timestamp</Text>
      {/* BUG #9: record.timestamp is a Firestore Timestamp object, not a string.
          This throws "Objects are not valid as a React child". */}
      <Text style={styles.value}>{record.timestamp}</Text>

      <Text style={styles.label}>Location</Text>
      <Text style={styles.value}>
        {record.location
          ? `${record.location.lat}, ${record.location.lng}`
          : 'Not available'}
      </Text>

      <Text style={styles.label}>Notes</Text>
      <Text style={styles.value}>{record.notes || '—'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: 'white' },
  label: { fontSize: 12, color: Colors.grey, marginTop: 16, textTransform: 'uppercase' },
  value: { fontSize: 16, color: Colors.greyDark, marginTop: 4 },
  error: { textAlign: 'center', marginTop: 48, color: Colors.error, fontSize: 16 },
});

export default DetailScreen;
