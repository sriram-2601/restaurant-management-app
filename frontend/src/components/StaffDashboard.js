import React, { useState, useEffect } from 'react';
import { Container, Typography, List, ListItem, ListItemText, Button, Chip } from '@mui/material';
import axios from 'axios';

function StaffDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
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
              primary={`Order #${order._id.slice(-6)} - ${order.customerName}`}
              secondary={
                <>
                  <Typography component="span" variant="body2" color="text.primary">
                    Items: {order.items.map(item => `${item.item.name} x${item.quantity}`).join(', ')}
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
