import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { api } from '../config/api';
import { useCart } from '../context/CartContext';

const CATEGORIES = ['All', 'Indian', 'Continental', 'Chinese', 'Vegetarian', 'Non-Vegetarian'];

export default function MenuScreen() {
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  const loadMenu = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/menu');
      setMenuItems(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load menu items.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  const filtered =
    selectedCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{category}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {loading ? (
        <ActivityIndicator size="large" color="#1976d2" style={styles.center} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadMenu} style={styles.retryBtn}>
            <Text style={styles.btnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No items found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.price}>${Number(item.price).toFixed(2)}</Text>
              </View>
              <Text style={styles.category}>{item.category}</Text>
              {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
              <TouchableOpacity onPress={() => addItem(item)} style={styles.addBtn}>
                <Text style={styles.btnText}>Add to Order</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingTop: 12 },
  chipsRow: { maxHeight: 48, paddingHorizontal: 12, marginBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#e2e8f0',
    marginRight: 8,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: '#1976d2' },
  chipText: { color: '#1e293b', fontWeight: '600' },
  chipTextActive: { color: '#ffffff' },
  list: { padding: 12, gap: 12 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    elevation: 2,
    marginBottom: 10,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#0f172a', flex: 1, marginRight: 8 },
  price: { fontSize: 16, fontWeight: '700', color: '#1976d2' },
  category: { fontSize: 12, color: '#64748b', marginTop: 2 },
  desc: { fontSize: 14, color: '#475569', marginTop: 6 },
  addBtn: {
    marginTop: 12,
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  retryBtn: {
    marginTop: 12,
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  btnText: { color: '#ffffff', fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { color: '#dc2626', textAlign: 'center' },
  emptyText: { textAlign: 'center', color: '#64748b', marginTop: 24 },
});
