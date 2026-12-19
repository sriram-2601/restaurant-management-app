import React, { useState, useEffect } from 'react';
import { Container, Typography, List, ListItem, ListItemText, Button, Chip } from '@mui/material';
import { apiClient, getAuthHeaders } from '../api';

function StaffDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await apiClient.get('/api/orders', {
        headers: getAuthHeaders()
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await apiClient.put(`/api/orders/${orderId}/status`, { status }, {
        headers: getAuthHeaders()
      });
      fetchOrders(); // Refresh orders
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'preparing': return 'info';
      case 'ready': return 'success';
      case 'delivered': return 'default';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Staff Dashboard - Orders
      </Typography>
      <List>
        {orders.map(order => (
          <ListItem key={order._id} divider>
            <ListItemText
              primary={`Order #${order._id.slice(-6)} - ${order.customer?.name || order.customerName || 'Customer'}`}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary">
                    Items: {order.items.map(item => `${item.menuItem?.name || item.item?.name || 'Item'} x${item.quantity}`).join(', ')}
                  </Typography>
                  <br />
                  <Typography component="span" variant="body2">
                    Total: ${order.totalAmount} | Status: <Chip label={order.status} color={getStatusColor(order.status)} size="small" />
                  </Typography>
                </>
              }
            />
            <div>
              {order.status === 'pending' && (
                <Button onClick={() => updateOrderStatus(order._id, 'preparing')} color="primary">
                  Start Preparing
                </Button>
              )}
              {order.status === 'preparing' && (
                <Button onClick={() => updateOrderStatus(order._id, 'ready')} color="secondary">
                  Mark Ready
                </Button>
              )}
              {order.status === 'ready' && (
                <Button onClick={() => updateOrderStatus(order._id, 'delivered')} color="success">
                  Mark Delivered
                </Button>
              )}
            </div>
          </ListItem>
        ))}
      </List>
    </Container>
  );
}

export default StaffDashboard;
