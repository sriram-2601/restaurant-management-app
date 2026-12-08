import React, { useState, useEffect } from 'react';
import { Container, Typography, Grid, Card, CardContent, CardMedia, Button, Chip } from '@mui/material';
import axios from 'axios';

function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [categories] = useState(['All', 'Indian', 'Continental', 'Chinese', 'Vegetarian', 'Non-Vegetarian']);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/menu');
      setMenuItems(response.data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const filteredItems = selectedCategory === 'All'
    ? menuItems
    : menuItems.filter(item => item.category === selectedCategory);

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Our Menu
      </Typography>
      <div style={{ marginBottom: '2rem' }}>
        {categories.map(category => (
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
        {filteredItems.map(item => (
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
                <Button variant="contained" color="primary" style={{ marginTop: '1rem' }}>
                  Add to Order
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default Menu;
