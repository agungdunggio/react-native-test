import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { db, auth } from '../services/firebase';
import { setRecords } from '../actions/attendanceActions';
import Colors from '../constants/Colors';

const HistoryScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const records = useSelector((state) => state.attendance.records);
  const loading = useSelector((state) => state.attendance.loading);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    db.collection('attendance')
      .where('uid', '==', uid)
      .get()
      .then((snapshot) => {
        const data = snapshot.docs.map((doc) => ({ docId: doc.id, ...doc.data() }));
        dispatch(setRecords(data));
      });
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return 'Unknown';
    return timestamp.toDate().toLocaleString();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate('Detail', { recordId: item.docId })}
    >
      <Text style={styles.type}>{item.type === 'in' ? '→ Check In' : '← Check Out'}</Text>
      <Text style={styles.date}>{formatDate(item.timestamp)}</Text>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={records}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No records found.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  row: { padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.divider },
  type: { fontSize: 16, fontWeight: 'bold', color: Colors.primary },
  date: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 48, color: Colors.greyLight, fontSize: 16 },
});

export default HistoryScreen;
