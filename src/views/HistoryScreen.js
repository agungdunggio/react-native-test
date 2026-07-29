import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Icon } from 'react-native-elements';
import { auth } from '../services/firebase';
import { fetchRecords } from '../actions/attendanceActions';
import Colors from '../constants/Colors';

const HistoryScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const records = useSelector((state) => state.attendance.records);
  const loading = useSelector((state) => state.attendance.loading);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    dispatch(fetchRecords());
  }, []);

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return 'Unknown';
    return timestamp.toDate().toLocaleString();
  };

  const renderItem = ({ item }) => {
    const isCheckIn = item.type === 'in';

    return (
      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate('Detail', { recordId: item.docId })}
      >
        <View style={[styles.icon, isCheckIn ? styles.checkInIcon : styles.checkOutIcon]}>
          <Icon
            name={isCheckIn ? 'login' : 'logout'}
            type="material"
            size={20}
            color={isCheckIn ? Colors.accent : Colors.primary}
          />
        </View>
        <View style={styles.content}>
          <Text style={styles.type}>{isCheckIn ? 'Check In' : 'Check Out'}</Text>
          <Text style={styles.date}>{formatDate(item.timestamp)}</Text>
        </View>
        <Icon name="chevron-right" type="material" size={24} color={Colors.greyLight} />
      </TouchableOpacity>
    );
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={records}
        renderItem={renderItem}
        keyExtractor={(item) => item.docId}
        ListEmptyComponent={<Text style={styles.empty}>No records found.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInIcon: { backgroundColor: Colors.ligthBlue },
  checkOutIcon: { backgroundColor: '#FFF8E1' },
  content: { flex: 1, marginLeft: 12 },
  type: { fontSize: 16, fontWeight: 'bold', color: Colors.primary },
  date: { fontSize: 14, color: Colors.grey, marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 48, color: Colors.greyLight, fontSize: 16 },
});

export default HistoryScreen;
