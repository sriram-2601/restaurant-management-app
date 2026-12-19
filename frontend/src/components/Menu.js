import React, { useState, useEffect } from 'react';
import { Container, Typography, Grid, Card, CardContent, CardMedia, Button, Chip, Snackbar } from '@mui/material';
import { apiClient, getStoredCart, saveStoredCart } from '../api';

function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories] = useState(['All', 'Indian', 'Continental', 'Chinese', 'Vegetarian', 'Non-Vegetarian']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [snackMessage, setSnackMessage] = useState('');

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await apiClient.get('/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const handleAddToOrder = (item) => {
    const cart = getStoredCart();
    const existing = cart.find((c) => c._id === item._id);
    const updated = existing
      ? cart.map((c) => (c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c))
      : [...cart, { ...item, quantity: 1 }];
    saveStoredCart(updated);
    setSnackMessage(`${item.name} added to order`);
  };

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Our Menu
      </Typography>
      <div style={{ marginBottom: '2rem' }}>
        {categories.map((category) => (
          <Chip
            key={category}
            label={category}
            clickable
            color={selectedCategory === category ? 'primary' : 'default'}
            onClick={() => setSelectedCategory(category)}
            style={{ margin: '0.5rem' }}
          />
        ))}
      </div>
      <Grid container spacing={3}>
        {filteredItems.map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item._id}>
            <Card>
              <CardMedia
                component="img"
                height="140"
                image={item.image || '/placeholder.jpg'}
                alt={item.name}
              />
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
                  onClick={() => handleAddToOrder(item)}
                  style={{ marginTop: '1rem' }}
                >
                  Add to Order
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Snackbar
        open={Boolean(snackMessage)}
        autoHideDuration={2500}
        onClose={() => setSnackMessage('')}
        message={snackMessage}
      />
    </Container>
  );
}

export default Menu;
