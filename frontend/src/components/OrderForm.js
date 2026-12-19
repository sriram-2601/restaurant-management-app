import React, { useState, useEffect } from 'react';
import { Container, Typography, Grid, Card, CardContent, Button, TextField, List, ListItem, ListItemText, Alert } from '@mui/material';
import { apiClient, getAuthHeaders, getStoredCart, saveStoredCart } from '../api';

function OrderForm() {
  const [menuItems, setMenuItems] = useState([]);
  const [orderItems, setOrderItems] = useState(() => getStoredCart());
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchMenu();
    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (user) {
        if (user.name) setCustomerName(user.name);
        if (user.email) setCustomerEmail(user.email);
      }
    } catch {
      // Ignore malformed stored user
    }
  }, []);

  useEffect(() => {
    saveStoredCart(orderItems);
  }, [orderItems]);

  const fetchMenu = async () => {
    try {
      const response = await apiClient.get('/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const addToOrder = (item) => {
    const existingItem = orderItems.find((orderItem) => orderItem._id === item._id);
    if (existingItem) {
      setOrderItems(
        orderItems.map((orderItem) =>
          orderItem._id === item._id
            ? { ...orderItem, quantity: orderItem.quantity + 1 }
            : orderItem
        )
      );
    } else {
      setOrderItems([...orderItems, { ...item, quantity: 1 }]);
    }
  };

  const removeFromOrder = (itemId) => {
    setOrderItems(orderItems.filter((item) => item._id !== itemId));
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromOrder(itemId);
    } else {
      setOrderItems(
        orderItems.map((item) =>
          item._id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const placeOrder = async () => {
    setFeedback(null);
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
      setFeedback({ type: 'warning', text: 'Please login as a customer before placing an order.' });
      return;
    }

    try {
      const orderData = {
        customerName,
        customerEmail,
        items: orderItems.map((item) => ({ menuItem: item._id, quantity: item.quantity })),
        totalAmount: calculateTotal(),
      };
      await apiClient.post('/api/orders', orderData, { headers });
      setFeedback({ type: 'success', text: 'Order placed successfully!' });
      setOrderItems([]);
      saveStoredCart([]);
    } catch (error) {
      const msg = error.response?.data?.message || 'Error placing order. Please try again.';
      setFeedback({ type: 'error', text: msg });
    }
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Place Your Order
      </Typography>
      {feedback && (
        <Alert severity={feedback.type} style={{ marginBottom: '1rem' }}>
          {feedback.text}
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Typography variant="h6" gutterBottom>
            Menu Items
          </Typography>
          <Grid container spacing={2}>
            {menuItems.map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item._id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.description}
                    </Typography>
                    <Typography variant="h6" color="primary">
                      ${item.price}
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => addToOrder(item)}
                      style={{ marginTop: '1rem' }}
                    >
                      Add to Order
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
        <Grid item xs={12} md={4}>
          <Typography variant="h6" gutterBottom>
            Your Order
          </Typography>
          <TextField
            fullWidth
            label="Name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <List>
            {orderItems.map((item) => (
              <ListItem key={item._id}>
                <ListItemText
                  primary={`${item.name} x${item.quantity}`}
                  secondary={`$${(item.price * item.quantity).toFixed(2)}`}
                />
                <Button onClick={() => updateQuantity(item._id, item.quantity - 1)}>-</Button>
                <Typography>{item.quantity}</Typography>
                <Button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</Button>
                <Button onClick={() => removeFromOrder(item._id)}>Remove</Button>
              </ListItem>
            ))}
          </List>
          <Typography variant="h6" style={{ marginTop: '1rem' }}>
            Total: ${calculateTotal().toFixed(2)}
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={placeOrder}
            disabled={orderItems.length === 0 || !customerName || !customerEmail}
            style={{ marginTop: '1rem' }}
          >
            Place Order
          </Button>
        </Grid>
      </Grid>
    </Container>
  );
}

export default OrderForm;
