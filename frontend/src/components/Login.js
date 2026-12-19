import React, { useState, useEffect } from 'react';
import { Container, Typography, TextField, Button, Paper, Alert } from '@mui/material';
import { API_BASE_URL, apiClient } from '../api';

function Login() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [googleConfigured, setGoogleConfigured] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const role = params.get('role');
    const userName = params.get('name');
    const userEmail = params.get('email');
    const error = params.get('error');

    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem(
        'user',
        JSON.stringify({ name: userName || '', email: userEmail || '', role: role || 'customer' })
      );
      setStatusMsg({ type: 'success', text: 'Google login successful!' });
      if (role === 'admin') {
        window.location.href = '/admin';
      } else if (role === 'staff') {
        window.location.href = '/staff';
      } else {
        window.location.href = '/';
      }
      return;
    }

    if (error) {
      setStatusMsg({ type: 'error', text: 'Google login failed. Please try again.' });
    }

    apiClient
      .get('/api/auth/google/status')
      .then((res) => setGoogleConfigured(Boolean(res.data?.configured)))
      .catch(() => setGoogleConfigured(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      if (isLogin) {
        const response = await apiClient.post('/api/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        setStatusMsg({ type: 'success', text: 'Login successful!' });
        if (response.data.user.role === 'admin') {
          window.location.href = '/admin';
        } else if (response.data.user.role === 'staff') {
          window.location.href = '/staff';
        } else {
          window.location.href = '/';
        }
      } else {
        await apiClient.post('/api/auth/register', { name, email, password, role: 'customer' });
        setStatusMsg({ type: 'success', text: 'Registration successful! Please login.' });
        setIsLogin(true);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Authentication failed. Please try again.';
      setStatusMsg({ type: 'error', text: msg });
    }
  };

  const handleGoogleLogin = () => {
    if (!googleConfigured) {
      setStatusMsg({
        type: 'info',
        text: 'Google OAuth is not configured on the server yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.',
      });
      return;
    }
    window.location.href = `${API_BASE_URL}/api/auth/google`;
  };

  return (
    <Container maxWidth="sm" style={{ marginTop: '2rem' }}>
      <Paper elevation={3} style={{ padding: '2rem' }}>
        <Typography variant="h4" gutterBottom align="center">
          {isLogin ? 'Login' : 'Register'}
        </Typography>
        {statusMsg && (
          <Alert severity={statusMsg.type} style={{ marginBottom: '1rem' }}>
            {statusMsg.text}
          </Alert>
        )}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <TextField
              fullWidth
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{ marginBottom: '1rem' }}
            />
          )}
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ marginBottom: '1rem' }}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ marginBottom: '1rem' }}
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            style={{ marginBottom: '1rem' }}
          >
            {isLogin ? 'Login' : 'Register'}
          </Button>
        </form>
        <Button
          variant="outlined"
          color="secondary"
          fullWidth
          onClick={handleGoogleLogin}
          style={{ marginBottom: '1rem' }}
        >
          Login with Google
        </Button>
        <Typography align="center">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Button onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? 'Register' : 'Login'}
          </Button>
        </Typography>
      </Paper>
    </Container>
  );
}

export default Login;
