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
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function OrderScreen() {
  const { user, token } = useAuth();
  const { items, updateQuantity, clearCart, totalAmount } = useCart();
  const [myOrders, setMyOrders] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchMyOrders = useCallback(async () => {
    if (!token || user?.role !== 'customer') return;
    try {
      const res = await api.get('/api/orders/my-orders');
      setMyOrders(res.data || []);
    } catch {
      // Ignore background fetch error
    }
  }, [token, user]);

  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  const handlePlaceOrder = async () => {
    if (!token) {
      Alert.alert('Login Required', 'Please sign in as a customer to place an order.');
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      await api.post('/api/orders', {
        items: items.map((item) => ({
          menuItem: item._id,
          quantity: item.quantity,
        })),
      });
      clearCart();
      Alert.alert('Order Placed', 'Your order has been sent to the kitchen.');
      fetchMyOrders();
    } catch (err) {
      Alert.alert(
        'Order Failed',
        err.response?.data?.message || 'Could not submit order.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Current Order</Text>
      {items.length === 0 ? (
        <Text style={styles.muted}>Your cart is empty. Add items from the Menu tab.</Text>
      ) : (
        <View style={styles.cartBox}>
          {items.map((item) => (
            <View key={item._id} style={styles.cartRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.muted}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
              <View style={styles.qtyControls}>
                <TouchableOpacity
                  onPress={() => updateQuantity(item._id, item.quantity - 1)}
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyBtnText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{item.quantity}</Text>
                <TouchableOpacity
                  onPress={() => updateQuantity(item._id, item.quantity + 1)}
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${totalAmount.toFixed(2)}</Text>
          </View>

          <TouchableOpacity
            onPress={handlePlaceOrder}
            disabled={submitting}
            style={styles.placeBtn}
          >
            <Text style={styles.placeBtnText}>
              {submitting ? 'Submitting...' : 'Place Order'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={[styles.heading, { marginTop: 20 }]}>My Recent Orders</Text>
      <FlatList
        data={myOrders}
        keyExtractor={(o) => o._id}
        ListEmptyComponent={<Text style={styles.muted}>No past orders yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.itemName}>Order #{String(item._id).slice(-6)}</Text>
            <Text style={styles.muted}>
              Status: {item.status} • Total: ${Number(item.totalAmount).toFixed(2)}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 16 },
  heading: { fontSize: 19, fontWeight: '700', color: '#0f172a', marginBottom: 10 },
  muted: { color: '#64748b' },
  cartBox: { backgroundColor: '#fff', borderRadius: 12, padding: 14, elevation: 2 },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#e2e8f0',
  },
  itemName: { fontSize: 15, fontWeight: '600', color: '#0f172a' },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    backgroundColor: '#e2e8f0',
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { fontWeight: '700', fontSize: 16 },
  qtyValue: { fontWeight: '700', minWidth: 18, textAlign: 'center' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  totalLabel: { fontSize: 16, fontWeight: '700' },
  totalValue: { fontSize: 16, fontWeight: '700', color: '#1976d2' },
  placeBtn: {
    marginTop: 14,
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  placeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
});
