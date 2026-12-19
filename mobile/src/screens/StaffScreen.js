import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../config/api';

const NEXT_STATUS = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
};

export default function StaffScreen() {
  const [orders, setOrders] = useState([]);

  const loadOrders = useCallback(async () => {
    try {
      const res = await api.get('/api/orders');
      setOrders(res.data || []);
    } catch (err) {
      Alert.alert('Access Error', err.response?.data?.message || 'Unable to load orders.');
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const advanceStatus = async (orderId, nextStatus) => {
    try {
      await api.put(`/api/orders/${orderId}/status`, { status: nextStatus });
      loadOrders();
    } catch (err) {
      Alert.alert('Update Failed', err.response?.data?.message || 'Could not update status.');
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(o) => o._id}
        ListEmptyComponent={<Text style={styles.muted}>No orders in queue.</Text>}
        renderItem={({ item }) => {
          const next = NEXT_STATUS[item.status];
          return (
            <View style={styles.card}>
              <Text style={styles.title}>
                Order #{String(item._id).slice(-6)} — {item.customer?.name || 'Customer'}
              </Text>
              <Text style={styles.muted}>
                Status: {item.status} • Total: ${Number(item.totalAmount).toFixed(2)}
              </Text>
              {next && (
                <TouchableOpacity
                  onPress={() => advanceStatus(item._id, next)}
                  style={styles.btn}
                >
                  <Text style={styles.btnText}>Mark {next}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 14 },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2 },
  title: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  muted: { color: '#64748b', marginTop: 4 },
  btn: {
    marginTop: 10,
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700' },
});
