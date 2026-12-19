import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { api } from '../config/api';

export default function AdminScreen() {
  const [stats, setStats] = useState(null);
  const [stock, setStock] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, stockRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/stock'),
      ]);
      setStats(statsRes.data);
      setStock(stockRes.data || []);
    } catch (err) {
      Alert.alert('Access Error', err.response?.data?.message || 'Admin access required.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <View style={styles.container}>
      {stats && (
        <View style={styles.card}>
          <Text style={styles.heading}>Sales Statistics</Text>
          <Text>Total Orders: {stats.totalOrders}</Text>
          <Text>Completed Orders: {stats.completedOrders}</Text>
          <Text>Items Sold: {stats.itemsSold}</Text>
          <Text>Total Revenue: ${Number(stats.totalRevenue || 0).toFixed(2)}</Text>
        </View>
      )}

      <Text style={styles.heading}>Inventory Stock</Text>
      <FlatList
        data={stock}
        keyExtractor={(s) => s._id}
        ListEmptyComponent={<Text style={styles.muted}>No stock items.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.itemTitle}>{item.itemName}</Text>
            <Text style={styles.muted}>
              {item.quantity} {item.unit} (Min threshold: {item.minThreshold})
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 14 },
  heading: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, elevation: 2 },
  itemTitle: { fontSize: 15, fontWeight: '700' },
  muted: { color: '#64748b', marginTop: 4 },
});
