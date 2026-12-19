import React, { useState, useEffect } from 'react';
import { Container, Typography, Grid, Card, CardContent, List, ListItem, ListItemText, TextField, Button } from '@mui/material';
import axios from 'axios';

function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [stock, setStock] = useState([]);
  const [newStockItem, setNewStockItem] = useState({ itemName: '', quantity: 0, unit: '', minThreshold: 0 });

  useEffect(() => {
    fetchStats();
    fetchStock();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchStock = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/stock', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStock(response.data);
    } catch (error) {
      console.error('Error fetching stock:', error);
    }
  };

  const updateStock = async (itemId, quantity) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/admin/stock/${itemId}`, { quantity }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchStock();
    } catch (error) {
      console.error('Error updating stock:', error);
    }
  };

  const addStockItem = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/admin/stock', newStockItem, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewStockItem({ itemName: '', quantity: 0, unit: '', minThreshold: 0 });
      fetchStock();
    } catch (error) {
      console.error('Error adding stock item:', error);
    }
  };

  return (
    <Container maxWidth="lg" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Sales Statistics</Typography>
              <Typography>Total Orders: {stats.totalOrders || 0}</Typography>
              <Typography>Total Revenue: ${stats.totalRevenue || 0}</Typography>
              <Typography>Items Sold: {stats.itemsSold || 0}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Stock Management</Typography>
              <List>
                {stock.map(item => (
                  <ListItem key={item._id}>
                    <ListItemText
                      primary={`${item.itemName} (${item.quantity} ${item.unit})`}
                      secondary={`Min Threshold: ${item.minThreshold}`}
                    />
                    <TextField
                      type="number"
                      label="New Quantity"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!Number.isNaN(val) && val >= 0) updateStock(item._id, val);
                      }}
                      style={{ marginRight: '1rem', width: '100px' }}
                    />
                  </ListItem>
                ))}
              </List>
              <Typography variant="h6" style={{ marginTop: '1rem' }}>Add New Stock Item</Typography>
              <TextField
                label="Item Name"
                value={newStockItem.itemName}
                onChange={(e) => setNewStockItem({ ...newStockItem, itemName: e.target.value })}
                style={{ marginRight: '1rem' }}
              />
              <TextField
                type="number"
                label="Quantity"
                value={newStockItem.quantity}
                onChange={(e) => setNewStockItem({ ...newStockItem, quantity: parseInt(e.target.value) })}
                style={{ marginRight: '1rem' }}
              />
              <TextField
                label="Unit"
                value={newStockItem.unit}
                onChange={(e) => setNewStockItem({ ...newStockItem, unit: e.target.value })}
                style={{ marginRight: '1rem' }}
              />
              <TextField
                type="number"
                label="Min Threshold"
                value={newStockItem.minThreshold}
                onChange={(e) => setNewStockItem({ ...newStockItem, minThreshold: parseInt(e.target.value) })}
                style={{ marginRight: '1rem' }}
              />
              <Button onClick={addStockItem} variant="contained" color="primary">
                Add Item
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

export default AdminDashboard;
