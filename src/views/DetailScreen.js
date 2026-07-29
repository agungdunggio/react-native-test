import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { db } from '../services/firebase';
import Colors from '../constants/Colors';

const DetailScreen = ({ route }) => {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadRecord = async () => {
    const recordId = route.params?.recordId;

    setLoading(true);
    setError(null);
    setRecord(null);

    if (!recordId) {
      setLoading(false);
      return;
    }

    try {
      const doc = await db.collection('attendance').doc(recordId).get();
      if (doc.exists) setRecord({ docId: doc.id, ...doc.data() });
    } catch (err) {
      setError('Unable to load record.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecord();
  }, [route.params?.recordId]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadRecord}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
      <Text style={styles.value}>
        {record.timestamp?.toDate ? record.timestamp.toDate().toLocaleString() : '—'}
      </Text>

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
  retryButton: { alignSelf: 'center', backgroundColor: Colors.primary, borderRadius: 8, padding: 12, marginTop: 16 },
  retryText: { color: 'white', fontWeight: 'bold' },
});

export default DetailScreen;
